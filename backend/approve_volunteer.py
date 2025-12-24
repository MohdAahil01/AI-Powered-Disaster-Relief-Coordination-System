import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'relief_core.settings')
django.setup()

from django.contrib.auth.models import User
from volunteers.models import Volunteer

try:
    user = User.objects.get(username='dash_user_2')
    volunteer = Volunteer.objects.get(user=user)
    volunteer.is_approved = True
    volunteer.save()
    print(f"Successfully approved volunteer: {user.username}")
except Exception as e:
    print(f"Error: {e}")
