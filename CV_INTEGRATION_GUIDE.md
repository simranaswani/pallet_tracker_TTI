# Computer Vision Integration Guide

## 🎥 Overview

The Pallet Tracker system is designed to work with Computer Vision (CV) systems that automatically detect pallets at different warehouse stages. This guide explains how the CV integration works and how to implement it in a real warehouse environment.

## 🔧 CV System Architecture

### Camera Placement
```
Unloading Zone (camera_1) → Pre-Staging Area (camera_2) → Wrapping Station (camera_3) → Final Staging (camera_4)
```

### Detection Flow
1. **CV System** analyzes video feed in real-time
2. **Pallet Detection** triggers when pallet enters camera view
3. **API Call** automatically sent to backend with event data
4. **Database Update** stores event with CV metadata
5. **Dashboard Update** reflects new status in real-time

## 📡 API Integration

### CV Event Structure
```json
{
  "type": "Unloaded|Pre-Staging|Wrapping|Staging|Failed",
  "source": "camera_1|camera_2|camera_3|camera_4",
  "confidence": 0.85-1.0,
  "notes": "CV detected by camera_1",
  "boundingBox": {
    "x": 150,
    "y": 200,
    "width": 120,
    "height": 110
  }
}
```

### API Endpoints for CV

#### 1. Create Pallet (if not exists)
```bash
POST /api/pallets
{
  "palletId": "PALLET123",
  "source": "camera_1"
}
```

#### 2. Add CV Event
```bash
POST /api/pallets/PALLET123/event
{
  "type": "Unloaded",
  "source": "camera_1",
  "confidence": 0.95,
  "notes": "CV detected by camera_1",
  "boundingBox": {
    "x": 150,
    "y": 200,
    "width": 120,
    "height": 110
  }
}
```

## 🖥️ CV System Implementation

### Python Example (OpenCV + YOLO)
```python
import cv2
import requests
import json
import time
from datetime import datetime

class PalletDetector:
    def __init__(self, camera_id, stage, api_url):
        self.camera_id = camera_id
        self.stage = stage
        self.api_url = api_url
        self.cap = cv2.VideoCapture(0)  # Camera source
        
    def detect_pallets(self):
        while True:
            ret, frame = self.cap.read()
            if not ret:
                continue
                
            # Run CV detection (YOLO, etc.)
            detections = self.run_detection(frame)
            
            for detection in detections:
                if detection['confidence'] > 0.85:
                    self.send_event(detection)
                    
            time.sleep(0.1)  # 10 FPS
    
    def run_detection(self, frame):
        # Implement your CV detection logic here
        # Return list of detections with bounding boxes
        pass
    
    def send_event(self, detection):
        event_data = {
            "type": self.stage,
            "source": self.camera_id,
            "confidence": detection['confidence'],
            "notes": f"CV detected by {self.camera_id}",
            "boundingBox": detection['bbox']
        }
        
        # First ensure pallet exists
        pallet_id = detection['pallet_id']
        requests.post(f"{self.api_url}/pallets", 
                     json={"palletId": pallet_id, "source": self.camera_id})
        
        # Add the event
        response = requests.post(f"{self.api_url}/pallets/{pallet_id}/event",
                               json=event_data)
        
        if response.status_code == 200:
            print(f"✅ Event sent for {pallet_id}")
        else:
            print(f"❌ Failed to send event: {response.text}")

# Usage
detector = PalletDetector("camera_1", "Unloaded", "http://localhost:3000/api")
detector.detect_pallets()
```

