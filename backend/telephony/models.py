from django.db import models


class PhoneSystem(models.Model):
    name = models.CharField(max_length=200)
    type = models.CharField(max_length=50, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    total_extensions = models.IntegerField(default=0)
    active_extensions = models.IntegerField(default=0)
    location = models.ForeignKey('locations.Location', null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class IPPhone(models.Model):
    STATUS_CHOICES = [
        ('registered', 'Registered'),
        ('unregistered', 'Unregistered'),
        ('offline', 'Offline'),
    ]

    device = models.OneToOneField('devices.Device', null=True, blank=True, on_delete=models.SET_NULL, related_name='ip_phone')
    phone_system = models.ForeignKey(PhoneSystem, null=True, blank=True, on_delete=models.SET_NULL, related_name='phones')
    extension = models.CharField(max_length=20)
    display_name = models.CharField(max_length=100, blank=True)
    mac_address = models.CharField(max_length=17, blank=True)
    firmware = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='unregistered')
    line_count = models.IntegerField(default=1)

    def __str__(self):
        return f"{self.extension} - {self.display_name}"
