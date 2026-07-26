from django.db import models


class Connection(models.Model):
    CONNECTION_TYPES = [
        ('ethernet', 'Ethernet'),
        ('fiber', 'Fiber'),
        ('wireless', 'Wireless'),
        ('serial', 'Serial'),
        ('vpn', 'VPN'),
        ('other', 'Other'),
    ]

    source_device = models.ForeignKey('devices.Device', on_delete=models.CASCADE, related_name='source_connections')
    target_device = models.ForeignKey('devices.Device', on_delete=models.CASCADE, related_name='target_connections')
    connection_type = models.CharField(max_length=20, choices=CONNECTION_TYPES, default='ethernet')
    port_interface = models.CharField(max_length=100, blank=True)
    label = models.CharField(max_length=200, blank=True)
    bandwidth = models.CharField(max_length=50, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.source_device.name} → {self.target_device.name}"
