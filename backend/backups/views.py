from rest_framework import viewsets
from .models import Backup
from .serializers import BackupSerializer


class BackupViewSet(viewsets.ModelViewSet):
    queryset = Backup.objects.select_related('device').all()
    serializer_class = BackupSerializer
    filterset_fields = ['device', 'status', 'backup_type']
    ordering_fields = ['created_at']
