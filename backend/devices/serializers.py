from rest_framework import serializers
from .models import Device, Interface


class InterfaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interface
        fields = '__all__'


class DeviceSerializer(serializers.ModelSerializer):
    interfaces = InterfaceSerializer(many=True, read_only=True)
    location_name = serializers.CharField(source='location.name', read_only=True, default='')
    location_code = serializers.CharField(source='location.code', read_only=True, default='')

    class Meta:
        model = Device
        fields = '__all__'

    def validate_ip_address(self, value):
        if not value:
            raise serializers.ValidationError("IP address is required.")
        return value

    def validate_name(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Device name is required.")
        return value.strip()

    def validate_device_type(self, value):
        if not value:
            raise serializers.ValidationError("Device type is required.")
        valid_types = [choice[0] for choice in Device.DEVICE_TYPES]
        if value not in valid_types:
            raise serializers.ValidationError(f"Invalid device type. Must be one of: {', '.join(valid_types)}")
        return value

    def validate_location(self, value):
        if not value:
            raise serializers.ValidationError("Location is required. Every device must be assigned to a location.")
        return value


class DeviceListSerializer(serializers.ModelSerializer):
    location_name = serializers.CharField(source='location.name', read_only=True, default='')
    location_code = serializers.CharField(source='location.code', read_only=True, default='')

    class Meta:
        model = Device
        fields = ['id', 'name', 'hostname', 'ip_address', 'device_type', 'status', 'manufacturer', 'model', 'location', 'location_name', 'location_code', 'created_at']
