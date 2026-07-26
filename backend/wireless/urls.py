from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WirelessControllerViewSet, AccessPointViewSet, SSIDViewSet

router = DefaultRouter()
router.register(r'controllers', WirelessControllerViewSet)
router.register(r'access-points', AccessPointViewSet)
router.register(r'ssids', SSIDViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
