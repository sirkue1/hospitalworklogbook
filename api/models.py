from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class User(AbstractUser):
    """Extended User model with role-based access"""
    
    ROLE_CHOICES = [
        ('admin', 'Administrator'),
        ('doctor', 'Doctor'),
        ('nurse', 'Nurse'),
        ('intern', 'Intern'),
    ]
    
    DEPARTMENT_CHOICES = [
        ('emergency', 'Emergency'),
        ('cardiology', 'Cardiology'),
        ('neurology', 'Neurology'),
        ('pediatrics', 'Pediatrics'),
        ('orthopedics', 'Orthopedics'),
        ('surgery', 'Surgery'),
        ('general', 'General Medicine'),
        ('icu', 'ICU'),
    ]
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='intern')
    department = models.CharField(max_length=50, choices=DEPARTMENT_CHOICES, blank=True)
    specialization = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    @property
    def can_manage_users(self):
        return self.role == 'admin'
    
    @property
    def can_edit_patients(self):
        return self.role in ['admin', 'doctor', 'nurse']
    
    @property
    def can_create_entries(self):
        return self.role in ['admin', 'doctor', 'nurse', 'intern']


class Patient(models.Model):
    """Patient model for storing patient information"""
    
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('admitted', 'Admitted'),
        ('discharged', 'Discharged'),
        ('deceased', 'Deceased'),
    ]
    
    patient_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=200)
    age = models.PositiveIntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    diagnosis = models.TextField(blank=True)
    treatment_history = models.TextField(blank=True)
    admitted_date = models.DateTimeField(default=timezone.now)
    discharged_date = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='admitted')
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    emergency_contact = models.CharField(max_length=200, blank=True)
    blood_type = models.CharField(max_length=10, blank=True)
    allergies = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='patients')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.patient_id} - {self.name}"
    
    @property
    def is_active(self):
        return self.status == 'admitted'


class LogbookEntry(models.Model):
    """Logbook entry model for recording medical activities"""
    
    ENTRY_TYPE_CHOICES = [
        ('patient_care', 'Patient Care'),
        ('procedure', 'Procedure'),
        ('observation', 'Observation'),
        ('medication', 'Medication'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    entry_id = models.CharField(max_length=20, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='logbook_entries')
    patient = models.ForeignKey(Patient, on_delete=models.SET_NULL, null=True, blank=True, related_name='logbook_entries')
    entry_type = models.CharField(max_length=20, choices=ENTRY_TYPE_CHOICES)
    title = models.CharField(max_length=200)
    description = models.TextField()
    notes = models.TextField(blank=True)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    attachments = models.FileField(upload_to='attachments/%Y/%m/%d/', blank=True, null=True)
    department = models.CharField(max_length=50, blank=True)
    shift = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Logbook Entry'
        verbose_name_plural = 'Logbook Entries'
    
    def __str__(self):
        return f"{self.entry_id} - {self.title}"
    
    @property
    def is_recent(self):
        return (timezone.now() - self.created_at).days <= 1


class ActivityLog(models.Model):
    """Activity log for tracking user actions"""
    
    ACTION_CHOICES = [
        ('create', 'Create'),
        ('update', 'Update'),
        ('delete', 'Delete'),
        ('view', 'View'),
        ('login', 'Login'),
        ('logout', 'Logout'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='activities')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    entity_type = models.CharField(max_length=50)
    entity_id = models.PositiveIntegerField(null=True, blank=True)
    description = models.TextField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(default=timezone.now)
    
    class Meta:
        ordering = ['-timestamp']
        verbose_name = 'Activity Log'
        verbose_name_plural = 'Activity Logs'
    
    def __str__(self):
        return f"{self.user} - {self.action} - {self.entity_type} at {self.timestamp}"