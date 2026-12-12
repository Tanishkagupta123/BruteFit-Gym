from uuid import uuid4

from django.conf import settings
from django.db import models
from django.utils import timezone


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class MembershipPlan(TimestampedModel):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    monthly_price = models.DecimalField(max_digits=10, decimal_places=2)
    quarterly_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    yearly_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    badge = models.CharField(max_length=50, default='CLUB PLAN')
    features = models.JSONField(default=list, blank=True)
    featured = models.BooleanField(default=False)
    active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Trainer(TimestampedModel):
    name = models.CharField(max_length=120)
    specialty = models.CharField(max_length=120, blank=True)
    discipline = models.CharField(max_length=120, blank=True)
    category = models.CharField(max_length=80, blank=True)
    experience = models.CharField(max_length=60, blank=True)
    image_key = models.CharField(max_length=40, blank=True)
    booking_slots = models.JSONField(default=list, blank=True)
    bio = models.TextField(blank=True)
    image_url = models.URLField(blank=True)
    active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class ServiceProgram(TimestampedModel):
    name = models.CharField(max_length=120)
    category = models.CharField(max_length=80, blank=True)
    description = models.TextField(blank=True)
    duration = models.CharField(max_length=60, blank=True)
    schedule_note = models.CharField(max_length=160, blank=True)
    intensity = models.CharField(max_length=80, blank=True)
    image_key = models.CharField(max_length=40, blank=True)
    features = models.JSONField(default=list, blank=True)
    image_url = models.URLField(blank=True)
    active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class GymEnquiry(TimestampedModel):
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        REENQUIRY = 'REENQUIRY', 'Already Registered Member'
        APPROVED = 'APPROVED', 'Approved'
        CONTACTED = 'CONTACTED', 'Contacted'
        CLOSED = 'CLOSED', 'Closed'

    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    interest = models.CharField(max_length=160, blank=True)
    source = models.CharField(max_length=100, default='Website Form')
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    notes = models.TextField(blank=True)
    visitor_id = models.CharField(max_length=36, blank=True, db_index=True)
    device_summary = models.CharField(max_length=120, blank=True)
    city = models.CharField(max_length=80, blank=True)
    journey_summary = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f'{self.name} ({self.phone})'


class Member(TimestampedModel):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        TRIAL = 'TRIAL', 'Trial'
        EXPIRED = 'EXPIRED', 'Expired'
        INACTIVE = 'INACTIVE', 'Inactive'

    name = models.CharField(max_length=120)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='gym_member')
    member_code = models.CharField(max_length=24, unique=True, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, unique=True)
    plan = models.ForeignKey(MembershipPlan, null=True, blank=True, on_delete=models.SET_NULL, related_name='members')
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    expiry_date = models.DateField(null=True, blank=True)
    coach = models.ForeignKey(Trainer, null=True, blank=True, on_delete=models.SET_NULL, related_name='members')
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=30, blank=True)
    height_cm = models.PositiveSmallIntegerField(null=True, blank=True)
    weight_kg = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    goal = models.CharField(max_length=160, blank=True)
    emergency_name = models.CharField(max_length=120, blank=True)
    emergency_phone = models.CharField(max_length=30, blank=True)
    joined_on = models.DateField(default=timezone.localdate)

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        creating = self.pk is None
        super().save(*args, **kwargs)
        if creating and not self.member_code:
            self.member_code = f'BF-IND-{2040 + self.pk:04d}'
            super().save(update_fields=['member_code'])


class Subscription(TimestampedModel):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='subscriptions')
    plan = models.ForeignKey(MembershipPlan, on_delete=models.PROTECT, related_name='subscriptions')
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    billing_cycle = models.CharField(max_length=30, default='Monthly')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=12, default='ACTIVE')
    auto_renew = models.BooleanField(default=False)
    freeze_days_used = models.PositiveSmallIntegerField(default=0)
    freeze_days_max = models.PositiveSmallIntegerField(default=15)


class PaymentReceipt(TimestampedModel):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='payments')
    subscription = models.ForeignKey(Subscription, null=True, blank=True, on_delete=models.SET_NULL, related_name='payments')
    receipt_number = models.CharField(max_length=40, unique=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    method = models.CharField(max_length=40, blank=True)
    transaction_reference = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=12, default='PAID')
    paid_at = models.DateTimeField(null=True, blank=True)


