from django.contrib import admin
from .models import User, Patient, LogbookEntry, ActivityLog


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'department', 'is_active']
    list_filter = ['role', 'department', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name']


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ['patient_id', 'name', 'age', 'gender', 'status', 'admitted_date']
    list_filter = ['status', 'gender']
    search_fields = ['patient_id', 'name', 'diagnosis']


@admin.register(LogbookEntry)
class LogbookEntryAdmin(admin.ModelAdmin):
    list_display = ['entry_id', 'title', 'entry_type', 'priority', 'user', 'created_at']
    list_filter = ['entry_type', 'priority', 'department']
    search_fields = ['entry_id', 'title', 'description']


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action', 'entity_type', 'timestamp']
    list_filter = ['action', 'entity_type']
    search_fields = ['user__username', 'description']