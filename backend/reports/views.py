from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Report
from .serializers import ReportSerializer
from relief_core.ai_service import AIService
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from rest_framework.permissions import IsAuthenticatedOrReadOnly

class ReportViewSet(viewsets.ModelViewSet):
    queryset = Report.objects.all().order_by('-created_at')
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticatedOrReadOnly])
    def assigned(self, request):
        if not request.user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=401)
        reports = self.queryset.filter(responders=request.user)
        serializer = self.get_serializer(reports, many=True)
        return Response(serializer.data)
    
    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return super().get_permissions()

    def perform_create(self, serializer):
        # Run AI analysis before saving
        description = serializer.validated_data.get('description', '')
        image = serializer.validated_data.get('image', None)
        
        analysis = AIService.analyze_report(description, image)
        
        # Update fields with AI results
        serializer.save(
            report_type=analysis['report_type'],
            severity=analysis['severity'],
            confidence_score=analysis['confidence_score'],
            verified=analysis['verified']
        )
        
        if analysis['verified']:
            report_data = self.get_serializer(serializer.instance).data
            channel_layer = get_channel_layer()
            async_to_sync(channel_layer.group_send)(
                'live_reports',
                {
                    'type': 'report.message',
                    'report': report_data
                }
            )

    @action(detail=True, methods=['post'])
    def respond(self, request, pk=None):
        report = self.get_object()
        user = request.user
        if user.is_authenticated:
            report.responders.add(user)
            return Response({'status': 'responding'})
        return Response({'error': 'Authentication required'}, status=401)

    @action(detail=True, methods=['post', 'patch'])
    def verify_manual(self, request, pk=None):
        report = self.get_object()
        report.verified = True
        report.save()

        # Broadcast the manually verified report
        report_data = self.get_serializer(report).data
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            'live_reports',
            {
                'type': 'report.message',
                'report': report_data
            }
        )
        return Response({'status': 'verified manually', 'report': report_data})
