from rest_framework import viewsets
from .models import WirelessController, AccessPoint, SSID
from .serializers import WirelessControllerSerializer, AccessPointSerializer, SSIDSerializer


class WirelessControllerViewSet(viewsets.ModelViewSet):
    queryset = WirelessController.objects.all()
    serializer_class = WirelessControllerSerializer
    search_fields = ['name', 'ip_address']


class AccessPointViewSet(viewsets.ModelViewSet):
    queryset = AccessPoint.objects.select_related('controller').all()
    serializer_class = AccessPointSerializer
    filterset_fields = ['controller', 'is_online']


class SSIDViewSet(viewsets.ModelViewSet):
    queryset = SSID.objects.all()
    serializer_class = SSIDSerializer
    search_fields = ['name']
