from django.contrib import admin

from .models import Volunteer, Notification
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User

class VolunteerInline(admin.StackedInline):
    model = Volunteer
    can_delete = False
    verbose_name_plural = 'Volunteer'

class UserAdmin(BaseUserAdmin):
    inlines = (VolunteerInline,)

admin.site.unregister(User)
admin.site.register(User, UserAdmin)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('recipient', 'message', 'is_read', 'created_at')
    list_filter = ('is_read',)

@admin.register(Volunteer)
class VolunteerAdmin(admin.ModelAdmin):
    list_display = ('user', 'status', 'is_approved', 'latitude', 'longitude')
    list_filter = ('status', 'is_approved')
    search_fields = ('user__username', 'skills')

