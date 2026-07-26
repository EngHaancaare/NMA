from django.db import models


class WirelessController(models.Model):
    name = models.CharField(max_length=200)
    ip_address = models.GenericIPAddressField()
    model = models.CharField(max_length=100, blank=True)
    firmware = models.CharField(max_length=100, blank=True)
    location = models.ForeignKey('locations.Location', null=True, blank=True, on_delete=models.SET_NULL)
    is_online = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class AccessPoint(models.Model):
    controller = models.ForeignKey(WirelessController, null=True, blank=True, on_delete=models.SET_NULL, related_name='access_points')
    device = models.OneToOneField('devices.Device', null=True, blank=True, on_delete=models.SET_NULL, related_name='wireless_ap')
    name = models.CharField(max_length=200)
    mac_address = models.CharField(max_length=17, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    ssid = models.CharField(max_length=100, blank=True)
    channel = models.IntegerField(null=True, blank=True)
    frequency = models.CharField(max_length=20, blank=True)
    clients_connected = models.IntegerField(default=0)
    is_online = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class SSID(models.Model):
    AUTH_TYPES = [
        ('open', 'Open'),
        ('wpa2_psk', 'WPA2-PSK'),
        ('wpa3_psk', 'WPA3-PSK'),
        ('enterprise', 'Enterprise (802.1X)'),
    ]

    name = models.CharField(max_length=100, unique=True)
    vlan_id = models.IntegerField(null=True, blank=True)
    auth_type = models.CharField(max_length=20, choices=AUTH_TYPES, default='wpa2_psk')
    is_active = models.BooleanField(default=True)
    broadcast = models.BooleanField(default=True)

    def __str__(self):
        return self.name
