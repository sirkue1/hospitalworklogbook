from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q, Count
from django.utils import timezone
from datetime import timedelta
import random
import string

from .models import User, Patient, LogbookEntry, ActivityLog
from .serializers import (
    UserSerializer, UserCreateSerializer, LoginSerializer,
    PatientSerializer, PatientCreateSerializer,
    LogbookEntrySerializer, LogbookEntryCreateSerializer,
    ActivityLogSerializer
)


def generate_id(prefix, model):
    """Generate unique ID"""
    while True:
        random_id = prefix + ''.join(random.choices(string.digits, k=6))
        if not model.objects.filter(entry_id=random_id).exists() if hasattr(model, 'entry_id') else not model.objects.filter(patient_id=random_id).exists():
            return random_id


class LogEntryPagination:
    """Simple pagination for log entries"""
    
    @staticmethod
    def get_paginated_response(request, queryset, serializer_class):
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 10))
        start = (page - 1) * page_size
        end = start + page_size
        
        total = queryset.count()
        items = queryset[start:end]
        
        return Response({
            'count': total,
            'page': page,
            'page_size': page_size,
            'total_pages': (total + page_size - 1) // page_size,
            'results': serializer_class(items, many=True).data
        })


class UserPermission(permissions.BasePermission):
    """Custom permissions for users"""
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'admin'


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User management"""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [UserPermission]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer
    
    def get_queryset(self):
        queryset = User.objects.all()
        role = self.request.query_params.get('role')
        department = self.request.query_params.get('department')
        search = self.request.query_params.get('search')
        
        if role:
            queryset = queryset.filter(role=role)
        if department:
            queryset = queryset.filter(department=department)
        if search:
            queryset = queryset.filter(
                Q(username__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search)
            )
        return queryset
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class AuthViewSet(viewsets.ViewSet):
    """Authentication endpoints"""
    permission_classes = [permissions.AllowAny]
    
    def login(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            
            ActivityLog.objects.create(
                user=user,
                action='login',
                entity_type='auth',
                description=f'User {user.username} logged in',
                ip_address=self.get_client_ip(request)
            )
            
            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def logout(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            ActivityLog.objects.create(
                user=request.user,
                action='logout',
                entity_type='auth',
                description=f'User {request.user.username} logged out',
                ip_address=self.get_client_ip(request)
            )
            
            return Response({'message': 'Logged out successfully'})
        except Exception:
            return Response({'message': 'Logged out successfully'})
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class PatientViewSet(viewsets.ModelViewSet):
    """ViewSet for Patient management"""
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return PatientCreateSerializer
        return PatientSerializer
    
    def get_queryset(self):
        queryset = Patient.objects.all()
        status_filter = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if search:
            queryset = queryset.filter(
                Q(patient_id__icontains=search) |
                Q(name__icontains=search) |
                Q(diagnosis__icontains=search)
            )
        return queryset
    
    def perform_create(self, serializer):
        patient = serializer.save(created_by=self.request.user)
        ActivityLog.objects.create(
            user=self.request.user,
            action='create',
            entity_type='patient',
            entity_id=patient.id,
            description=f'Created patient {patient.patient_id}'
        )
    
    def perform_update(self, serializer):
        patient = serializer.save()
        ActivityLog.objects.create(
            user=self.request.user,
            action='update',
            entity_type='patient',
            entity_id=patient.id,
            description=f'Updated patient {patient.patient_id}'
        )
    
    def perform_destroy(self, instance):
        ActivityLog.objects.create(
            user=self.request.user,
            action='delete',
            entity_type='patient',
            entity_id=instance.id,
            description=f'Deleted patient {instance.patient_id}'
        )
        instance.delete()


class LogbookEntryViewSet(viewsets.ModelViewSet):
    """ViewSet for Logbook Entry management"""
    queryset = LogbookEntry.objects.all()
    serializer_class = LogbookEntrySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return LogbookEntryCreateSerializer
        return LogbookEntrySerializer
    
    def get_queryset(self):
        queryset = LogbookEntry.objects.select_related('user', 'patient')
        entry_type = self.request.query_params.get('entry_type')
        department = self.request.query_params.get('department')
        priority = self.request.query_params.get('priority')
        search = self.request.query_params.get('search')
        user_id = self.request.query_params.get('user')
        patient_id = self.request.query_params.get('patient')
        
        if entry_type:
            queryset = queryset.filter(entry_type=entry_type)
        if department:
            queryset = queryset.filter(department=department)
        if priority:
            queryset = queryset.filter(priority=priority)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)
        
        return queryset
    
    def perform_create(self, serializer):
        entry_id = generate_id('LB', LogbookEntry)
        entry = serializer.save(user=self.request.user, entry_id=entry_id)
        ActivityLog.objects.create(
            user=self.request.user,
            action='create',
            entity_type='logbook_entry',
            entity_id=entry.id,
            description=f'Created logbook entry {entry.entry_id}'
        )
    
    def perform_update(self, serializer):
        entry = serializer.save()
        ActivityLog.objects.create(
            user=self.request.user,
            action='update',
            entity_type='logbook_entry',
            entity_id=entry.id,
            description=f'Updated logbook entry {entry.entry_id}'
        )
    
    def perform_destroy(self, instance):
        ActivityLog.objects.create(
            user=self.request.user,
            action='delete',
            entity_type='logbook_entry',
            entity_id=instance.id,
            description=f'Deleted logbook entry {instance.entry_id}'
        )
        instance.delete()


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Activity Log (read-only)"""
    queryset = ActivityLog.objects.select_related('user')
    serializer_class = ActivityLogSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = ActivityLog.objects.select_related('user')
        user_id = self.request.query_params.get('user')
        action = self.request.query_params.get('action')
        
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if action:
            queryset = queryset.filter(action=action)
        
        return queryset[:100]


