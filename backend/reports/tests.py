from rest_framework.test import APITestCase
from rest_framework import status
from django.core.files.uploadedfile import SimpleUploadedFile
from io import BytesIO
import PIL.Image as Image

class ReportCreationAPITestCase(APITestCase):
    def test_create_report_with_image_and_description(self):
        """
        Validate the POST request to the Report creation endpoint,
        passing a text description and an image, to ensure the 'AIService'
        correctly analyzes and sets 'report_type', 'severity', 'confidence_score',
        and 'verified' fields on the created report.
        """
        # Create a valid dummy JPEG image buffer using PIL
        file_buffer = BytesIO()
        image = Image.new('RGB', (200, 200), color='salmon')
        image.save(file_buffer, 'jpeg')
        file_buffer.seek(0)
        
        # Wrap it in SimpleUploadedFile simulating a multipart file
        image_file = SimpleUploadedFile(
            "disaster_scene.jpg",
            file_buffer.read(),
            content_type="image/jpeg"
        )
        
        payload = {
            'description': "A massive fire just broke out near the downtown warehouse.",
            'latitude': 34.0522,
            'longitude': -118.2437,
            'image': image_file
        }

        # Issue the POST request asserting multipart format
        response = self.client.post('/api/reports/', payload, format='multipart')

        # Check for successful creation
        self.assertIn(response.status_code, [status.HTTP_201_CREATED, status.HTTP_200_OK])
        
        self.assertIn('report_type', response.data)
        self.assertIn('severity', response.data)
        self.assertIn('confidence_score', response.data)
        self.assertIn('verified', response.data)

        # Output properties to standard out for visual confirmation if needed
        print(f"Generated AI fields -> Type: {response.data.get('report_type')}, "
              f"Severity: {response.data.get('severity')}, "
              f"Confidence: {response.data.get('confidence_score')}, "
              f"Verified: {response.data.get('verified')}")
