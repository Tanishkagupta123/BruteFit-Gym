from django.contrib import admin

from .models import AttendanceLog, ClubSettings, GalleryImage, GymEnquiry, GymTenant, Member, MemberNotification, MembershipPlan, PaymentOrder, PaymentReceipt, PlatformSettings, PromoBanner, SaaSPlan, ServiceProgram, SiteContent, Subscription, Trainer


@admin.register(GymEnquiry)
class GymEnquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'interest', 'source', 'status', 'created_at')
    list_filter = ('status', 'source', 'created_at')
    search_fields = ('name', 'phone', 'email')


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'plan', 'status', 'expiry_date')
    list_filter = ('status', 'plan')
    search_fields = ('name', 'phone', 'email')


for model in (MembershipPlan, Trainer, ServiceProgram, Subscription, PaymentReceipt, PaymentOrder, MemberNotification, AttendanceLog, PromoBanner, SiteContent, GalleryImage, ClubSettings, SaaSPlan, GymTenant, PlatformSettings):
    admin.site.register(model)
