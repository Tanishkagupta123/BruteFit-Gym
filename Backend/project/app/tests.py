from datetime import timedelta
import re
import shutil
import tempfile

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from django.utils import timezone
from unittest.mock import patch
from uuid import uuid4
from app.models import (
    ClubSettings,
    GalleryImage,
    GymEnquiry,
    MembershipPlan,
    Member,
    PaymentReceipt,
    PromoBanner,
    ServiceProgram,
    SiteContent,
    Subscription,
    Trainer,
    VisitorPageView,
)
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class BackendApiFlowTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.admin_user = User.objects.create_user(
            username='gym-admin',
            email='admin@example.com',
            password='SecureTestPass!2026',
            is_staff=True,
        )

    def test_public_visitor_can_submit_enquiry_with_pending_status(self):
        response = self.client.post(reverse('api-public-enquiry-create'), {
            'name': 'Test Visitor',
            'phone': '+91 98765 43210',
            'email': 'visitor@example.com',
            'interest': 'Strength Training',
            'source': 'Join Now Popup',
            'status': 'APPROVED',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'PENDING')

    def test_public_visitor_analytics_records_device_source_and_active_duration(self):
        visitor_id = uuid4()
        session_id = uuid4()
        response = self.client.post(reverse('api-public-visitor-page-view'), {
            'visitor_id': str(visitor_id),
            'session_id': str(session_id),
            'page_path': '/membership?private=value',
            'source': 'https://www.instagram.com/',
            'campaign': 'winter-launch',
        }, format='json', HTTP_USER_AGENT='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        page_view = VisitorPageView.objects.get(pk=response.data['id'])
        self.assertEqual(page_view.page_path, '/membership')
        self.assertEqual(page_view.source, 'Instagram')
        self.assertEqual(page_view.device_type, 'Mobile')
        self.assertEqual(page_view.device_model, 'iPhone')
        self.assertEqual(page_view.browser_name, 'Safari')
        self.assertFalse(hasattr(page_view, 'ip_address'))

        duration_url = reverse('api-public-visitor-page-duration', args=[page_view.pk])
        first_update = self.client.post(duration_url, {'duration_seconds': 42}, format='json')
        self.assertEqual(first_update.status_code, status.HTTP_200_OK)
        second_update = self.client.post(duration_url, {'duration_seconds': 10}, format='json')
        self.assertEqual(second_update.status_code, status.HTTP_200_OK)
        page_view.refresh_from_db()
        self.assertEqual(page_view.duration_seconds, 42)

    def test_visitor_analytics_report_is_staff_only_and_aggregates_daily_data(self):
        visitor_id = uuid4()
        session_id = uuid4()
        VisitorPageView.objects.create(
            visitor_id=visitor_id,
            session_id=session_id,
            page_path='/membership',
            device_type='Mobile',
            device_model='iPhone',
            browser_name='Safari',
        )
        VisitorPageView.objects.create(
            visitor_id=visitor_id,
            session_id=session_id,
            page_path='/',
            device_type='Mobile',
            device_model='iPhone',
            browser_name='Safari',
        )

        url = reverse('api-admin-visitor-analytics')
        self.assertEqual(self.client.get(url).status_code, status.HTTP_401_UNAUTHORIZED)
        login = self.client.post(reverse('api-admin-login'), {
            'identifier': self.admin_user.username,
            'password': 'SecureTestPass!2026',
        }, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        report = self.client.get(url)

        self.assertEqual(report.status_code, status.HTTP_200_OK)
        self.assertEqual(report.data['visitors_today'], 1)
        self.assertEqual(report.data['visits_today'], 1)
        self.assertEqual(report.data['page_views_today'], 2)
        self.assertEqual(report.data['top_pages'][0], {'page_path': '/', 'views': 1})
        self.assertEqual(report.data['device_breakdown'][0]['percentage'], 100)

    def test_admin_login_issues_tokens_and_protected_routes_require_auth(self):
        blocked = self.client.get(reverse('api-admin-members'))
        self.assertEqual(blocked.status_code, status.HTTP_401_UNAUTHORIZED)

        login = self.client.post(reverse('api-admin-login'), {
            'identifier': self.admin_user.username,
            'password': 'SecureTestPass!2026',
        }, format='json')
        self.assertEqual(login.status_code, status.HTTP_200_OK, login.data)
        self.assertIn('access', login.data)
        self.assertIn('refresh', login.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        members = self.client.get(reverse('api-admin-members'))
        self.assertEqual(members.status_code, status.HTTP_200_OK)

    def test_admin_records_persist_and_feed_public_catalog_and_dashboard(self):
        login = self.client.post(reverse('api-admin-login'), {
            'identifier': self.admin_user.username,
            'password': 'SecureTestPass!2026',
        }, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")

        plan = self.client.post(reverse('api-admin-plans'), {
            'name': 'TEST PLAN', 'monthly_price': '2500.00', 'yearly_price': '25000.00',
            'description': 'Test plan', 'active': True,
        }, format='json')
        self.assertEqual(plan.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(self.client.get(reverse('api-public-plans')).data), 1)

        member = self.client.post(reverse('api-admin-members'), {
            'name': 'Test Member', 'phone': '+919999000001', 'plan': plan.data['id'],
            'status': 'ACTIVE',
        }, format='json')
        self.assertEqual(member.status_code, status.HTTP_201_CREATED)
        self.assertTrue(member.data['member_code'].startswith('BF-IND-'))

        checkin = self.client.post(reverse('api-admin-attendance'), {
            'member': member.data['id'], 'checked_in_at': timezone.now().isoformat(), 'zone': 'TEST FLOOR',
        }, format='json')
        self.assertEqual(checkin.status_code, status.HTTP_201_CREATED)
        dashboard = self.client.get(reverse('api-admin-dashboard'))
        self.assertEqual(dashboard.data['active_members'], 1)
        self.assertEqual(dashboard.data['today_checkins'], 1)

    def test_member_created_without_portal_account_and_admin_routes_remain_staff_only(self):
        plan = MembershipPlan.objects.create(name='MEMBER TEST', monthly_price='1000')
        created = self.client.post(reverse('api-admin-login'), {'identifier': self.admin_user.username, 'password': 'SecureTestPass!2026'}, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {created.data['access']}")
        response = self.client.post(reverse('api-admin-members'), {
            'name': 'Record Member', 'phone': '+919999000003', 'email': 'member@example.com',
            'plan': plan.pk, 'status': 'ACTIVE',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertIsNone(response.data['user'])
        member_user = User.objects.create_user(username='plain-member', email='plain@example.com', password='MemberPass!2026')
        Member.objects.create(name='Plain Member', phone='+919999000030', email='plain@example.com', user=member_user)
        self.client.force_authenticate(user=member_user)
        self.assertEqual(self.client.get(reverse('api-admin-members')).status_code, status.HTTP_403_FORBIDDEN)
        self.client.force_authenticate(user=None)

    def test_platform_endpoints_require_superuser(self):
        ordinary_login = self.client.post(reverse('api-admin-login'), {'identifier': self.admin_user.username, 'password': 'SecureTestPass!2026'}, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {ordinary_login.data['access']}")
        self.assertEqual(self.client.get(reverse('api-platform-dashboard')).status_code, status.HTTP_403_FORBIDDEN)
        root = User.objects.create_superuser(username='root-admin', email='root@example.com', password='RootSecurePass!2026')
        root_login = self.client.post(reverse('api-admin-login'), {'identifier': root.username, 'password': 'RootSecurePass!2026'}, format='json')
        self.assertEqual(root_login.data['user']['role'], 'SUPER_ADMIN')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {root_login.data['access']}")
        self.assertEqual(self.client.get(reverse('api-platform-dashboard')).status_code, status.HTTP_200_OK)

    def test_enquiry_records_device_city_and_visitor_journey(self):
        visitor_id = str(uuid4())
        session_id = str(uuid4())
        VisitorPageView.objects.create(
            visitor_id=visitor_id,
            session_id=session_id,
            page_path='/membership',
            device_type='Mobile',
            device_model='Galaxy S23',
            browser_name='Chrome',
            city='Delhi',
        )
        VisitorPageView.objects.create(
            visitor_id=visitor_id,
            session_id=session_id,
            page_path='/trainers',
            device_type='Mobile',
            device_model='Galaxy S23',
            browser_name='Chrome',
            city='Delhi',
        )
        resp = self.client.post(
            reverse('api-public-enquiry-create'),
            {
                'name': 'Priya',
                'phone': '+919811455290',
                'interest': 'APEX PRO',
                'source': 'Join Now Popup',
                'visitor_id': visitor_id,
                'client_model': 'SM-S911B',
                'client_platform': 'Android',
                'client_device_type': 'Mobile',
            },
            format='json',
            HTTP_USER_AGENT='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/122.0.0.0 Mobile Safari/537.36',
        )
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED, resp.data)
        self.assertIn('SM-S911B', resp.data['device_summary'])
        self.assertEqual(resp.data['city'], 'Localhost')
        self.assertIn('1 visit', resp.data['journey_summary'])
        self.assertIn('Membership', resp.data['journey_summary'])
        self.assertIn('Trainers', resp.data['journey_summary'])

    def _login_admin(self):
        login = self.client.post(reverse('api-admin-login'), {
            'identifier': self.admin_user.username,
            'password': 'SecureTestPass!2026',
        }, format='json')
        self.assertEqual(login.status_code, status.HTTP_200_OK, login.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        return login

    def test_public_enquiry_reaches_admin_desk_and_can_be_approved(self):
        created = self.client.post(reverse('api-public-enquiry-create'), {
            'name': 'Walk-in Lead',
            'phone': '+919811122233',
            'email': 'lead@example.com',
            'interest': 'BEAST PRO',
            'source': 'Contact Page',
            'notes': 'Wants a weekend trial',
        }, format='json')
        self.assertEqual(created.status_code, status.HTTP_201_CREATED, created.data)
        self.assertEqual(created.data['status'], 'PENDING')

        self._login_admin()
        listing = self.client.get(reverse('api-admin-enquiries'))
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        lead = next(row for row in listing.data if row['id'] == created.data['id'])
        self.assertEqual(lead['name'], 'Walk-in Lead')
        self.assertEqual(lead['source'], 'Contact Page')
        self.assertEqual(lead['notes'], 'Wants a weekend trial')

        approved = self.client.patch(
            reverse('api-admin-enquiry-detail', args=[created.data['id']]),
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(approved.status_code, status.HTTP_200_OK, approved.data)
        self.assertEqual(approved.data['status'], 'APPROVED')
        self.assertTrue(GymEnquiry.objects.filter(pk=created.data['id'], status='APPROVED').exists())

    def test_admin_catalog_changes_drive_public_visibility(self):
        self._login_admin()

        trainer = self.client.post(reverse('api-admin-trainers'), {
            'name': 'Public Coach', 'specialty': 'STRENGTH', 'bio': 'Test coach', 'active': True,
        }, format='json')
        self.assertEqual(trainer.status_code, status.HTTP_201_CREATED, trainer.data)
        public_trainers = self.client.get(reverse('api-public-trainers'))
        self.assertEqual([row['name'] for row in public_trainers.data], ['Public Coach'])
        self.client.patch(reverse('api-admin-trainer-detail', args=[trainer.data['id']]), {'active': False}, format='json')
        self.assertEqual(self.client.get(reverse('api-public-trainers')).data, [])

        service = self.client.post(reverse('api-admin-services'), {
            'name': 'Public Class', 'description': 'Test service', 'active': True,
        }, format='json')
        self.assertEqual(service.status_code, status.HTTP_201_CREATED, service.data)
        self.assertEqual(len(self.client.get(reverse('api-public-services')).data), 1)
        self.client.patch(reverse('api-admin-service-detail', args=[service.data['id']]), {'active': False}, format='json')
        self.assertEqual(self.client.get(reverse('api-public-services')).data, [])

        gallery = self.client.post(reverse('api-admin-gallery'), {
            'title': 'Public Photo', 'tag': 'FACILITY', 'image_url': 'https://example.com/photo.jpg', 'active': True,
        }, format='json')
        self.assertEqual(gallery.status_code, status.HTTP_201_CREATED, gallery.data)
        self.assertEqual(len(self.client.get(reverse('api-public-gallery')).data), 1)
        self.client.patch(reverse('api-admin-gallery-detail', args=[gallery.data['id']]), {'active': False}, format='json')
        self.assertEqual(self.client.get(reverse('api-public-gallery')).data, [])

        banner = self.client.post(reverse('api-admin-banners'), {
            'placement': 'HOME_HERO', 'title': 'Public Banner', 'cta': 'JOIN', 'active': True,
        }, format='json')
        self.assertEqual(banner.status_code, status.HTTP_201_CREATED, banner.data)
        self.assertEqual(len(self.client.get(reverse('api-public-banners')).data), 1)
        self.client.patch(reverse('api-admin-banner-detail', args=[banner.data['id']]), {'active': False}, format='json')
        self.assertEqual(self.client.get(reverse('api-public-banners')).data, [])

        content = self.client.put(reverse('api-admin-content-upsert', args=['homepage']), {
            'headline': 'ADMIN EDITED HEADLINE',
            'subcopy': 'ADMIN EDITED SUBCOPY',
            'aboutText': 'ADMIN EDITED ABOUT',
        }, format='json')
        self.assertEqual(content.status_code, status.HTTP_200_OK, content.data)
        public_content = self.client.get(reverse('api-public-content'))
        homepage = next(row for row in public_content.data if row['key'] == 'homepage')
        self.assertEqual(homepage['content']['headline'], 'ADMIN EDITED HEADLINE')
        self.assertEqual(homepage['content']['subcopy'], 'ADMIN EDITED SUBCOPY')
        self.assertTrue(SiteContent.objects.filter(key='homepage').exists())

    def test_visitor_analytics_supports_custom_start_and_end_window(self):
        old_time = timezone.now() - timedelta(days=10)
        old_day = timezone.localdate(old_time)
        recent = VisitorPageView.objects.create(
            visitor_id=uuid4(),
            session_id=uuid4(),
            page_path='/old-page',
            device_type='Desktop',
            browser_name='Chrome',
        )
        VisitorPageView.objects.filter(pk=recent.pk).update(created_at=old_time)

        self._login_admin()
        report = self.client.get(reverse('api-admin-visitor-analytics'), {
            'start': old_day.isoformat(),
            'end': old_day.isoformat(),
        })
        self.assertEqual(report.status_code, status.HTTP_200_OK, report.data)
        self.assertEqual(report.data['page_views_today'], 1)
        self.assertEqual(report.data['top_pages'][0], {'page_path': '/old-page', 'views': 1})

        other_day = (old_day - timedelta(days=3)).isoformat()
        empty = self.client.get(reverse('api-admin-visitor-analytics'), {'start': other_day, 'end': other_day})
        self.assertEqual(empty.status_code, status.HTTP_200_OK)
        self.assertEqual(empty.data['page_views_today'], 0)

        reversed_window = self.client.get(reverse('api-admin-visitor-analytics'), {
            'start': old_day.isoformat(),
            'end': other_day,
        })
        self.assertEqual(reversed_window.status_code, status.HTTP_200_OK)
        self.assertEqual(reversed_window.data['page_views_today'], 1)

    def test_gallery_accepts_real_file_upload_and_serves_public_media_url(self):
        temp_media = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, temp_media, True)
        self._login_admin()

        with self.settings(MEDIA_ROOT=temp_media):
            upload = SimpleUploadedFile('gym-floor.jpg', b'\xff\xd8\xff\xe0fake-jpeg-bytes', content_type='image/jpeg')
            created = self.client.post(reverse('api-admin-gallery'), {
                'title': 'Uploaded Floor',
                'tag': 'FACILITY',
                'image_file': upload,
                'active': 'true',
            }, format='multipart')

            self.assertEqual(created.status_code, status.HTTP_201_CREATED, created.data)
            self.assertTrue(created.data['has_uploaded_file'])
            self.assertIn('/media/gallery/', created.data['image_url'])
            self.assertTrue(GalleryImage.objects.get(pk=created.data['id']).image_file)

            public = self.client.get(reverse('api-public-gallery'))
            self.assertEqual(len(public.data), 1)
            self.assertIn('/media/gallery/', public.data[0]['image_url'])

            missing = self.client.post(reverse('api-admin-gallery'), {
                'title': 'No Image',
            }, format='multipart')
            self.assertEqual(missing.status_code, status.HTTP_400_BAD_REQUEST)

    def test_enquiry_conversion_creates_member_atomically_and_marks_approved(self):
        enquiry = GymEnquiry.objects.create(
            name='Convert Lead', phone='+919812345678', email='convert@example.com',
            interest='BEAST PRO', source='Contact Page',
        )
        plan = MembershipPlan.objects.create(name='CONVERT PLAN', monthly_price='3200.00')
        self._login_admin()

        converted = self.client.post(reverse('api-admin-enquiry-convert', args=[enquiry.pk]), {
            'plan': plan.pk,
            'status': 'TRIAL',
        }, format='json')

        self.assertEqual(converted.status_code, status.HTTP_201_CREATED, converted.data)
        self.assertEqual(converted.data['enquiry']['status'], 'APPROVED')
        self.assertTrue(converted.data['member']['member_code'].startswith('BF-IND-'))
        member = Member.objects.get(phone='+919812345678')
        self.assertEqual(member.status, 'TRIAL')
        self.assertEqual(member.expiry_date, timezone.localdate() + timedelta(days=7))
        self.assertTrue(Subscription.objects.filter(member=member, plan=plan, status='ACTIVE').exists())
        self.assertIsNone(member.user_id)

        duplicate = self.client.post(reverse('api-admin-enquiry-convert', args=[enquiry.pk]), {
            'plan': plan.pk,
        }, format='json')
        self.assertEqual(duplicate.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('+919812345678', duplicate.data['detail'])
        self.assertEqual(duplicate.data['existing_member']['name'], 'Convert Lead')
        self.assertEqual(duplicate.data['existing_member']['member_code'], member.member_code)
        self.assertEqual(Member.objects.filter(phone='+919812345678').count(), 1)

    def test_password_reset_sends_working_link_and_updates_password(self):
        user = User.objects.create_user(
            username='reset-user', email='reset@example.com',
            password='OldPassword!2026', is_staff=True,
        )

        with self.settings(
            EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
            FRONTEND_URL='https://gym.example.com',
        ):
            mail.outbox = []
            unknown = self.client.post(reverse('api-public-password-reset'), {
                'email': 'nobody@example.com',
            }, format='json')
            self.assertEqual(unknown.status_code, status.HTTP_200_OK)
            self.assertEqual(len(mail.outbox), 0)

            requested = self.client.post(reverse('api-public-password-reset'), {
                'email': 'reset@example.com',
            }, format='json')
            self.assertEqual(requested.status_code, status.HTTP_200_OK, requested.data)
            self.assertEqual(len(mail.outbox), 1)
            body = mail.outbox[0].body
            match = re.search(r'https://gym\.example\.com/reset-password\?uid=([^&\s]+)&token=([^\s]+)', body)
            self.assertIsNotNone(match, body)

            confirmed = self.client.post(reverse('api-public-password-reset-confirm'), {
                'uid': match.group(1),
                'token': match.group(2),
                'new_password': 'BrandNewPass!2026',
            }, format='json')
            self.assertEqual(confirmed.status_code, status.HTTP_200_OK, confirmed.data)
            user.refresh_from_db()
            self.assertTrue(user.check_password('BrandNewPass!2026'))

            reused = self.client.post(reverse('api-public-password-reset-confirm'), {
                'uid': match.group(1),
                'token': match.group(2),
                'new_password': 'AnotherPass!2026',
            }, format='json')
            self.assertEqual(reused.status_code, status.HTTP_400_BAD_REQUEST)

    def test_public_club_settings_returns_admin_saved_values(self):
        self._login_admin()
        saved = self.client.put(reverse('api-admin-club-settings'), {
            'name': 'BRUTE|FIT CAGE HQ',
            'address': 'A-12 Connaught Place, New Delhi',
            'gstin': '07ABCDE1234F1Z5',
        }, format='json')
        self.assertEqual(saved.status_code, status.HTTP_200_OK, saved.data)

        self.client.credentials()
        public = self.client.get(reverse('api-public-club-settings'))
        self.assertEqual(public.status_code, status.HTTP_200_OK)
        self.assertEqual(public.data['name'], 'BRUTE|FIT CAGE HQ')
        self.assertEqual(public.data['gstin'], '07ABCDE1234F1Z5')

    def test_public_enquiry_allowed_when_number_already_member(self):
        Member.objects.create(name='Existing Member', phone='+91 9999900000', email='existing@example.com')
        response = self.client.post(reverse('api-public-enquiry-create'), {
            'name': 'Second Person', 'phone': '9999900000', 'interest': 'APEX PRO', 'source': 'Join Now Popup',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertEqual(response.data['status'], 'REENQUIRY')

    def test_public_enquiry_repeat_open_lead_is_allowed(self):
        payload = {
            'name': 'Repeat Visitor', 'phone': '+91 8888800000', 'interest': 'Trial', 'source': 'Contact Page Form',
        }
        first = self.client.post(reverse('api-public-enquiry-create'), payload, format='json')
        self.assertEqual(first.status_code, status.HTTP_201_CREATED, first.data)

        second = self.client.post(reverse('api-public-enquiry-create'), payload, format='json')
        self.assertEqual(second.status_code, status.HTTP_201_CREATED, second.data)
        self.assertEqual(second.data['status'], 'PENDING')

    def test_admin_member_rejects_duplicate_phone_in_different_format(self):
        Member.objects.create(name='First Member', phone='+919777000000', email='first@example.com')
        self._login_admin()
        response = self.client.post(reverse('api-admin-members'), {
            'name': 'Second Member', 'phone': '9777000000', 'status': 'ACTIVE',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST, response.data)
        self.assertEqual(Member.objects.count(), 1)
