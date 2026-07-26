from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VPNServerViewSet, VPNSiteViewSet, IPsecVPNViewSet

router = DefaultRouter()
router.register(r'servers', VPNServerViewSet)
router.register(r'sites', VPNSiteViewSet)
router.register(r'ipsec', IPsecVPNViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
