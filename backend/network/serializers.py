from rest_framework import serializers
from .models import Connection


class ConnectionSerializer(serializers.ModelSerializer):
    source_device_name = serializers.CharField(source='source_device.name', read_only=True)
    source_device_type = serializers.CharField(source='source_device.device_type', read_only=True)
    target_device_name = serializers.CharField(source='target_device.name', read_only=True)
    target_device_type = serializers.CharField(source='target_device.device_type', read_only=True)

    class Meta:
        model = Connection
        fields = '__all__'

    def validate(self, data):
        if data['source_device'] == data['target_device']:
            raise serializers.ValidationError("Cannot connect a device to itself.")
        qs = Connection.objects.filter(source_device=data['source_device'], target_device=data['target_device'])
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Connection between these devices already exists.")
        return data
