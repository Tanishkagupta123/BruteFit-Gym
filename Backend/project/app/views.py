from datetime import datetime, time, timedelta
import ipaddress
import logging
import re
from urllib.parse import urlsplit

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.db import connection, transaction
from django.db.models import Count, Sum, Value
from django.db.models.functions import Greatest
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import AttendanceLog, ClubSettings, GalleryImage, GymEnquiry, Member, MemberNotification, MembershipPlan, PaymentReceipt, PromoBanner, ServiceProgram, SiteContent, Subscription, Trainer, VisitorPageView
from .serializers import (
    AdminProfileSerializer, AttendanceLogSerializer, ClubSettingsSerializer, EnquiryConvertSerializer, GalleryImageSerializer, GymEnquirySerializer, LoginSerializer, MemberSerializer, PasswordResetConfirmSerializer, PasswordResetRequestSerializer, PromoBannerSerializer, PublicGymEnquirySerializer,
    MembershipPlanSerializer, PaymentReceiptSerializer, ServiceProgramSerializer,
    SiteContentSerializer, SubscriptionSerializer, TrainerSerializer,
)
from .user_agent_utils import get_client_ip, parse_user_agent, resolve_ip_city

User = get_user_model()
logger = logging.getLogger(__name__)


def _phone_key(value):
    digits = ''.join(ch for ch in (value or '') if ch.isdigit())
    return digits[-10:] if len(digits) >= 10 else digits


class AdminLoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'auth_login'


