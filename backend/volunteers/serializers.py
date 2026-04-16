from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Volunteer, Notification

class VolunteerSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Volunteer
        fields = ['id', 'username', 'skills', 'latitude', 'longitude', 'status', 'is_approved', 'photo']

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'message', 'is_read', 'created_at']
