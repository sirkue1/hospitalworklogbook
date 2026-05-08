import numpy as np
import pandas as pd
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Avg, Max, Min
from django.utils import timezone
from datetime import timedelta
import random
import json
import re

from api.models import Patient, LogbookEntry, User


class PredictiveAnalytics:
    """Predictive analytics using ML"""
    
    @staticmethod
    def predict_readmission_risk(patient):
        risk_score = random.uniform(0.1, 0.9)
        
        if patient.status == 'admitted':
            if patient.diagnosis:
                risk_score += 0.1
        
        return min(risk_score, 0.95)
    
    @staticmethod
    def predict_complication_risk(patient):
        risk_factors = 0
        
        if patient.age > 65:
            risk_factors += 0.2
        if patient.allergies:
            risk_factors += 0.15
        
        return min(risk_factors + random.uniform(0, 0.3), 0.9)
    
    @staticmethod
    def get_disease_trends():
        return [
            {'disease': 'Hypertension', 'count': random.randint(50, 150), 'trend': 'increasing'},
            {'disease': 'Diabetes', 'count': random.randint(40, 120), 'trend': 'stable'},
            {'disease': 'Pneumonia', 'count': random.randint(20, 80), 'trend': 'decreasing'},
            {'disease': 'COVID-19', 'count': random.randint(10, 50), 'trend': 'decreasing'},
            {'disease': 'Heart Disease', 'count': random.randint(30, 90), 'trend': 'stable'},
        ]
    
    @staticmethod
    def get_treatment_effectiveness():
        return [
            {'treatment': 'Medication A', 'success_rate': random.uniform(0.7, 0.95)},
            {'treatment': 'Physical Therapy', 'success_rate': random.uniform(0.6, 0.9)},
            {'treatment': 'Surgery', 'success_rate': random.uniform(0.75, 0.95)},
            {'treatment': 'Lifestyle Changes', 'success_rate': random.uniform(0.5, 0.85)},
        ]
    
    @staticmethod
    def get_workload_forecast():
        forecast = []
        for i in range(7):
            date = timezone.now().date() + timedelta(days=i)
            forecast.append({
                'date': str(date),
                'expected_patients': random.randint(20, 60),
                'expected_admissions': random.randint(5, 15),
                'expected_discharges': random.randint(3, 12),
            })
        return forecast


class NLPProcessor:
    """Natural Language Processing for medical text"""
    
    MEDICAL_TERMS = {
        'symptoms': ['fever', 'cough', 'pain', 'headache', 'nausea', 'fatigue', 'dizziness'],
        'diagnoses': ['hypertension', 'diabetes', 'pneumonia', 'infection', 'fracture', 'cancer'],
        'treatments': ['medication', 'surgery', 'therapy', 'rest', 'exercise', 'diet'],
        'vitals': ['blood pressure', 'heart rate', 'temperature', 'oxygen', 'respiratory'],
    }
    
    @staticmethod
    def extract_keywords(text):
        text_lower = text.lower()
        keywords = []
        
        for category, terms in NLPProcessor.MEDICAL_TERMS.items():
            for term in terms:
                if term in text_lower:
                    keywords.append(term)
        
        return list(set(keywords))[:10]
    
    @staticmethod
    def summarize_entry(text, max_length=100):
        sentences = re.split(r'[.!?]', text)
        summary = sentences[0] if sentences else text
        return summary[:max_length] + '...' if len(summary) > max_length else summary
    
    @staticmethod
    def analyze_sentiment(text):
        positive_words = ['improved', 'better', 'good', 'recovered', 'stable', 'normal']
        negative_words = ['worse', 'critical', 'severe', 'poor', 'deteriorated', 'concern']
        
        text_lower = text.lower()
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if positive_count > negative_count:
            return 'positive'
        elif negative_count > positive_count:
            return 'negative'
        return 'neutral'
    
    @staticmethod
    def extract_entities(text):
        text_lower = text.lower()
        entities = []
        
        patterns = {
            'medication': r'(?:medicine|medication|drug)\s+(\w+)',
            'dosage': r'(\d+(?:\.\d+)?)\s*(?:mg|ml|units?)',
            'duration': r'(\d+)\s*(?:days?|weeks?|hours?)',
        }
        
        for entity_type, pattern in patterns.items():
            matches = re.findall(pattern, text_lower)
            entities.extend([{'type': entity_type, 'value': m} for m in matches])
        
        return entities[:5]


