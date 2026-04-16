from django.shortcuts import render
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from .models import Resource, Profile, Donation, TransportRequest
from .serializers import ResourceSerializer, DonationSerializer, TransportRequestSerializer
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from volunteers.models import Volunteer
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated

class ResourceViewSet(viewsets.ModelViewSet):
    queryset = Resource.objects.all()
    serializer_class = ResourceSerializer
    permission_classes = [IsAuthenticated]

class DonationViewSet(viewsets.ModelViewSet):
    queryset = Donation.objects.all()
    serializer_class = DonationSerializer
    # Donations might be public? Let's keep it open or require auth. 
    # Usually donation is public. Let's leave it open for now or make it IsAuthenticatedOrReadOnly if we had that.
    # For now, let's assume anyone can donate (public form) but maybe only admin sees list?
    # The viewset allows all. Let's restrict list/retrieve to admin/auth, create to public?
    # For simplicity, let's require auth for managing, but maybe allow create?
    # Let's stick to the plan: "Add permission_classes = [IsAuthenticated] to ViewSets"
    # But donation page is public. Let's allow AllowAny for create.
    # Allow public donations (CREATE), but restrict viewing to Admin/Auth
    permission_classes = [permissions.IsAuthenticatedOrReadOnly] 

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        donation = serializer.save()
        # Auto-update inventory
        # Simple mapping: Map donation item_name to Resource name or type
        # For simplicity, we'll try to find a resource with the same name, or create one
        resource, created = Resource.objects.get_or_create(
            name=donation.item_name,
            defaults={
                'resource_type': 'FOOD', # Default type, ideally mapped
                'quantity': 0
            }
        )
        resource.quantity += donation.quantity
        resource.save()

class TransportViewSet(viewsets.ModelViewSet):
    queryset = TransportRequest.objects.all()
    serializer_class = TransportRequestSerializer
    permission_classes = [IsAuthenticated]

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    username = request.data.get('username')
    password = request.data.get('password')
    role = request.data.get('role', 'VOLUNTEER')
    skills = request.data.get('skills', '')
    
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username exists'}, status=400)
    
    user = User.objects.create_user(username=username, password=password)
    Profile.objects.create(user=user, role=role)
    
    if role == 'VOLUNTEER':
        # Create unapproved volunteer profile
        Volunteer.objects.create(user=user, is_approved=False, skills=skills)
    
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'status': 'created', 'role': role, 'token': token.key})

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    requested_role = request.data.get('role') # Expect 'ADMIN' or 'VOLUNTEER'

    user = authenticate(username=username, password=password)
    
    if user:
        try:
            user_role = user.profile.role
        except:
            user_role = 'VOLUNTEER'
            
        # Strict Role Check
        if requested_role and user_role != requested_role:
            return Response(
                {'error': f'Access Denied: You are registered as {user_role}, not {requested_role}'}, 
                status=403
            )
            
        # Check Volunteer Approval
        if user_role == 'VOLUNTEER':
            try:
                volunteer = user.volunteer
                if not volunteer.is_approved:
                    return Response({'error': 'Account pending approval by Admin'}, status=403)
            except Volunteer.DoesNotExist:
                pass # Should not happen if registered correctly

        token, _ = Token.objects.get_or_create(user=user)
        return Response({'status': 'success', 'role': user_role, 'username': username, 'token': token.key})
    else:
        return Response({'error': 'Invalid credentials'}, status=400)
