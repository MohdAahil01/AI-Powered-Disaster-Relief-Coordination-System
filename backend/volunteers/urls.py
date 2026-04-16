from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VolunteerViewSet, RegisterView, BroadcastView, NotificationViewSet

router = DefaultRouter()
router.register(r'volunteers', VolunteerViewSet)
router.register(r'notifications', NotificationViewSet, basename='notifications')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path('broadcast/', BroadcastView.as_view(), name='broadcast'),
]
