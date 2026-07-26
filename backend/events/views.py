from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Event
from .serializers import EventSerializer


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.select_related('device').all()
    serializer_class = EventSerializer
    search_fields = ['title', 'message']
    ordering_fields = ['created_at', 'severity', 'status']
    filterset_fields = ['severity', 'status', 'device']

    @action(detail=False, methods=['get'])
    def summary(self, request):
        return Response({
            'open': Event.objects.filter(status='open').count(),
            'acknowledged': Event.objects.filter(status='acknowledged').count(),
            'resolved': Event.objects.filter(status='resolved').count(),
            'critical': Event.objects.filter(severity='critical', status='open').count(),
        })