class HealthCheckView(APIView):
    authentication_classes = ()
    permission_classes = (permissions.AllowAny,)
    throttle_classes = ()

    def get(self, request):
        try:
            connection.ensure_connection()
        except Exception:
            logger.exception('Health check could not connect to the database.')
            return Response({'status': 'unavailable'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response({'status': 'ok'})


class PublicEnquiryCreateView(generics.CreateAPIView):
    queryset = GymEnquiry.objects.all()
    serializer_class = PublicGymEnquirySerializer
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'public_enquiry'

    def perform_create(self, serializer):
        request = self.request
        phone = serializer.validated_data.get('phone', '')
        enquiry_key = _phone_key(phone)
        existing_member = Member.objects.filter(phone=phone).first()
        if existing_member is None and len(enquiry_key) == 10:
            existing_member = next(
                (
                    member
                    for member in Member.objects.all()
                    if _phone_key(member.phone) == enquiry_key
                ),
                None,
            )
        device = parse_user_agent(
            request.META.get('HTTP_USER_AGENT', ''),
            client_model=_clean_analytics_label(request.data.get('client_model', ''), 80),
            client_platform=_clean_analytics_label(request.data.get('client_platform', ''), 40),
            client_device_type=_clean_analytics_label(request.data.get('client_device_type', ''), 12),
        )
        city = resolve_ip_city(get_client_ip(request), request=request)
        visitor_id = _clean_analytics_label(serializer.validated_data.get('visitor_id', ''), 36)
        journey_summary = ''
        if visitor_id:
            prior_views = VisitorPageView.objects.filter(visitor_id=visitor_id).order_by('created_at')
            visit_count = prior_views.values('session_id').distinct().count()
            page_labels = {
                '/': 'Home',
                '/about': 'About',
                '/services': 'Services',
                '/trainers': 'Trainers',
                '/membership': 'Membership',
                '/gallery': 'Gallery',
                '/contact': 'Contact',
            }
            seen_pages = []
            for path in prior_views.values_list('page_path', flat=True):
                label = page_labels.get(path, path)
                if label not in seen_pages:
                    seen_pages.append(label)
            if seen_pages:
                prefix = f'{visit_count} visit{"s" if visit_count != 1 else ""}' if visit_count else '1st visit'
                journey_summary = f'{prefix} • Viewed {", ".join(seen_pages[:5])}'[:255]
        serializer.save(
            status=GymEnquiry.Status.REENQUIRY if existing_member else GymEnquiry.Status.PENDING,
            device_summary=device['device_summary'],
            city=city,
            journey_summary=journey_summary,
        )


class PublicPlanListView(generics.ListAPIView):
    queryset = MembershipPlan.objects.filter(active=True).order_by('monthly_price')
    serializer_class = MembershipPlanSerializer
    permission_classes = (permissions.AllowAny,)


class PublicTrainerListView(generics.ListAPIView):
    queryset = Trainer.objects.filter(active=True).order_by('name')
    serializer_class = TrainerSerializer
    permission_classes = (permissions.AllowAny,)


class PublicServiceListView(generics.ListAPIView):
    queryset = ServiceProgram.objects.filter(active=True).order_by('name')
    serializer_class = ServiceProgramSerializer
    permission_classes = (permissions.AllowAny,)


class PublicSiteContentView(generics.ListAPIView):
    queryset = SiteContent.objects.all()
    serializer_class = SiteContentSerializer
    permission_classes = (permissions.AllowAny,)


class PublicBannerListView(generics.ListAPIView):
    queryset = PromoBanner.objects.filter(active=True).order_by('placement')
    serializer_class = PromoBannerSerializer
    permission_classes = (permissions.AllowAny,)


class PublicGalleryListView(generics.ListAPIView):
    queryset = GalleryImage.objects.filter(active=True).order_by('-created_at', '-pk')
    serializer_class = GalleryImageSerializer
    permission_classes = (permissions.AllowAny,)


class PublicClubSettingsView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        club, _ = ClubSettings.objects.get_or_create(pk=1)
        return Response(ClubSettingsSerializer(club).data)


class VisitorPageViewSerializer(serializers.Serializer):
    visitor_id = serializers.UUIDField()
    session_id = serializers.UUIDField()
    page_path = serializers.CharField(max_length=300)
    source = serializers.CharField(max_length=100, required=False, allow_blank=True)
    campaign = serializers.CharField(max_length=100, required=False, allow_blank=True)
    client_model = serializers.CharField(max_length=80, required=False, allow_blank=True)
    client_platform = serializers.CharField(max_length=40, required=False, allow_blank=True)
    client_device_type = serializers.CharField(max_length=12, required=False, allow_blank=True)

    def validate_page_path(self, value):
        if not value.startswith('/') or value.startswith('//'):
            raise serializers.ValidationError('Use a site-relative page path.')
        return urlsplit(value).path[:300] or '/'


class VisitorPageDurationSerializer(serializers.Serializer):
    duration_seconds = serializers.IntegerField(min_value=0, max_value=86400)


def _clean_analytics_label(value, max_length):
    value = re.sub(r'[\x00-\x1f\x7f]', '', str(value or '')).strip()
    return value[:max_length]


def _visitor_source(value):
    source = _clean_analytics_label(value, 100)
    if not source or '@' in source:
        return ''
    try:
        parsed_hostname = urlsplit(source).hostname
    except ValueError:
        parsed_hostname = None
    hostname = (parsed_hostname or source).lower().removeprefix('www.')
    try:
        ipaddress.ip_address(hostname)
        return ''
    except ValueError:
        pass
    if not parsed_hostname:
        hostname = re.sub(r'[^a-zA-Z0-9._-]', '', hostname)
    aliases = {
        'instagram': 'Instagram',
        'facebook': 'Facebook',
        'google': 'Google',
        'tiktok': 'TikTok',
        'youtube': 'YouTube',
        'linkedin': 'LinkedIn',
    }
    if hostname in aliases:
        return aliases[hostname]
    known_sources = (
        (('instagram.com',), 'Instagram'),
        (('facebook.com', 'fb.com'), 'Facebook'),
        (('google.',), 'Google'),
        (('tiktok.com',), 'TikTok'),
        (('youtube.com', 'youtu.be'), 'YouTube'),
        (('linkedin.com',), 'LinkedIn'),
    )
    for domains, label in known_sources:
        if any(hostname == domain or hostname.endswith(f'.{domain}') for domain in domains):
            return label
        if domains == ('google.',) and (hostname.startswith('google.') or '.google.' in hostname):
            return label
    return hostname[:100]


def _campaign_label(value):
    campaign = _clean_analytics_label(value, 100)
    if '@' in campaign:
        return ''
    return re.sub(r'[^a-zA-Z0-9._-]+', '-', campaign).strip('-._')[:100]


class PublicVisitorPageView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'analytics'

    def post(self, request):
        serializer = VisitorPageViewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        device = parse_user_agent(
            request.META.get('HTTP_USER_AGENT', ''),
            client_model=_clean_analytics_label(data.get('client_model', ''), 80),
            client_platform=_clean_analytics_label(data.get('client_platform', ''), 40),
            client_device_type=_clean_analytics_label(data.get('client_device_type', ''), 12),
        )
        if device['is_bot']:
            return Response({'tracked': False})

        page_view = VisitorPageView.objects.create(
            visitor_id=data['visitor_id'],
            session_id=data['session_id'],
            page_path=data['page_path'],
            source=_visitor_source(data.get('source')),
            campaign=_campaign_label(data.get('campaign')),
            device_type=device['device_type'],
            device_model=_clean_analytics_label(device['device_model'], 80),
            os_name=_clean_analytics_label(device['os_name'], 40),
            browser_name=_clean_analytics_label(device['browser_name'], 40),
            city=_clean_analytics_label(resolve_ip_city(get_client_ip(request), request=request), 80),
        )
        return Response({'id': page_view.pk}, status=status.HTTP_201_CREATED)


class PublicVisitorPageDurationView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'analytics'

    def post(self, request, pk):
        serializer = VisitorPageDurationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        duration = serializer.validated_data['duration_seconds']
        updated = VisitorPageView.objects.filter(pk=pk).update(
            duration_seconds=Greatest('duration_seconds', Value(duration)),
            last_seen_at=timezone.now(),
        )
        return Response({'updated': bool(updated)}, status=status.HTTP_200_OK if updated else status.HTTP_404_NOT_FOUND)


class AdminVisitorAnalyticsView(APIView):
    permission_classes = (permissions.IsAdminUser,)

    def get(self, request):
        now = timezone.now()
        today = timezone.localdate()
        tz = timezone.get_current_timezone()
        today_start = timezone.make_aware(datetime.combine(today, time.min), tz)

        date_param = (request.query_params.get('date') or '').strip()
        range_param = (request.query_params.get('range') or 'today').strip().lower()
        start_param = (request.query_params.get('start') or '').strip()
        end_param = (request.query_params.get('end') or '').strip()
        visits = VisitorPageView.objects.all()

        if start_param or end_param:
            try:
                start_day = datetime.strptime(start_param, '%Y-%m-%d').date() if start_param else today
                end_day = datetime.strptime(end_param, '%Y-%m-%d').date() if end_param else start_day
            except ValueError:
                start_day, end_day = today, today
            if end_day < start_day:
                start_day, end_day = end_day, start_day
            window_start = timezone.make_aware(datetime.combine(start_day, time.min), tz)
            window_end = timezone.make_aware(datetime.combine(end_day, time.min), tz) + timedelta(days=1)
            visits = visits.filter(created_at__gte=window_start, created_at__lt=window_end)
        elif date_param:
            try:
                selected_day = datetime.strptime(date_param, '%Y-%m-%d').date()
                day_start = timezone.make_aware(datetime.combine(selected_day, time.min), tz)
                visits = visits.filter(created_at__gte=day_start, created_at__lt=day_start + timedelta(days=1))
            except ValueError:
                visits = visits.filter(created_at__gte=today_start, created_at__lt=today_start + timedelta(days=1))
        elif range_param == 'yesterday':
            yesterday_start = today_start - timedelta(days=1)
            visits = visits.filter(created_at__gte=yesterday_start, created_at__lt=today_start)
        elif range_param == '7d':
            visits = visits.filter(created_at__gte=today_start - timedelta(days=6), created_at__lt=today_start + timedelta(days=1))
        elif range_param == '30d':
            visits = visits.filter(created_at__gte=today_start - timedelta(days=29), created_at__lt=today_start + timedelta(days=1))
        elif range_param == 'all':
            pass
        else:
            visits = visits.filter(created_at__gte=today_start, created_at__lt=today_start + timedelta(days=1))
        visitor_total = visits.values('visitor_id').distinct().count()
        active_visitors = VisitorPageView.objects.filter(
            last_seen_at__gte=now - timedelta(minutes=5),
        ).values('visitor_id').distinct().count()
        device_breakdown = []
        for row in visits.values('device_type').annotate(visitors=Count('visitor_id', distinct=True)).order_by('device_type'):
            device_breakdown.append({
                'device_type': row['device_type'],
                'visitors': row['visitors'],
                'percentage': round(row['visitors'] * 100 / visitor_total) if visitor_total else 0,
            })
        top_pages = list(
            visits.values('page_path').annotate(views=Count('id')).order_by('-views', 'page_path')[:10],
        )

        seen_sessions = set()
        recent_items = []
        for item in visits.order_by('-last_seen_at')[:100]:
            sid = str(item.session_id)
            if sid in seen_sessions:
                continue
            seen_sessions.add(sid)
            recent_items.append(item)
            if len(recent_items) >= 25:
                break
        visitor_ids = {item.visitor_id for item in recent_items}
        session_ids = {item.session_id for item in recent_items}

        visit_counts = {}
        if visitor_ids:
            for row in (
                VisitorPageView.objects.filter(visitor_id__in=visitor_ids)
                .values('visitor_id')
                .annotate(total_sessions=Count('session_id', distinct=True))
            ):
                visit_counts[str(row['visitor_id'])] = row['total_sessions']

        session_journeys = {}
        session_totals = {}
        if session_ids:
            for pv in (
                VisitorPageView.objects.filter(session_id__in=session_ids)
                .order_by('created_at')
                .values('session_id', 'page_path', 'duration_seconds')
            ):
                sid = str(pv['session_id'])
                dur = pv['duration_seconds'] or 0
                session_totals[sid] = session_totals.get(sid, 0) + dur
                pages_list = session_journeys.setdefault(sid, [])
                if pages_list and pages_list[-1]['page_path'] == pv['page_path']:
                    pages_list[-1]['duration_seconds'] += dur
                else:
                    pages_list.append({
                        'page_path': pv['page_path'],
                        'duration_seconds': dur,
                    })

        recent_visits = []
        for item in recent_items:
            v_count = visit_counts.get(str(item.visitor_id), 1)
            sid = str(item.session_id)
            recent_visits.append({
                'id': str(item.pk),
                'time': item.last_seen_at,
                'page_path': item.page_path,
                'source': item.source,
                'campaign': item.campaign,
                'city': item.city or 'Unknown',
                'device_type': item.device_type,
                'device_model': item.device_model,
                'os_name': item.os_name,
                'browser_name': item.browser_name,
                'duration_seconds': session_totals.get(sid, item.duration_seconds),
                'page_duration_seconds': item.duration_seconds,
                'visit_count': v_count,
                'is_returning': v_count > 1,
                'session_pages': session_journeys.get(sid, []),
            })
        return Response({
            'visitors_today': visitor_total,
            'visits_today': visits.values('session_id').distinct().count(),
            'active_visitors': active_visitors,
            'page_views_today': visits.count(),
            'device_breakdown': device_breakdown,
            'top_pages': top_pages,
            'recent_visits': recent_visits,
            'location_available': True,
        })


class AdminDashboardView(APIView):
    def get(self, request):
        today = timezone.localdate()
        tz = timezone.get_current_timezone()
        day_start = timezone.make_aware(datetime.combine(today, time.min), tz)
        day_end = day_start + timedelta(days=1)

        month_starts = []
        year, month = today.year, today.month
        for _ in range(6):
            month_starts.insert(0, (year, month))
            month -= 1
            if month == 0:
                month, year = 12, year - 1

        revenue_chart = []
        for year, month in month_starts:
            m_start = timezone.make_aware(datetime(year, month, 1), tz)
            next_y, next_m = (year + 1, 1) if month == 12 else (year, month + 1)
            m_end = timezone.make_aware(datetime(next_y, next_m, 1), tz)
            total = (
                PaymentReceipt.objects.filter(status='PAID', created_at__gte=m_start, created_at__lt=m_end)
                .aggregate(total=Sum('amount'))['total']
                or 0
            )
            revenue_chart.append({'label': m_start.strftime('%b').upper(), 'value': round(float(total) / 1000, 2)})

        cur_m_start = timezone.make_aware(datetime(today.year, today.month, 1), tz)
        next_cy, next_cm = (today.year + 1, 1) if today.month == 12 else (today.year, today.month + 1)
        cur_m_end = timezone.make_aware(datetime(next_cy, next_cm, 1), tz)
        monthly_revenue = (
            PaymentReceipt.objects.filter(status='PAID', created_at__gte=cur_m_start, created_at__lt=cur_m_end)
            .aggregate(total=Sum('amount'))['total']
            or 0
        )
        return Response({
            'active_members': Member.objects.filter(status=Member.Status.ACTIVE).count(),
            'monthly_revenue': monthly_revenue,
            'revenue_chart': revenue_chart,
            'pending_enquiries': GymEnquiry.objects.filter(status=GymEnquiry.Status.PENDING).count(),
            'today_checkins': AttendanceLog.objects.filter(checked_in_at__gte=day_start, checked_in_at__lt=day_end).count(),
            'open_enquiries': GymEnquiry.objects.exclude(status=GymEnquiry.Status.CLOSED).count(),
            'paid_revenue': PaymentReceipt.objects.filter(status='PAID').aggregate(total=Sum('amount'))['total'] or 0,
        })


class AdminEnquiryListView(generics.ListAPIView):
    queryset = GymEnquiry.objects.all().order_by('-created_at')
    serializer_class = GymEnquirySerializer


class AdminEnquiryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = GymEnquiry.objects.all()
    serializer_class = GymEnquirySerializer


class AdminEnquiryConvertView(APIView):
    """Create a member (and optional subscription) from an enquiry atomically."""

    def post(self, request, pk):
        serializer = EnquiryConvertSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            enquiry = GymEnquiry.objects.select_for_update().filter(pk=pk).first()
            if enquiry is None:
                return Response({'detail': 'Enquiry not found.'}, status=status.HTTP_404_NOT_FOUND)

            enquiry_key = _phone_key(enquiry.phone)
            duplicate_member = Member.objects.filter(phone=enquiry.phone).exists() or (
                len(enquiry_key) == 10
                and any(_phone_key(existing) == enquiry_key for existing in Member.objects.values_list('phone', flat=True))
            )
            if duplicate_member:
                existing_member = Member.objects.filter(phone=enquiry.phone).first()
                if existing_member is None:
                    existing_member = next(
                        (
                            member
                            for member in Member.objects.select_related('plan', 'coach').all()
                            if len(enquiry_key) == 10 and _phone_key(member.phone) == enquiry_key
                        ),
                        None,
                    )
                if existing_member:
                    existing_member_data = MemberSerializer(existing_member).data
                else:
                    existing_member_data = None
                return Response(
                    {
                        'detail': f'A member with this phone number ({enquiry.phone}) already exists. Open Members and search this number to view the existing member.',
                        'existing_member': existing_member_data,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            member_name = (data.get('name') or enquiry.name or '').strip() or enquiry.name
            member_status = data['status']
            expiry = data.get('expiry_date')
            if expiry is None:
                if member_status == Member.Status.TRIAL:
                    expiry = timezone.localdate() + timedelta(days=7)
                elif member_status == Member.Status.ACTIVE:
                    expiry = timezone.localdate() + timedelta(days=30)

            plan = data.get('plan')
            member = Member.objects.create(
                name=member_name,
                phone=enquiry.phone,
                email=enquiry.email,
                plan=plan,
                coach=data.get('coach'),
                status=member_status,
                expiry_date=expiry,
                goal=(enquiry.interest or '')[:160],
            )

            if plan:
                Subscription.objects.create(
                    member=member,
                    plan=plan,
                    start_date=timezone.localdate(),
                    end_date=expiry,
                    billing_cycle='Monthly',
                    amount=plan.monthly_price,
                    status='ACTIVE',
                )

            enquiry.status = GymEnquiry.Status.APPROVED
            enquiry.save(update_fields=['status', 'updated_at'])

            MemberNotification.objects.create(
                member=member,
                category='CLUB',
                title='Welcome to BRUTE|FIT',
                message=f'Your {member_status.lower()} membership profile has been created. Member ID {member.member_code}.',
            )

        return Response({
            'created': True,
            'member': MemberSerializer(member).data,
            'enquiry': GymEnquirySerializer(enquiry).data,
        }, status=status.HTTP_201_CREATED)


class AdminMemberListCreateView(generics.ListCreateAPIView):
    queryset = Member.objects.select_related('plan', 'coach').all().order_by('-created_at')
    serializer_class = MemberSerializer


class AdminMemberDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Member.objects.select_related('plan', 'coach').all()
    serializer_class = MemberSerializer


class AdminPlanListCreateView(generics.ListCreateAPIView):
    queryset = MembershipPlan.objects.all().order_by('name')
    serializer_class = MembershipPlanSerializer


class AdminPlanDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MembershipPlan.objects.all()
    serializer_class = MembershipPlanSerializer


class AdminTrainerListCreateView(generics.ListCreateAPIView):
    queryset = Trainer.objects.all().order_by('name')
    serializer_class = TrainerSerializer


class AdminTrainerDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Trainer.objects.all()
    serializer_class = TrainerSerializer


class AdminServiceListCreateView(generics.ListCreateAPIView):
    queryset = ServiceProgram.objects.all().order_by('name')
    serializer_class = ServiceProgramSerializer


class AdminServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ServiceProgram.objects.all()
    serializer_class = ServiceProgramSerializer


class AdminSubscriptionListCreateView(generics.ListCreateAPIView):
    queryset = Subscription.objects.select_related('member', 'plan').all().order_by('-created_at')
    serializer_class = SubscriptionSerializer


class AdminSubscriptionDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Subscription.objects.select_related('member', 'plan').all()
    serializer_class = SubscriptionSerializer


class AdminPaymentListCreateView(generics.ListCreateAPIView):
    queryset = PaymentReceipt.objects.select_related('member').all().order_by('-created_at')
    serializer_class = PaymentReceiptSerializer


class AdminAttendanceListCreateView(generics.ListCreateAPIView):
    queryset = AttendanceLog.objects.select_related('member').all().order_by('-checked_in_at')
    serializer_class = AttendanceLogSerializer


class AdminBannerListCreateView(generics.ListCreateAPIView):
    queryset = PromoBanner.objects.all().order_by('placement')
    serializer_class = PromoBannerSerializer


class AdminBannerDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = PromoBanner.objects.all()
    serializer_class = PromoBannerSerializer


class AdminSiteContentListView(generics.ListAPIView):
    queryset = SiteContent.objects.all()
    serializer_class = SiteContentSerializer


class AdminSiteContentUpsertView(APIView):
    def put(self, request, key):
        instance = SiteContent.objects.filter(key=key).first()
        serializer = SiteContentSerializer(instance, data={'key': key, 'content': request.data}, partial=instance is not None)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminGalleryListCreateView(generics.ListCreateAPIView):
    queryset = GalleryImage.objects.all().order_by('-created_at', '-pk')
    serializer_class = GalleryImageSerializer


class AdminGalleryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = GalleryImage.objects.all()
    serializer_class = GalleryImageSerializer

    def perform_destroy(self, instance):
        image_file = instance.image_file
        instance.delete()
        if image_file:
            image_file.delete(save=False)


class AdminClubSettingsView(APIView):
    def get(self, request):
        settings, _ = ClubSettings.objects.get_or_create(pk=1)
        return Response(ClubSettingsSerializer(settings).data)

    def put(self, request):
        settings, _ = ClubSettings.objects.get_or_create(pk=1)
        serializer = ClubSettingsSerializer(settings, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminProfileView(APIView):
    def get(self, request):
        return Response(AdminProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = AdminProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(AdminProfileSerializer(user).data)


class PasswordResetRequestView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'password_reset'

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip()

        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user and user.email:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_url = f'{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}'
            try:
                send_mail(
                    'Reset your BRUTE|FIT password',
                    (
                        'We received a request to reset your BRUTE|FIT password.\n\n'
                        f'Open this link to choose a new password:\n{reset_url}\n\n'
                        'The link expires in 3 days. If you did not request this, you can ignore this email.'
                    ),
                    settings.DEFAULT_FROM_EMAIL,
                    [user.email],
                    fail_silently=False,
                )
            except Exception:
                # Keep the generic response (no account enumeration), but never
                # swallow a broken SMTP config silently in server logs.
                logger.exception('Password reset email failed for user pk=%s', user.pk)

        return Response({'detail': 'If an account exists for that email, a reset link has been sent.'})


class PasswordResetConfirmView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'password_reset'

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            user_id = force_str(urlsafe_base64_decode(data['uid']))
            user = User.objects.filter(pk=user_id, is_active=True).first()
        except (TypeError, ValueError, OverflowError):
            user = None

        if user is None or not default_token_generator.check_token(user, data['token']):
            return Response(
                {'token': ['This reset link is invalid or has expired. Request a new one.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(data['new_password'], user)
        except DjangoValidationError as exc:
            return Response({'new_password': list(exc.messages)}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(data['new_password'])
        user.save(update_fields=['password'])
        return Response({'detail': 'Password updated. You can now sign in.'})
