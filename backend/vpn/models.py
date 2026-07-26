from django.db import models
from cryptography.fernet import Fernet
from django.conf import settings
import base64
import hashlib


def _get_fernet():
    key = hashlib.sha256(settings.SECRET_KEY.encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def encrypt_value(value):
    if not value:
        return value
    f = _get_fernet()
    return f.encrypt(value.encode()).decode()


def decrypt_value(value):
    if not value:
        return value
    try:
        f = _get_fernet()
        return f.decrypt(value.encode()).decode()
    except Exception:
        return value


class VPNServer(models.Model):
    PROTOCOL_CHOICES = [
        ('ipsec', 'IPSec'),
        ('openvpn', 'OpenVPN'),
        ('wireguard', 'WireGuard'),
        ('ssl_vpn', 'SSL VPN'),
    ]

    name = models.CharField(max_length=200)
    ip_address = models.GenericIPAddressField()
    protocol = models.CharField(max_length=20, choices=PROTOCOL_CHOICES, default='ipsec')
    port = models.IntegerField(default=443)
    device = models.OneToOneField('devices.Device', null=True, blank=True, on_delete=models.SET_NULL, related_name='vpn_server')
    is_active = models.BooleanField(default=True)
    max_connections = models.IntegerField(default=100)
    current_connections = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_protocol_display()})"


class VPNSite(models.Model):
    STATUS_CHOICES = [
        ('up', 'Up'),
        ('down', 'Down'),
        ('degraded', 'Degraded'),
    ]

    name = models.CharField(max_length=200)
    public_ip = models.GenericIPAddressField()
    private_subnet = models.CharField(max_length=50)
    location = models.ForeignKey('locations.Location', null=True, blank=True, on_delete=models.SET_NULL)
    vpn_server = models.ForeignKey(VPNServer, null=True, blank=True, on_delete=models.SET_NULL, related_name='sites')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='up')
    latency_ms = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.name


class IPsecVPN(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('degraded', 'Degraded'),
    ]

    connection_name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    remote_gateway = models.GenericIPAddressField()
    local_subnet = models.CharField(max_length=50, blank=True)
    _pre_shared_key_encrypted = models.TextField(db_column='pre_shared_key')
    username = models.CharField(max_length=100, blank=True)
    _password_encrypted = models.TextField(db_column='password', blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['connection_name']

    def __str__(self):
        return f"{self.connection_name} ({self.remote_gateway})"

    @property
    def pre_shared_key(self):
        return decrypt_value(self._pre_shared_key_encrypted)

    @pre_shared_key.setter
    def pre_shared_key(self, value):
        self._pre_shared_key_encrypted = encrypt_value(value) if value else ''

    @property
    def password(self):
        return decrypt_value(self._password_encrypted)

    @password.setter
    def password(self, value):
        self._password_encrypted = encrypt_value(value) if value else ''

    def save(self, *args, **kwargs):
        if self._pre_shared_key_encrypted and not self._pre_shared_key_encrypted.startswith('gAAAAA'):
            self._pre_shared_key_encrypted = encrypt_value(self._pre_shared_key_encrypted)
        if self._password_encrypted and not self._password_encrypted.startswith('gAAAAA'):
            self._password_encrypted = encrypt_value(self._password_encrypted)
        super().save(*args, **kwargs)
