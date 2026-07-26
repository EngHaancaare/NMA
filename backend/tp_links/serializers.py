from rest_framework import serializers
from .models import TpLinkDevice


class TpLinkDeviceSerializer(serializers.ModelSerializer):
    location_name = serializers.CharField(source='location.name', read_only=True, default='')
    location_code = serializers.CharField(source='location.code', read_only=True, default='')
    connected_device_name = serializers.CharField(source='connected_device.name', read_only=True, default='')
    connected_device_ip = serializers.CharField(source='connected_device.ip_address', read_only=True, default='')

    class Meta:
        model = TpLinkDevice
        fields = '__all__'

    def validate_name(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Name is required.")
        return value.strip()

    def validate_location(self, value):
        if not value:
            raise serializers.ValidationError("Location is required.")
        return value

    def validate_ssid(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("SSID is required.")
        return value.strip()
