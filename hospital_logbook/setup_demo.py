from django.core.management.base import BaseCommand
from api.models import User, Patient, LogbookEntry
import random


class Command(BaseCommand):
    help = 'Creates demo data'

    def handle(self, *args, **options):
        admin_user = User.objects.filter(role='admin').first()
        
        if not admin_user:
            admin_user = User.objects.create_superuser(
                username='admin',
                email='admin@hospital.com',
                password='admin123',
                role='admin',
                department='general'
            )
            self.stdout.write(self.style.SUCCESS('Admin created: admin / admin123'))

        if not User.objects.filter(username='doctor1').exists():
            User.objects.create_user(
                username='doctor1', email='doctor1@hospital.com',
                password='doctor123', role='doctor', department='cardiology'
            )
            self.stdout.write(self.style.SUCCESS('Doctor created'))

        patients_data = [
            {'pid': 'PT001', 'name': 'John Smith', 'age': 45, 'g': 'male', 'diag': 'Hypertension'},
            {'pid': 'PT002', 'name': 'Sarah Johnson', 'age': 32, 'g': 'female', 'diag': 'Diabetes'},
            {'pid': 'PT003', 'name': 'Michael Brown', 'age': 58, 'g': 'male', 'diag': 'Pneumonia'},
        ]
        
        for p in patients_data:
            if not Patient.objects.filter(patient_id=p['pid']).exists():
                Patient.objects.create(
                    patient_id=p['pid'], name=p['name'], age=p['age'],
                    gender=p['g'], diagnosis=p['diag'], created_by=admin_user
                )
        
        entries_data = [
            {'title': 'Patient Admission', 'type': 'patient_care', 'desc': 'Admission checkup'},
            {'title': 'BP Monitoring', 'type': 'observation', 'desc': 'Blood pressure check'},
            {'title': 'Medication', 'type': 'medication', 'desc': 'Insulin dose'},
        ]
        
        for i, e in enumerate(entries_data):
            if not LogbookEntry.objects.filter(entry_id=f'LB{str(i+1).zfill(5)}').exists():
                LogbookEntry.objects.create(
                    entry_id=f'LB{str(i+1).zfill(5)}', user=admin_user,
                    title=e['title'], entry_type=e['type'], description=e['desc']
                )
        
        self.stdout.write(self.style.SUCCESS('Demo data created!'))