from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PhoneSystemViewSet, IPPhoneViewSet

router = DefaultRouter()
router.register(r'systems', PhoneSystemViewSet)
router.register(r'phones', IPPhoneViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
