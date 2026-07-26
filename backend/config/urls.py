from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('devices.urls')),
    path('api/', include('locations.urls')),
    path('api/', include('events.urls')),
    path('api/', include('users.urls')),
    path('api/', include('backups.urls')),
    path('api/', include('wireless.urls')),
    path('api/', include('vpn.urls')),
    path('api/', include('telephony.urls')),
    path('api/', include('tp_links.urls')),
    path('api/', include('network.urls')),
]
