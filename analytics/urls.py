from django.urls import path
from .views import (
    DashboardAnalytics, PredictiveView, TrendAnalysisView,
    NLPView, AnomalyDetectionView, RecommendationView
)

urlpatterns = [
    path('dashboard/', DashboardAnalytics.as_view(), name='analytics-dashboard'),
    path('predictions/', PredictiveView.as_view(), name='analytics-predictions'),
    path('trends/', TrendAnalysisView.as_view(), name='analytics-trends'),
    path('nlp/', NLPView.as_view(), name='analytics-nlp'),
    path('anomalies/', AnomalyDetectionView.as_view(), name='analytics-anomalies'),
    path('recommendations/', RecommendationView.as_view(), name='analytics-recommendations'),
]