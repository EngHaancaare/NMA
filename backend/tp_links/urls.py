from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TpLinkDeviceViewSet

router = DefaultRouter()
router.register(r'tplinks', TpLinkDeviceViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
