from rest_framework import serializers
from .models import Location


class LocationSerializer(serializers.ModelSerializer):
    devices_count = serializers.SerializerMethodField()

    class Meta:
        model = Location
        fields = '__all__'

    def get_devices_count(self, obj):
        return obj.devices.count()
