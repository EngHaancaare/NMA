from rest_framework import viewsets
from .models import PhoneSystem, IPPhone
from .serializers import PhoneSystemSerializer, IPPhoneSerializer


class PhoneSystemViewSet(viewsets.ModelViewSet):
    queryset = PhoneSystem.objects.all()
    serializer_class = PhoneSystemSerializer
    search_fields = ['name']


class IPPhoneViewSet(viewsets.ModelViewSet):
    queryset = IPPhone.objects.select_related('phone_system').all()
    serializer_class = IPPhoneSerializer
    filterset_fields = ['status', 'phone_system']
    search_fields = ['extension', 'display_name']
