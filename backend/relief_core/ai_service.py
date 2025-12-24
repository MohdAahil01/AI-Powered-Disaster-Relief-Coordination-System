import random

class AIService:
    @staticmethod
    def analyze_report(description, image=None):
        """
        Mock AI analysis of a report.
        Returns:
            - report_type
            - severity
            - confidence_score
            - verified (bool)
        """
        # Mock NLP keywords
        desc_lower = description.lower()
        
        report_type = 'OTHER'
        if 'fire' in desc_lower or 'smoke' in desc_lower:
            report_type = 'FIRE'
        elif 'flood' in desc_lower or 'water' in desc_lower:
            report_type = 'FLOOD'
        elif 'hurt' in desc_lower or 'injured' in desc_lower or 'blood' in desc_lower:
            report_type = 'MEDICAL'
        elif 'collapse' in desc_lower or 'road' in desc_lower or 'bridge' in desc_lower:
            report_type = 'INFRASTRUCTURE'

        # Mock Severity based on keywords
        severity = 'MEDIUM'
        if 'critical' in desc_lower or 'severe' in desc_lower or 'death' in desc_lower:
            severity = 'CRITICAL'
        elif 'high' in desc_lower or 'urgent' in desc_lower:
            severity = 'HIGH'
        elif 'minor' in desc_lower:
            severity = 'LOW'

        # Mock Confidence Score
        confidence_score = random.uniform(0.7, 0.99)
        
        # Auto-verify if high confidence
        verified = confidence_score > 0.85

        return {
            'report_type': report_type,
            'severity': severity,
            'confidence_score': confidence_score,
            'verified': verified
        }

    @staticmethod
    def allocate_resources(report):
        """
        Mock RL resource allocation.
        """
        # Simple heuristic for now
        needed = []
        if report.report_type == 'FIRE':
            needed = ['Fire Truck', 'Water', 'Personnel']
        elif report.report_type == 'FLOOD':
            needed = ['Boat', 'Food', 'Shelter']
        elif report.report_type == 'MEDICAL':
            needed = ['Ambulance', 'Medical Kits']
        
        return needed
