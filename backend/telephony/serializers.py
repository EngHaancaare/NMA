from rest_framework import serializers
from .models import PhoneSystem, IPPhone


class PhoneSystemSerializer(serializers.ModelSerializer):
    phones_count = serializers.SerializerMethodField()

    class Meta:
        model = PhoneSystem
        fields = '__all__'

    def get_phones_count(self, obj):
        return obj.phones.count()


class IPPhoneSerializer(serializers.ModelSerializer):
    phone_system_name = serializers.CharField(source='phone_system.name', read_only=True, default='')

    class Meta:
        model = IPPhone
        fields = '__all__'
