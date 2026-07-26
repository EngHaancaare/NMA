from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import VPNServer, VPNSite, IPsecVPN
from .serializers import VPNServerSerializer, VPNSiteSerializer, IPsecVPNSerializer, IPsecVPNListSerializer


class VPNServerViewSet(viewsets.ModelViewSet):
    queryset = VPNServer.objects.all()
    serializer_class = VPNServerSerializer
    search_fields = ['name', 'ip_address']


class VPNSiteViewSet(viewsets.ModelViewSet):
    queryset = VPNSite.objects.select_related('vpn_server', 'location').all()
    serializer_class = VPNSiteSerializer
    filterset_fields = ['status', 'vpn_server']


class IPsecVPNViewSet(viewsets.ModelViewSet):
    queryset = IPsecVPN.objects.all()
    search_fields = ['connection_name', 'remote_gateway', 'username']
    filterset_fields = ['status', 'is_active']

    def get_serializer_class(self):
        if self.action == 'list':
            return IPsecVPNListSerializer
        return IPsecVPNSerializer

    @action(detail=False, methods=['get'])
    def stats(self, request):
        total = IPsecVPN.objects.count()
        active = IPsecVPN.objects.filter(status='active').count()
        inactive = IPsecVPN.objects.filter(status='inactive').count()
        degraded = IPsecVPN.objects.filter(status='degraded').count()
        return Response({
            'total': total,
            'active': active,
            'inactive': inactive,
            'degraded': degraded,
        })
