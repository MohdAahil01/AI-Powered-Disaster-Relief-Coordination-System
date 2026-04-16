from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Volunteer, Notification
from .serializers import VolunteerSerializer, NotificationSerializer
from django.contrib.auth.models import User
from rest_framework.permissions import IsAuthenticated, AllowAny

class VolunteerViewSet(viewsets.ModelViewSet):
    queryset = Volunteer.objects.all()
    serializer_class = VolunteerSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get', 'patch'])
    def me(self, request):
        try:
            volunteer = Volunteer.objects.get(user=request.user)
        except Volunteer.DoesNotExist:
            return Response({'error': 'Volunteer profile not found'}, status=status.HTTP_404_NOT_FOUND)

        if request.method == 'GET':
            serializer = self.get_serializer(volunteer)
            return Response(serializer.data)
        
        elif request.method == 'PATCH':
            serializer = self.get_serializer(volunteer, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        volunteer = self.get_object()
        volunteer.is_approved = True
        volunteer.save()
        return Response({'status': 'approved'})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        volunteer = self.get_object()
        volunteer.delete()
        return Response({'status': 'rejected'})

class RegisterView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        role = request.data.get('role', 'VOLUNTEER')
        skills = request.data.get('skills', '')
        
        if not username or not email or not password:
            return Response({'error': 'Missing required fields'}, status=status.HTTP_400_BAD_REQUEST)
            
        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
            
        user = User.objects.create_user(username=username, email=email, password=password)

        if role == 'ADMIN':
            user.is_staff = True
            user.save()
        
        # Create Volunteer profile
        Volunteer.objects.create(user=user, skills=skills)
        
        return Response({'status': 'created', 'id': user.id}, status=status.HTTP_201_CREATED)

class BroadcastView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Debugging: Log the user to see who is actually making the request
        try:
            with open('backend_debug_final.log', 'a') as f:
                f.write(f"Request User: {request.user} | ID: {request.user.id} | Is Staff: {request.user.is_staff}\n")
        except Exception as e:
            print(f"Logging failed: {e}")

        if not request.user.is_staff:
            return Response({'error': f'Unauthorized. User {request.user} is not staff.'}, status=status.HTTP_403_FORBIDDEN)
        
        message = request.data.get('message')
        if not message:
            return Response({'error': 'Message required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Get all approved volunteers
        volunteers = Volunteer.objects.filter(is_approved=True)
        
        count = 0
        for vol in volunteers:
            Notification.objects.create(recipient=vol.user, message=message)
            count += 1
            
        return Response({'status': 'sent', 'count': count})

class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user).order_by('-created_at')

    @action(detail=True, methods=['post'])
    def read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response({'status': 'marked as read'})
