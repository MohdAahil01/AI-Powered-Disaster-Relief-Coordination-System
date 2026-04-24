from django.db import models

class Report(models.Model):
    SEVERITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    ]
    
    REPORT_TYPE_CHOICES = [
        ('FIRE', 'Fire'),
        ('FLOOD', 'Flood'),
        ('MEDICAL', 'Medical'),
        ('INFRASTRUCTURE', 'Infrastructure'),
        ('OTHER', 'Other'),
    ]

    latitude = models.FloatField()
    longitude = models.FloatField()
    description = models.TextField()
    image = models.ImageField(upload_to='reports/', null=True, blank=True)
    SOURCE_CHOICES = [
        ('USER', 'User Submission'),
        ('NEWS', 'News/RSS'),
        ('SOCIAL', 'Social Media'),
    ]

    report_type = models.CharField(max_length=20, choices=REPORT_TYPE_CHOICES, default='OTHER')
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default='MEDIUM')
    source = models.CharField(max_length=10, choices=SOURCE_CHOICES, default='USER')
    verified = models.BooleanField(default=False)
    confidence_score = models.FloatField(default=0.0)
    responders = models.ManyToManyField('auth.User', related_name='responding_reports', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.report_type} at {self.latitude}, {self.longitude}"
