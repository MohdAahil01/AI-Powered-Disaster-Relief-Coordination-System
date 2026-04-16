from django.contrib import admin

from .models import Resource, Donation, TransportRequest, Profile

@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ('name', 'resource_type', 'quantity', 'last_updated')
    list_filter = ('resource_type',)

@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ('donor_name', 'item_name', 'quantity', 'timestamp')

@admin.register(TransportRequest)
class TransportRequestAdmin(admin.ModelAdmin):
    list_display = ('title', 'status', 'origin', 'destination')
    list_filter = ('status',)

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role')
    list_filter = ('role',)

