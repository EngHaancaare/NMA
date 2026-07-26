from django.db import models


class Device(models.Model):
    DEVICE_TYPES = [
        ('router', 'Router'),
        ('switch', 'Switch'),
        ('firewall', 'Firewall'),
        ('access_point', 'Access Point'),
        ('server', 'Server'),
        ('ip_phone', 'IP Phone'),
        ('printer', 'Printer'),
        ('computer', 'Computer'),
        ('other', 'Other'),
    ]
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('maintenance', 'Maintenance'),
        ('decommissioned', 'Decommissioned'),
    ]

    name = models.CharField(max_length=200)
    hostname = models.CharField(max_length=200, blank=True)
    ip_address = models.GenericIPAddressField()
    mac_address = models.CharField(max_length=17, blank=True)
    device_type = models.CharField(max_length=20, choices=DEVICE_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    manufacturer = models.CharField(max_length=100, blank=True)
    model = models.CharField(max_length=100, blank=True)
    serial_number = models.CharField(max_length=200, blank=True)
    firmware_version = models.CharField(max_length=100, blank=True)
    location = models.ForeignKey('locations.Location', on_delete=models.PROTECT, related_name='devices')
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.ip_address})"


class Interface(models.Model):
    INTERFACE_TYPES = [
        ('ethernet', 'Ethernet'),
        ('fiber', 'Fiber'),
        ('wireless', 'Wireless'),
        ('serial', 'Serial'),
        ('vpn', 'VPN'),
    ]

    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='interfaces')
    name = models.CharField(max_length=100)
    interface_type = models.CharField(max_length=20, choices=INTERFACE_TYPES, default='ethernet')
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    subnet_mask = models.GenericIPAddressField(null=True, blank=True)
    mac_address = models.CharField(max_length=17, blank=True)
    speed = models.CharField(max_length=50, blank=True)
    is_up = models.BooleanField(default=True)
    description = models.CharField(max_length=200, blank=True)

    class Meta:
        unique_together = ['device', 'name']

    def __str__(self):
        return f"{self.device.name} - {self.name}"
