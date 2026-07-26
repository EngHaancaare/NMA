from rest_framework import serializers
from .models import Backup


class BackupSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.name', read_only=True)

    class Meta:
        model = Backup
        fields = '__all__'
