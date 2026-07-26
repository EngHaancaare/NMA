from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Device, Interface
from .serializers import DeviceSerializer, DeviceListSerializer, InterfaceSerializer


class DeviceViewSet(viewsets.ModelViewSet):
    queryset = Device.objects.select_related('location').prefetch_related('interfaces').all()
    serializer_class = DeviceSerializer
    search_fields = ['name', 'hostname', 'ip_address', 'serial_number']
    ordering_fields = ['name', 'ip_address', 'device_type', 'status', 'created_at']
    filterset_fields = ['device_type', 'status', 'location']

    def get_serializer_class(self):
        if self.action == 'list':
            return DeviceListSerializer
        return DeviceSerializer

    @action(detail=False, methods=['get'])
    def by_type(self, request):
        types = {}
        for dtype, label in Device.DEVICE_TYPES:
            types[dtype] = Device.objects.filter(device_type=dtype).count()
        return Response(types)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        total = Device.objects.count()
        active = Device.objects.filter(status='active').count()
        return Response({'total': total, 'active': active, 'inactive': total - active})


class InterfaceViewSet(viewsets.ModelViewSet):
    queryset = Interface.objects.select_related('device').all()
    serializer_class = InterfaceSerializer
    filterset_fields = ['device', 'interface_type', 'is_up']