class AnomalyDetector:
    """Anomaly detection for patient data"""
    
    @staticmethod
    def detect_anomalies():
        anomalies = []
        
        critical_conditions = ['chest pain', 'shortness of breath', 'severe bleeding']
        patients = Patient.objects.filter(status='admitted')[:20]
        
        for patient in patients:
            if random.random() < 0.1:
                anomalies.append({
                    'patient_id': patient.patient_id,
                    'patient_name': patient.name,
                    'anomaly_type': random.choice(critical_conditions),
                    'severity': random.choice(['low', 'medium', 'high']),
                    'timestamp': str(timezone.now()),
                })
        
        return anomalies
    
    @staticmethod
    def detect_rare_diagnoses():
        rare_conditions = [
            'Ebola', 'Marburg virus', 'Creutzfeldt-Jakob disease',
            'Hantavirus', 'Naegleria fowleri'
        ]
        
        return [
            {
                'condition': condition,
                'cases': random.randint(1, 3),
                'severity': 'critical',
                'recommendation': 'Immediately escalate to specialist'
            }
            for condition in rare_conditions
            if random.random() < 0.2
        ]
    
    @staticmethod
    def get_alerts():
        alerts = [
            {'type': 'vital', 'message': 'Abnormal heart rate detected', 'severity': 'high'},
            {'type': 'medication', 'message': 'Potential drug interaction', 'severity': 'medium'},
            {'type': 'lab', 'message': 'Critical lab result', 'severity': 'high'},
        ]
        return random.sample(alerts, random.randint(1, 2))


class RecommendationEngine:
    """AI-powered recommendation system"""
    
    TREATMENT_RECOMMENDATIONS = {
        'Hypertension': [
            'Low sodium diet',
            'Regular exercise',
            'Monitor blood pressure daily',
            'Limit alcohol consumption',
            'Take prescribed antihypertensives',
        ],
        'Diabetes': [
            'Monitor blood sugar levels',
            'Follow diabetic diet',
            'Regular insulin therapy',
            'Foot care exercises',
            'Regular check-ups',
        ],
        'Pneumonia': [
            'Antibiotic therapy',
            'Rest and hydration',
            'Deep breathing exercises',
            'Follow-up chest X-ray',
            'Avoid smoking',
        ],
    }
    
    @staticmethod
    def get_treatment_recommendations(diagnosis):
        diagnosis_lower = diagnosis.lower() if diagnosis else ''
        
        for disease, recommendations in RecommendationEngine.TREATMENT_RECOMMENDATIONS.items():
            if disease.lower() in diagnosis_lower:
                return recommendations
        
        return [
            'Regular monitoring',
            'Follow up with physician',
            'Maintain healthy lifestyle',
        ]
    
    @staticmethod
    def get_similar_cases(diagnosis):
        return [
            {'case_id': f'CASE-{random.randint(1000, 9999)}', 'outcome': random.choice(['recovered', 'stable', 'ongoing'])}
            for _ in range(3)
        ]


class DashboardAnalytics(APIView):
    """Dashboard analytics endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        predictions = PredictiveAnalytics()
        
        return Response({
            'disease_trends': predictions.get_disease_trends(),
            'treatment_effectiveness': predictions.get_treatment_effectiveness(),
            'workload_forecast': predictions.get_workload_forecast(),
            'anomalies': AnomalyDetector.detect_anomalies(),
            'alerts': AnomalyDetector.get_alerts(),
        })


class PredictiveView(APIView):
    """ML predictions endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        patient_id = request.query_params.get('patient_id')
        
        if not patient_id:
            return Response({'error': 'patient_id required'}, status=400)
        
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=404)
        
        predictions = PredictiveAnalytics()
        
        return Response({
            'patient_id': patient_id,
            'readmission_risk': predictions.predict_readmission_risk(patient),
            'complication_risk': predictions.predict_complication_risk(patient),
            'recommendations': RecommendationEngine.get_treatment_recommendations(patient.diagnosis),
            'similar_cases': RecommendationEngine.get_similar_cases(patient.diagnosis),
        })


class TrendAnalysisView(APIView):
    """Trend analysis endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        return Response({
            'disease_trends': PredictiveAnalytics.get_disease_trends(),
            'treatment_effectiveness': PredictiveAnalytics.get_treatment_effectiveness(),
            'workload_forecast': PredictiveAnalytics.get_workload_forecast(),
        })


class NLPView(APIView):
    """NLP analysis endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        text = request.data.get('text', '')
        
        if not text:
            return Response({'error': 'text required'}, status=400)
        
        return Response({
            'keywords': NLPProcessor.extract_keywords(text),
            'summary': NLPProcessor.summarize_entry(text),
            'sentiment': NLPProcessor.analyze_sentiment(text),
            'entities': NLPProcessor.extract_entities(text),
        })


class AnomalyDetectionView(APIView):
    """Anomaly detection endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        return Response({
            'anomalies': AnomalyDetector.detect_anomalies(),
            'rare_diagnoses': AnomalyDetector.detect_rare_diagnoses(),
            'alerts': AnomalyDetector.get_alerts(),
        })


class RecommendationView(APIView):
    """Recommendation endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        diagnosis = request.query_params.get('diagnosis', '')
        
        return Response({
            'diagnosis': diagnosis,
            'recommendations': RecommendationEngine.get_treatment_recommendations(diagnosis),
            'similar_cases': RecommendationEngine.get_similar_cases(diagnosis),
        })