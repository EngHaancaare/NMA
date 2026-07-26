from rest_framework import serializers
from .models import WirelessController, AccessPoint, SSID


class WirelessControllerSerializer(serializers.ModelSerializer):
    access_points_count = serializers.SerializerMethodField()

    class Meta:
        model = WirelessController
        fields = '__all__'

    def get_access_points_count(self, obj):
        return obj.access_points.count()


class AccessPointSerializer(serializers.ModelSerializer):
    controller_name = serializers.CharField(source='controller.name', read_only=True, default='')

    class Meta:
        model = AccessPoint
        fields = '__all__'


class SSIDSerializer(serializers.ModelSerializer):
    class Meta:
        model = SSID
        fields = '__all__'
