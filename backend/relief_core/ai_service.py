import os
import random
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer
from ultralytics import YOLO
from django.conf import settings

# Determine the absolute path to the pre-trained NLP model
# It looks for final_model in the project root directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
FINAL_MODEL_PATH = os.path.join(PROJECT_ROOT, 'final_model')

# Load NLP Model once globally to save memory and reduce inference latency
nlp_model_name = FINAL_MODEL_PATH if os.path.exists(FINAL_MODEL_PATH) else 'bert-base-uncased'

try:
    tokenizer = AutoTokenizer.from_pretrained(nlp_model_name)
    nlp_model = AutoModelForSequenceClassification.from_pretrained(nlp_model_name, num_labels=2)
except Exception as e:
    print(f"Warning: Could not load local NLP model from '{nlp_model_name}', falling back to 'bert-base-uncased'. Error: {e}")
    tokenizer = AutoTokenizer.from_pretrained('bert-base-uncased')
    nlp_model = AutoModelForSequenceClassification.from_pretrained('bert-base-uncased', num_labels=2)

nlp_model.eval()

# Load YOLO model once globally
yolo_model = YOLO('yolov8n.pt')

class AIService:
    @staticmethod
    def analyze_report(description, image=None):
        """
        AI analysis of a report utilizing BERT for NLP and YOLOv8 for Vision.
        Returns:
            - report_type
            - severity
            - confidence_score
            - verified (bool)
        """
        # --- 1. NLP Verification and Confidence Score ---
        inputs = tokenizer(description, truncation=True, padding=True, return_tensors="pt")
        with torch.no_grad():
            outputs = nlp_model(**inputs)
            logits = outputs.logits
            probs = torch.softmax(logits, dim=-1)
            # Assuming class 1 is the "Real Disaster" class for binary classification
            confidence_score = float(probs[0][1].item())
            
        # --- 2. Extract Keywords for Fallback ---
        desc_lower = description.lower()
        
        keyword_type = 'OTHER'
        if 'fire' in desc_lower or 'smoke' in desc_lower:
            keyword_type = 'FIRE'
        elif 'flood' in desc_lower or 'water' in desc_lower:
            keyword_type = 'FLOOD'
        elif 'hurt' in desc_lower or 'injured' in desc_lower or 'blood' in desc_lower or 'medical' in desc_lower:
            keyword_type = 'MEDICAL'
        elif 'collapse' in desc_lower or 'road' in desc_lower or 'bridge' in desc_lower or 'infrastructure' in desc_lower:
            keyword_type = 'INFRASTRUCTURE'
            
        keyword_severity = 'MEDIUM'
        if 'critical' in desc_lower or 'severe' in desc_lower or 'death' in desc_lower:
            keyword_severity = 'CRITICAL'
        elif 'high' in desc_lower or 'urgent' in desc_lower:
            keyword_severity = 'HIGH'
        elif 'minor' in desc_lower:
            keyword_severity = 'LOW'

        # --- 3. YOLO Vision Analysis ---
        detected_objects = []
        if image:
            try:
                from PIL import Image
                img = Image.open(image)
                results = yolo_model(img)
                # Parse results to extract detected classes
                for r in results:
                    for c in r.boxes.cls:
                        detected_objects.append(yolo_model.names[int(c)])
                
                # Reset the file pointer so Django can process the file in subsequent saves
                if hasattr(image, 'seek'):
                    image.seek(0)
            except Exception as e:
                print(f"YOLO Vision Module Error: {e}")

        # --- 4. Report Type Mapping Logic ---
        report_type = keyword_type # Start with keyword fallback
        
        fire_classes = {'fire', 'smoke'}
        flood_classes = {'water'}
        medical_classes = {'person', 'blood'}
        infra_classes = {'collapsed building', 'bridge', 'car', 'truck', 'bus', 'train'}
        
        detected_set = set(detected_objects)
        
        if detected_set.intersection(fire_classes):
            report_type = 'FIRE'
        elif detected_set.intersection(flood_classes):
            report_type = 'FLOOD'
        elif detected_set.intersection(medical_classes) and keyword_type == 'MEDICAL':
            report_type = 'MEDICAL'
        elif detected_set.intersection(infra_classes) and keyword_type == 'INFRASTRUCTURE':
            report_type = 'INFRASTRUCTURE'
        
        if report_type == 'OTHER' and len(detected_set) > 0:
            if detected_set.intersection({'person'}):
                report_type = 'MEDICAL'
            elif detected_set.intersection({'car', 'truck', 'bus', 'train'}):
                report_type = 'INFRASTRUCTURE'

        # --- 5. Severity Mapping Logic ---
        severity = keyword_severity
        
        num_objects = len(detected_objects)
        if num_objects > 5:
            severity = 'CRITICAL'
        elif num_objects > 2 and severity not in ['CRITICAL']:
            severity = 'HIGH'
            
        dangerous_objects = {'fire', 'smoke', 'collapsed building', 'water'}
        if detected_set.intersection(dangerous_objects):
            if severity in ['LOW', 'MEDIUM']:
                severity = 'HIGH'
                
        # --- 6. Contextual Trust Override for YOLO Domain Gap ---
        neutral_objects = {'person', 'car', 'truck', 'bus', 'chair', 'cell phone'}
        environmental_disasters = {'FLOOD', 'EARTHQUAKE', 'INFRASTRUCTURE'}
        conflicting_disasters = {'fire', 'smoke'}

        if image and len(detected_set) > 0:
            dangerous_detected = detected_set.intersection(dangerous_objects)
            if not dangerous_detected:
                is_override = (report_type in environmental_disasters and 
                               not detected_set.intersection(conflicting_disasters) and 
                               detected_set.issubset(neutral_objects))
                
                if not is_override:
                    # Penalize confidence for unverified visual scenes
                    confidence_score = max(0.0, confidence_score - 0.25)

        verified = confidence_score >= 0.85
                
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
        needed = []
        if report.report_type == 'FIRE':
            needed = ['Fire Truck', 'Water', 'Personnel']
        elif report.report_type == 'FLOOD':
            needed = ['Boat', 'Food', 'Shelter']
        elif report.report_type == 'MEDICAL':
            needed = ['Ambulance', 'Medical Kits']
        elif report.report_type == 'INFRASTRUCTURE':
            needed = ['Heavy Equipment', 'Construction Crew']
        else:
            needed = ['General Relief Kit', 'Volunteers']
        
        return needed
