from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, AuthViewSet, PatientViewSet, 
    LogbookEntryViewSet, ActivityLogViewSet,
    DashboardStats, ReportSummary
)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'patients', PatientViewSet)
router.register(r'logbook', LogbookEntryViewSet)
router.register(r'activities', ActivityLogViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', AuthViewSet.as_view({'post': 'login'}), name='login'),
    path('auth/logout/', AuthViewSet.as_view({'post': 'logout'}), name='logout'),
    path('dashboard/stats/', DashboardStats.as_view(), name='dashboard-stats'),
    path('reports/summary/', ReportSummary.as_view(), name='report-summary'),
]