from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, Patient, LogbookEntry, ActivityLog


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 
                  'department', 'specialization', 'phone', 'is_active', 'date_joined']
        read_only_fields = ['id', 'date_joined']


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating users"""
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 
                  'last_name', 'role', 'department', 'specialization', 'phone']
    
    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("Passwords do not match")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(**validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for login"""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        user = authenticate(username=data['username'], password=data['password'])
        if not user:
            raise serializers.ValidationError("Invalid credentials")
        if not user.is_active:
            raise serializers.ValidationError("User account is disabled")
        data['user'] = user
        return data


class PatientSerializer(serializers.ModelSerializer):
    """Serializer for Patient model"""
    created_by_name = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = Patient
        fields = ['id', 'patient_id', 'name', 'age', 'gender', 'diagnosis', 
                  'treatment_history', 'admitted_date', 'discharged_date', 'status',
                  'phone', 'address', 'emergency_contact', 'blood_type', 'allergies',
                  'created_by', 'created_by_name', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class PatientCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating patients"""
    
    class Meta:
        model = Patient
        fields = ['patient_id', 'name', 'age', 'gender', 'diagnosis', 
                  'treatment_history', 'phone', 'address', 'emergency_contact',
                  'blood_type', 'allergies']


class LogbookEntrySerializer(serializers.ModelSerializer):
    """Serializer for LogbookEntry model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    
    class Meta:
        model = LogbookEntry
        fields = ['id', 'entry_id', 'user', 'user_name', 'patient', 'patient_name',
                  'entry_type', 'title', 'description', 'notes', 'priority',
                  'attachments', 'department', 'shift', 'created_at', 'updated_at']
        read_only_fields = ['id', 'entry_id', 'created_at', 'updated_at']


class LogbookEntryCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating logbook entries"""
    
    class Meta:
        model = LogbookEntry
        fields = ['patient', 'entry_type', 'title', 'description', 
                  'notes', 'priority', 'department', 'shift']


class ActivityLogSerializer(serializers.ModelSerializer):
    """Serializer for ActivityLog model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_name', 'action', 'entity_type', 
                  'entity_id', 'description', 'ip_address', 'timestamp']
        read_only_fields = ['id', 'timestamp']