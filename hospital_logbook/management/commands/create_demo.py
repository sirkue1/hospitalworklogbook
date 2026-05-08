from django.core.management.base import BaseCommand
from api.models import User


class Command(BaseCommand):
    help = 'Creates demo users for testing'

    def handle(self, *args, **options):
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser(
                username='admin',
                email='admin@hospital.com',
                password='admin123',
                role='admin',
                department='general'
            )
            self.stdout.write(self.style.SUCCESS('Admin user created: admin / admin123'))
        
        users_data = [
            {'username': 'doctor1', 'email': 'doctor1@hospital.com', 'password': 'doctor123', 'role': 'doctor', 'department': 'cardiology', 'specialization': 'Cardiology'},
            {'username': 'nurse1', 'email': 'nurse1@hospital.com', 'password': 'nurse123', 'role': 'nurse', 'department': 'emergency'},
            {'username': 'intern1', 'email': 'intern1@hospital.com', 'password': 'intern123', 'role': 'intern', 'department': 'general'},
        ]
        
        for user_data in users_data:
            if not User.objects.filter(username=user_data['username']).exists():
                user = User.objects.create_user(
                    username=user_data['username'],
                    email=user_data['email'],
                    password=user_data['password'],
                    role=user_data['role'],
                    department=user_data['department'],
                    specialization=user_data.get('specialization', '')
                )
                self.stdout.write(self.style.SUCCESS(f'Created user: {user_data["username"]}'))
        
        self.stdout.write(self.style.SUCCESS('Demo data setup complete!'))