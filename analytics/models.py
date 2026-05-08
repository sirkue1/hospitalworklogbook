from django.db import models


class AIDiagnostic(models.Model):
    """AI Diagnostic predictions and recommendations"""
    
    PATIENT_STATUS = [
        ('stable', 'Stable'),
        ('at_risk', 'At Risk'),
        ('critical', 'Critical'),
    ]
    
    patient = models.ForeignKey('api.Patient', on_delete=models.CASCADE, related_name='ai_diagnostics')
    prediction_type = models.CharField(max_length=50)
    risk_score = models.FloatField(default=0.0)
    status = models.CharField(max_length=20, choices=PATIENT_STATUS, default='stable')
    prediction = models.TextField()
    recommendations = models.TextField()
    confidence = models.FloatField(default=0.0)
    model_version = models.CharField(max_length=20, default='1.0')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"AI Diagnostic for {self.patient.name} - {self.prediction_type}"


class NLPAnalysis(models.Model):
    """NLP analysis results for logbook entries"""
    
    entry = models.ForeignKey('api.LogbookEntry', on_delete=models.CASCADE, related_name='nlp_analysis')
    keywords = models.TextField()
    sentiment = models.CharField(max_length=20, default='neutral')
    summary = models.TextField()
    entities = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"NLP Analysis for {self.entry.entry_id}"