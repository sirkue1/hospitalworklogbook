"""
URL configuration for Hospital Logbook Management System
"""
import os
from django.contrib import admin
from django.urls import path, include, re_path
from django.http import HttpResponseRedirect
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, 'frontend')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
    path('analytics/', include('analytics.urls')),
    path('', lambda request: HttpResponseRedirect('/frontend/index.html')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

def serve_frontend(request, path=''):
    file_path = os.path.join(FRONTEND_DIR, path)
    if os.path.isfile(file_path):
        return serve(request, path, document_root=FRONTEND_DIR)
    return serve(request, 'index.html', document_root=FRONTEND_DIR)

urlpatterns += [
    re_path(r'^frontend/(?P<path>.*)$', serve_frontend),
]