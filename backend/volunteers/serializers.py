from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Volunteer

class VolunteerSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Volunteer
        fields = ['id', 'username', 'skills', 'latitude', 'longitude', 'status', 'is_approved', 'photo']
