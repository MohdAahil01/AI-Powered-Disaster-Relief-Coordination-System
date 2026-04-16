from django.contrib import admin

from .models import Report

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('id', 'report_type', 'severity', 'verified', 'created_at')
    list_filter = ('report_type', 'severity', 'verified')
    search_fields = ('description',)

