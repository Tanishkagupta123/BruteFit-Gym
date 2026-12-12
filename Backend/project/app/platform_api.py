from django.db.models import Sum
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import GymTenant, PaymentReceipt, PlatformSettings, SaaSPlan
from .permissions import IsPlatformSuperAdmin
from .serializers import GymTenantSerializer, PlatformSettingsSerializer, SaaSPlanSerializer


class SaaSDashboardView(APIView):
    permission_classes = (IsPlatformSuperAdmin,)

    def get(self, request):
        gyms = GymTenant.objects.all()
        mrr = gyms.filter(status=GymTenant.Status.ACTIVE).aggregate(total=Sum('plan__monthly_price'))['total'] or 0
        return Response({
            'total_gyms': gyms.count(), 'active_gyms': gyms.filter(status=GymTenant.Status.ACTIVE).count(),
            'pending_gyms': gyms.filter(status=GymTenant.Status.PENDING).count(),
            'total_members': gyms.aggregate(total=Sum('member_count'))['total'] or 0,
            'monthly_recurring_revenue': mrr,
            'platform_fee_revenue': round(float(mrr) * float(PlatformSettings.objects.first().platform_fee_percent) / 100, 2) if PlatformSettings.objects.exists() else 0,
        })


class SaaSGymListCreateView(generics.ListCreateAPIView):
    queryset = GymTenant.objects.select_related('plan').all().order_by('-created_at')
    serializer_class = GymTenantSerializer
    permission_classes = (IsPlatformSuperAdmin,)


class SaaSGymDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = GymTenant.objects.select_related('plan').all()
    serializer_class = GymTenantSerializer
    permission_classes = (IsPlatformSuperAdmin,)


class SaaSPlanListCreateView(generics.ListCreateAPIView):
    queryset = SaaSPlan.objects.all().order_by('monthly_price')
    serializer_class = SaaSPlanSerializer
    permission_classes = (IsPlatformSuperAdmin,)

    def get_queryset(self):
        defaults = [
            ('STARTER CLUB', 4999, 'Up to 250 Members', '1 Club Location', 'SINGLE GYM'),
            ('PRO NETWORK', 9999, 'Up to 1,000 Members', 'Up to 3 Branches', 'MOST POPULAR'),
            ('ENTERPRISE OS', 14999, 'Unlimited Members', 'Unlimited Franchises + Custom Domain', 'FULL SAAS'),
        ]
        for name, price, cap, branches, badge in defaults:
            SaaSPlan.objects.get_or_create(name=name, defaults={'monthly_price': price, 'members_cap': cap, 'branches': branches, 'badge': badge})
        return SaaSPlan.objects.all().order_by('monthly_price')


class SaaSPlanDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = SaaSPlan.objects.all()
    serializer_class = SaaSPlanSerializer
    permission_classes = (IsPlatformSuperAdmin,)


class PlatformSettingsView(APIView):
    permission_classes = (IsPlatformSuperAdmin,)

    def get(self, request):
        instance, _ = PlatformSettings.objects.get_or_create(pk=1)
        return Response(PlatformSettingsSerializer(instance).data)

    def patch(self, request):
        instance, _ = PlatformSettings.objects.get_or_create(pk=1)
        serializer = PlatformSettingsSerializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
