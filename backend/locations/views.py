from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Location
from .serializers import LocationSerializer


class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    search_fields = ['name', 'code', 'city']
    ordering_fields = ['name', 'code', 'created_at']

    @action(detail=False, methods=['get'])
    def tree(self, request):
        roots = Location.objects.filter(parent__isnull=True)
        data = self.get_serializer(roots, many=True).data
        return Response(data)
