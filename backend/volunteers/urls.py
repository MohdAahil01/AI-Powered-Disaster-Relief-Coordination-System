from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VolunteerViewSet, RegisterView

router = DefaultRouter()
router.register(r'volunteers', VolunteerViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
]
