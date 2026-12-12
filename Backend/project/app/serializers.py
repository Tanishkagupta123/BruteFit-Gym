from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    AttendanceLog, ClubSettings, GalleryImage, GymEnquiry, GymTenant, Member, MemberNotification,
    MembershipPlan, PaymentOrder, PaymentReceipt, PlatformSettings, PromoBanner, SaaSPlan,
    ServiceProgram, SiteContent, Subscription, Trainer,
)

User = get_user_model()


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        identifier = attrs.pop('identifier', '').strip()
        password = attrs.get('password')
        user = User.objects.filter(email__iexact=identifier).first() or User.objects.filter(username__iexact=identifier).first()
        if user is None and identifier:
            digits = ''.join(character for character in identifier if character.isdigit())
            if digits:
                from .models import Member
                member = Member.objects.filter(phone__endswith=digits[-10:]).first()
                if member and member.email:
                    user = User.objects.filter(email__iexact=member.email).first()
        if user is None:
            raise serializers.ValidationError({'detail': 'Invalid username/email or password.'})
        authenticated = authenticate(request=self.context.get('request'), username=user.get_username(), password=password)
        if authenticated is None or not authenticated.is_active or not authenticated.is_staff:
            raise serializers.ValidationError({'detail': 'Invalid admin credentials.'})
        refresh = RefreshToken.for_user(authenticated)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {'id': authenticated.pk, 'username': authenticated.get_username(), 'email': authenticated.email, 'name': authenticated.get_full_name() or authenticated.get_username(), 'role': 'SUPER_ADMIN' if authenticated.is_superuser else 'GYM_ADMIN'},
        }


def phone_key(value):
    """Last-10-digits key so +91 / spaces / formats all compare equally."""
    digits = ''.join(ch for ch in (value or '') if ch.isdigit())
    return digits[-10:] if len(digits) >= 10 else digits


class GymEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = GymEnquiry
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class PublicGymEnquirySerializer(GymEnquirySerializer):
    class Meta(GymEnquirySerializer.Meta):
        read_only_fields = ('id', 'status', 'device_summary', 'city', 'journey_summary', 'created_at', 'updated_at')

    def validate(self, attrs):
        # Repeat enquiries are allowed; existing-member leads are marked
        # separately by PublicEnquiryCreateView.perform_create.
        return super().validate(attrs)


class MembershipPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipPlan
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class TrainerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trainer
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class ServiceProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceProgram
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class MemberSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source='plan.name', read_only=True, default='')
    plan_monthly_price = serializers.DecimalField(
        source='plan.monthly_price', max_digits=10, decimal_places=2, read_only=True, default=None,
    )
    plan_yearly_price = serializers.DecimalField(
        source='plan.yearly_price', max_digits=10, decimal_places=2, read_only=True, default=None,
    )
    coach_name = serializers.CharField(source='coach.name', read_only=True, default='')

    class Meta:
        model = Member
        fields = '__all__'
        read_only_fields = ('id', 'user', 'member_code', 'created_at', 'updated_at')

    def validate_phone(self, value):
        key = phone_key(value)
        if len(key) == 10:
            members = Member.objects.exclude(pk=self.instance.pk) if self.instance else Member.objects.all()
            if any(phone_key(existing) == key for existing in members.values_list('phone', flat=True)):
                raise serializers.ValidationError(
                    f'A member with this phone number ({value}) already exists.'
                )
        return value


class SubscriptionSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.name', read_only=True)
    plan_name = serializers.CharField(source='plan.name', read_only=True)

    class Meta:
        model = Subscription
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class PaymentReceiptSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.name', read_only=True)
    member_code = serializers.CharField(source='member.member_code', read_only=True)
    plan_name = serializers.CharField(source='subscription.plan.name', read_only=True, default='')

    class Meta:
        model = PaymentReceipt
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class AttendanceLogSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.name', read_only=True)

    class Meta:
        model = AttendanceLog
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class PromoBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoBanner
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class SiteContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteContent
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class GalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryImage
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate(self, attrs):
        image_file = attrs.get('image_file', getattr(self.instance, 'image_file', None))
        image_url = attrs.get('image_url', getattr(self.instance, 'image_url', ''))
        if not image_file and not image_url:
            raise serializers.ValidationError({'image_url': 'Provide an image file or an image URL.'})
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.image_file:
            request = self.context.get('request')
            url = instance.image_file.url
            data['image_url'] = request.build_absolute_uri(url) if request else url
            data['has_uploaded_file'] = True
        else:
            data['has_uploaded_file'] = False
        return data


class ClubSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClubSettings
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class AdminProfileSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150, required=False)
    email = serializers.EmailField(required=False, allow_blank=True)

    def to_representation(self, user):
        return {'id': user.pk, 'name': user.get_full_name() or user.get_username(), 'email': user.email, 'username': user.get_username()}

    def update(self, user, validated_data):
        if 'name' in validated_data:
            parts = validated_data['name'].strip().split(maxsplit=1)
            user.first_name = parts[0] if parts else ''
            user.last_name = parts[1] if len(parts) > 1 else ''
        if 'email' in validated_data:
            user.email = validated_data['email']
        user.save()
        return user


class MemberNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = MemberNotification
        fields = '__all__'
        read_only_fields = ('id', 'member', 'created_at', 'updated_at')


class SaaSPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SaaSPlan
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class GymTenantSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source='plan.name', read_only=True, default='')
    monthly_price = serializers.DecimalField(source='plan.monthly_price', max_digits=10, decimal_places=2, read_only=True, default=0)

    class Meta:
        model = GymTenant
        fields = '__all__'
        read_only_fields = ('id', 'plan_name', 'monthly_price', 'created_at', 'updated_at')


class PlatformSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformSettings
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class EnquiryConvertSerializer(serializers.Serializer):
    plan = serializers.PrimaryKeyRelatedField(queryset=MembershipPlan.objects.all(), required=False, allow_null=True)
    coach = serializers.PrimaryKeyRelatedField(queryset=Trainer.objects.all(), required=False, allow_null=True)
    status = serializers.ChoiceField(choices=Member.Status.choices, default=Member.Status.TRIAL)
    expiry_date = serializers.DateField(required=False, allow_null=True)
    name = serializers.CharField(required=False, allow_blank=True)


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(min_length=10, trim_whitespace=False)
