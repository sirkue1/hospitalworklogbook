"""
WSGI config for Hospital Logbook Management System
"""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hospital_logbook.settings')
application = get_wsgi_application()