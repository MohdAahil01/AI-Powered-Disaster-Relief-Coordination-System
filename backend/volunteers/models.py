from django.db import models
from django.contrib.auth.models import User

class Volunteer(models.Model):
    STATUS_CHOICES = [
        ('AVAILABLE', 'Available'),
        ('BUSY', 'Busy'),
        ('OFFLINE', 'Offline'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    skills = models.TextField(blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='AVAILABLE')
    is_approved = models.BooleanField(default=False)
    photo = models.ImageField(upload_to='volunteer_photos/', null=True, blank=True)

    def __str__(self):
        return self.user.username
