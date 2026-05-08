from django.core.management.base import BaseCommand
from api.models import Patient, LogbookEntry, User


class Command(BaseCommand):
    help = 'Creates demo data for testing'

    def handle(self, *args, **options):
        admin_user = User.objects.filter(role='admin').first()
        
        if not admin_user:
            self.stdout.write(self.style.ERROR('Please run create_demo first'))
            return

        patients_data = [
            {'patient_id': 'PT001', 'name': 'John Smith', 'age': 45, 'gender': 'male', 'diagnosis': 'Hypertension', 'status': 'admitted'},
            {'patient_id': 'PT002', 'name': 'Sarah Johnson', 'age': 32, 'gender': 'female', 'diagnosis': 'Diabetes Type 2', 'status': 'admitted'},
            {'patient_id': 'PT003', 'name': 'Michael Brown', 'age': 58, 'gender': 'male', 'diagnosis': 'Pneumonia', 'status': 'discharged'},
            {'patient_id': 'PT004', 'name': 'Emily Davis', 'age': 28, 'gender': 'female', 'diagnosis': 'Appendicitis', 'status': 'admitted'},
            {'patient_id': 'PT005', 'name': 'Robert Wilson', 'age': 62, 'gender': 'male', 'diagnosis': 'Heart Disease', 'status': 'admitted'},
        ]
        
        created_patients = []
        for p_data in patients_data:
            if not Patient.objects.filter(patient_id=p_data['patient_id']).exists():
                patient = Patient.objects.create(
                    patient_id=p_data['patient_id'],
                    name=p_data['name'],
                    age=p_data['age'],
                    gender=p_data['gender'],
                    diagnosis=p_data['diagnosis'],
                    status=p_data['status'],
                    created_by=admin_user
                )
                created_patients.append(patient)
                self.stdout.write(self.style.SUCCESS(f'Created patient: {p_data["patient_id"]}'  ))
        
        entry_types = ['patient_care', 'procedure', 'observation', 'medication']
        priorities = ['low', 'medium', 'high', 'critical']
        
        entries_data = [
            {'title': 'Patient Admission', 'entry_type': 'patient_care', 'description': 'New patient admitted for observation', 'priority': 'medium'},
            {'title': 'Blood Pressure Check', 'entry_type': 'observation', 'description': 'Regular BP monitoring', 'priority': 'low'},
            {'title': 'Insulin Administration', 'entry_type': 'medication', 'description': 'Morning insulin dose', 'priority': 'high'},
            {'title': 'ECG Test', 'entry_type': 'procedure', 'description': 'Cardiac monitoring procedure', 'priority': 'critical'},
            {'title': 'Wound Dressing', 'entry_type': 'procedure', 'description': 'Surgical wound care', 'priority': 'medium'},
        ]
        
        for i, e_data in enumerate(entries_data):
            entry = LogbookEntry.objects.create(
                entry_id=f'LB{str(i+1).zfill(5)}',
                user=admin_user,
                patient=created_patients[i] if i < len(created_patients) else None,
                title=e_data['title'],
                entry_type=e_data['entry_type'],
                description=e_data['description'],
                priority=e_data['priority'],
                department='general'
            )
            self.stdout.write(self.style.SUCCESS(f'Created entry: {entry.entry_id}'))
        
        self.stdout.write(self.style.SUCCESS('Demo data created successfully!'))