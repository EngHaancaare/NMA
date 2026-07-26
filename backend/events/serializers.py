from rest_framework import serializers
from .models import Event


class EventSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.name', read_only=True, default='')

    class Meta:
        model = Event
        fields = '__all__'