### Node.js Example
```javascript
const cv = require('opencv4nodejs');
const axios = require('axios');

class PalletDetector {
  constructor(cameraId, stage, apiUrl) {
    this.cameraId = cameraId;
    this.stage = stage;
    this.apiUrl = apiUrl;
    this.cap = new cv.VideoCapture(0);
  }

  async detectPallets() {
    while (true) {
      const frame = this.cap.read();
      const detections = await this.runDetection(frame);
      
      for (const detection of detections) {
        if (detection.confidence > 0.85) {
          await this.sendEvent(detection);
        }
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  async runDetection(frame) {
    // Implement CV detection logic
    // Return array of detections
  }

  async sendEvent(detection) {
    const eventData = {
      type: this.stage,
      source: this.cameraId,
      confidence: detection.confidence,
      notes: `CV detected by ${this.cameraId}`,
      boundingBox: detection.bbox
    };

    try {
      // Ensure pallet exists
      await axios.post(`${this.apiUrl}/pallets`, {
        palletId: detection.palletId,
        source: this.cameraId
      });

      // Add event
      await axios.post(`${this.apiUrl}/pallets/${detection.palletId}/event`, eventData);
      console.log(`✅ Event sent for ${detection.palletId}`);
    } catch (error) {
      console.error(`❌ Failed to send event:`, error.message);
    }
  }
}
```

## 🧪 Testing CV Integration

### 1. Use Built-in CV Simulator
- Click "CV Simulator" button on dashboard
- Simulates real-time pallet detection
- Tests all camera stages automatically

### 2. Run CV API Tests
```bash
# Test basic CV functionality
node scripts/test-cv-api.js

# Test real-time simulation
node scripts/test-cv-api.js --realtime
```

### 3. Manual API Testing
```bash
# Test pallet creation
curl -X POST http://localhost:3000/api/pallets \
  -H "Content-Type: application/json" \
  -d '{"palletId": "TEST001", "source": "camera_1"}'

# Test event addition
curl -X POST http://localhost:3000/api/pallets/TEST001/event \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Unloaded",
    "source": "camera_1",
    "confidence": 0.95,
    "notes": "CV detected by camera_1",
    "boundingBox": {"x": 150, "y": 200, "width": 120, "height": 110}
  }'
```

## 🔍 CV Data in Dashboard

### Event Timeline
- **Camera Source**: Shows which camera detected the pallet
- **Confidence Score**: Visual indicator of detection accuracy
- **Bounding Box**: Precise location data
- **Timestamp**: Exact detection time

### KPI Integration
- **Processing Times**: Calculated from CV detection timestamps
- **Bottleneck Detection**: Based on time between CV events
- **Success Rates**: Tracked from CV detection accuracy
- **Failed Events**: Monitored for CV system issues

## 🚀 Production Deployment

### 1. Camera Setup
- Install cameras at each warehouse stage
- Ensure proper lighting and positioning
- Test detection accuracy before deployment

### 2. CV System Configuration
- Configure detection thresholds (confidence > 0.85)
- Set up pallet ID recognition (QR codes, barcodes, etc.)
- Implement bounding box tracking

### 3. API Integration
- Deploy backend API to production server
- Configure MongoDB Atlas connection
- Set up monitoring and logging

### 4. Dashboard Access
- Deploy frontend to production
- Configure real-time updates
- Set up admin access for configuration

## 📊 Monitoring and Maintenance

### CV System Health
- Monitor detection confidence scores
- Track failed detection rates
- Alert on camera connectivity issues

### Performance Metrics
- Average detection time per stage
- CV system uptime
- False positive/negative rates

### Troubleshooting
- Check camera positioning and lighting
- Verify API connectivity
- Monitor database performance
- Review detection confidence thresholds

## 🔧 Configuration

### Camera Settings
```javascript
const cameraConfig = {
  "camera_1": {
    "name": "Unloading Zone",
    "stage": "Unloaded",
    "confidence_threshold": 0.85,
    "detection_interval": 100 // ms
  },
  "camera_2": {
    "name": "Pre-Staging Area", 
    "stage": "Pre-Staging",
    "confidence_threshold": 0.90,
    "detection_interval": 100
  }
  // ... more cameras
};
```

### API Configuration
```javascript
const apiConfig = {
  "base_url": "https://your-api.com/api",
  "timeout": 5000,
  "retry_attempts": 3,
  "batch_size": 10
};
```

This integration guide provides everything needed to implement the Computer Vision system in a real warehouse environment. The system is designed to be robust, scalable, and easy to maintain.