class PaymentOrder(TimestampedModel):
    class Status(models.TextChoices):
        CREATED = 'CREATED', 'Created'
        PAID = 'PAID', 'Paid'
        FAILED = 'FAILED', 'Failed'

    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='payment_orders')
    plan = models.ForeignKey(MembershipPlan, on_delete=models.PROTECT, related_name='payment_orders')
    billing_cycle = models.CharField(max_length=20)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    gst_amount = models.DecimalField(max_digits=10, decimal_places=2)
    promo_code = models.CharField(max_length=30, blank=True)
    receipt_number = models.CharField(max_length=40, unique=True)
    razorpay_order_id = models.CharField(max_length=80, unique=True)
    razorpay_payment_id = models.CharField(max_length=80, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.CREATED)


class MemberNotification(TimestampedModel):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='notifications')
    category = models.CharField(max_length=20, default='CLUB')
    title = models.CharField(max_length=140)
    message = models.TextField()
    read = models.BooleanField(default=False)


class AttendanceLog(TimestampedModel):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='attendance')
    checked_in_at = models.DateTimeField()
    zone = models.CharField(max_length=100, blank=True)
    mode = models.CharField(max_length=30, default='FRONT DESK')


class VisitorPageView(models.Model):
    id = models.CharField(max_length=36, primary_key=True, default=uuid4, editable=False)
    visitor_id = models.CharField(max_length=36, db_index=True)
    session_id = models.CharField(max_length=36, db_index=True)
    page_path = models.CharField(max_length=300)
    source = models.CharField(max_length=100, blank=True)
    campaign = models.CharField(max_length=100, blank=True)
    device_type = models.CharField(max_length=12, default='Other')
    device_model = models.CharField(max_length=80, blank=True)
    os_name = models.CharField(max_length=40, blank=True)
    browser_name = models.CharField(max_length=40, blank=True)
    city = models.CharField(max_length=80, blank=True, default='')
    duration_seconds = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    last_seen_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        indexes = [
            models.Index(fields=['created_at', 'page_path'], name='app_visitor_created_3b2d80_idx'),
            models.Index(fields=['created_at', 'device_type'], name='app_visitor_created_c4e9a4_idx'),
        ]


class AdminSessionLog(TimestampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='gym_admin_sessions')
    action = models.CharField(max_length=30)
    ip_address = models.GenericIPAddressField(null=True, blank=True)


class PromoBanner(TimestampedModel):
    placement = models.CharField(max_length=80)
    title = models.CharField(max_length=200)
    cta = models.CharField(max_length=80, blank=True)
    active = models.BooleanField(default=True)


class SiteContent(TimestampedModel):
    key = models.CharField(max_length=80, unique=True)
    content = models.JSONField(default=dict, blank=True)


class GalleryImage(TimestampedModel):
    title = models.CharField(max_length=120)
    tag = models.CharField(max_length=60, blank=True)
    image_url = models.URLField(max_length=500, blank=True)
    image_file = models.FileField(upload_to='gallery/', blank=True)
    active = models.BooleanField(default=True)


class ClubSettings(TimestampedModel):
    name = models.CharField(max_length=160, default='BRUTE|FIT — THE CAGE HQ')
    address = models.TextField(blank=True)
    gstin = models.CharField(max_length=20, blank=True)


class SaaSPlan(TimestampedModel):
    name = models.CharField(max_length=100, unique=True)
    monthly_price = models.DecimalField(max_digits=10, decimal_places=2)
    members_cap = models.CharField(max_length=80)
    branches = models.CharField(max_length=120)
    badge = models.CharField(max_length=50, blank=True)
    active = models.BooleanField(default=True)


class GymTenant(TimestampedModel):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        PENDING = 'PENDING', 'Pending'
        TRIAL = 'TRIAL', 'Trial'
        EXPIRED = 'EXPIRED', 'Expired'
        REJECTED = 'REJECTED', 'Rejected'

    name = models.CharField(max_length=160)
    city = models.CharField(max_length=100)
    owner_name = models.CharField(max_length=120)
    owner_email = models.EmailField(blank=True)
    plan = models.ForeignKey(SaaSPlan, null=True, blank=True, on_delete=models.SET_NULL, related_name='gyms')
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    member_count = models.PositiveIntegerField(default=0)


class PlatformSettings(TimestampedModel):
    brand_name = models.CharField(max_length=120, default='BRUTE|FIT SAAS OS')
    platform_fee_percent = models.DecimalField(max_digits=5, decimal_places=2, default=2.5)
