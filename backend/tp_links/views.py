from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import TpLinkDevice
from .serializers import TpLinkDeviceSerializer


class TpLinkDeviceViewSet(viewsets.ModelViewSet):
    queryset = TpLinkDevice.objects.select_related('location', 'connected_device').all()
    serializer_class = TpLinkDeviceSerializer
    search_fields = ['name', 'ssid', 'ip_address']
    filterset_fields = ['status', 'location']
    ordering_fields = ['name', 'status', 'created_at']

    @action(detail=False, methods=['get'])
    def stats(self, request):
        total = TpLinkDevice.objects.count()
        online = TpLinkDevice.objects.filter(status='online').count()
        offline = TpLinkDevice.objects.filter(status='offline').count()
        warning = TpLinkDevice.objects.filter(status='warning').count()
        return Response({'total': total, 'online': online, 'offline': offline, 'warning': warning})
