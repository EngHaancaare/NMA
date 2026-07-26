from django.db import models


class Backup(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    device = models.ForeignKey('devices.Device', on_delete=models.CASCADE, related_name='backups')
    filename = models.CharField(max_length=200)
    file_size = models.BigIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    backup_type = models.CharField(max_length=50, default='config')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.device.name} - {self.filename}"