class DashboardStats(APIView):
    """Dashboard statistics endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        today = timezone.now().date()
        
        total_patients = Patient.objects.count()
        active_patients = Patient.objects.filter(status='admitted').count()
        total_entries = LogbookEntry.objects.count()
        today_entries = LogbookEntry.objects.filter(created_at__date=today).count()
        
        entries_by_type = LogbookEntry.objects.values('entry_type').annotate(count=Count('id'))
        entries_by_department = LogbookEntry.objects.values('department').annotate(count=Count('id'))
        entries_by_priority = LogbookEntry.objects.values('priority').annotate(count=Count('id'))
        
        recent_entries = LogbookEntry.objects.select_related('user', 'patient')[:10]
        
        users_by_role = User.objects.values('role').annotate(count=Count('id'))
        
        return Response({
            'total_patients': total_patients,
            'active_patients': active_patients,
            'total_entries': total_entries,
            'today_entries': today_entries,
            'entries_by_type': list(entries_by_type),
            'entries_by_department': list(entries_by_department),
            'entries_by_priority': list(entries_by_priority),
            'users_by_role': list(users_by_role),
            'recent_entries': LogbookEntrySerializer(recent_entries, many=True).data
        })


class ReportSummary(APIView):
    """Report summary endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        period = request.query_params.get('period', 'daily')
        
        if period == 'daily':
            start_date = timezone.now().date()
        elif period == 'weekly':
            start_date = timezone.now().date() - timedelta(days=7)
        else:
            start_date = timezone.now().date() - timedelta(days=30)
        
        entries = LogbookEntry.objects.filter(created_at__date__gte=start_date)
        patients = Patient.objects.filter(created_at__date__gte=start_date)
        
        return Response({
            'period': period,
            'start_date': str(start_date),
            'total_entries': entries.count(),
            'entries_by_type': entries.values('entry_type').annotate(count=Count('id')),
            'total_patients': patients.count(),
            'patients_by_status': patients.values('status').annotate(count=Count('id')),
            'total_users': User.objects.filter(date_joined__date__gte=start_date).count()
        })