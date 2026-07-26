from django.db import models


class TpLinkDevice(models.Model):
    STATUS_CHOICES = [
        ('online', 'Online'),
        ('offline', 'Offline'),
        ('warning', 'Warning'),
    ]

    name = models.CharField(max_length=200)
    location = models.ForeignKey('locations.Location', on_delete=models.PROTECT, related_name='tplinks')
    connected_device = models.ForeignKey('devices.Device', null=True, blank=True, on_delete=models.SET_NULL, related_name='tplinks')
    username = models.CharField(max_length=100, blank=True, default='admin')
    password = models.CharField(max_length=200, blank=True)
    ssid = models.CharField(max_length=100)
    wifi_password = models.CharField(max_length=200, blank=True)
    vlan = models.CharField(max_length=20, blank=True, default='1')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='online')
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    mac_address = models.CharField(max_length=17, blank=True)
    model = models.CharField(max_length=100, blank=True)
    firmware = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name
