from rest_framework import serializers
from .models import VPNServer, VPNSite, IPsecVPN


class VPNServerSerializer(serializers.ModelSerializer):
    sites_count = serializers.SerializerMethodField()

    class Meta:
        model = VPNServer
        fields = '__all__'

    def get_sites_count(self, obj):
        return obj.sites.count()


class VPNSiteSerializer(serializers.ModelSerializer):
    vpn_server_name = serializers.CharField(source='vpn_server.name', read_only=True, default='')

    class Meta:
        model = VPNSite
        fields = '__all__'


class IPsecVPNSerializer(serializers.ModelSerializer):
    pre_shared_key = serializers.CharField(write_only=True, required=True)
    pre_shared_key_set = serializers.SerializerMethodField()
    password_set = serializers.SerializerMethodField()

    class Meta:
        model = IPsecVPN
        fields = [
            'id', 'connection_name', 'description', 'remote_gateway',
            'local_subnet', 'pre_shared_key', 'pre_shared_key_set',
            'username', 'password', 'password_set',
            'status', 'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_pre_shared_key_set(self, obj):
        return bool(obj._pre_shared_key_encrypted)

    def get_password_set(self, obj):
        return bool(obj._password_encrypted)

    def create(self, validated_data):
        psk = validated_data.pop('pre_shared_key', '')
        password = validated_data.pop('password', '')
        instance = IPsecVPN(**validated_data)
        instance.pre_shared_key = psk
        instance.password = password
        instance.save()
        return instance

    def update(self, instance, validated_data):
        psk = validated_data.pop('pre_shared_key', None)
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if psk is not None:
            instance.pre_shared_key = psk
        if password is not None:
            instance.password = password
        instance.save()
        return instance


class IPsecVPNListSerializer(serializers.ModelSerializer):
    pre_shared_key_set = serializers.SerializerMethodField()
    password_set = serializers.SerializerMethodField()

    class Meta:
        model = IPsecVPN
        fields = [
            'id', 'connection_name', 'description', 'remote_gateway',
            'local_subnet', 'username', 'pre_shared_key_set', 'password_set',
            'status', 'is_active', 'created_at', 'updated_at',
        ]

    def get_pre_shared_key_set(self, obj):
        return bool(obj._pre_shared_key_encrypted)

    def get_password_set(self, obj):
        return bool(obj._password_encrypted)
