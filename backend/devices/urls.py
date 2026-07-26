from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DeviceViewSet, InterfaceViewSet

router = DefaultRouter()
router.register(r'devices', DeviceViewSet)
router.register(r'interfaces', InterfaceViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
