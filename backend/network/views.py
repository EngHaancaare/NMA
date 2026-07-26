from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Connection
from .serializers import ConnectionSerializer


class ConnectionViewSet(viewsets.ModelViewSet):
    queryset = Connection.objects.select_related('source_device', 'target_device').all()
    serializer_class = ConnectionSerializer

    @action(detail=False, methods=['get'], url_path='check')
    def check(self, request):
        source = request.query_params.get('source_device')
        target = request.query_params.get('target_device')
        if not source or not target:
            return Response({'error': 'source_device and target_device are required'}, status=status.HTTP_400_BAD_REQUEST)
        exists = Connection.objects.filter(
            source_device_id=source, target_device_id=target
        ).exists() or Connection.objects.filter(
            source_device_id=target, target_device_id=source
        ).exists()
        return Response({'exists': exists})
