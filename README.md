# Pallet Tracker - Computer Vision Warehouse Management System

A comprehensive web application for tracking the journey of inbound pallets in a warehouse using Computer Vision (CV) technology. The system automatically detects pallet movements through cameras placed at different warehouse stages and provides real-time dashboards, KPI monitoring, and complete lifecycle management.

## 🚀 Features

### Computer Vision Integration
- **Automatic Pallet Detection** using cameras at each warehouse stage
- **Real-time Event Triggering** when pallets move between stages
- **Confidence Scoring** for CV detection accuracy (85-100%)
- **Bounding Box Tracking** for precise pallet location
- **Camera Source Attribution** for each detection event
- **Duplicate Detection Handling** to prevent false events
- **CV Simulator** for testing and demonstration

### Frontend
- **Real-time Dashboard** with auto-refresh every 30 seconds
- **Pallet Lifecycle Tracking** with visual timeline showing CV data
- **CV Event Details** displaying camera source, confidence, and bounding boxes
- **KPI Monitoring** including:
  - Average processing time per stage
  - Total pallet processing time
  - Pallets processed per day
  - Current pending pallets per stage
  - Bottleneck detection and alerts
  - Stage transition success rate
  - Failed event tracking
- **Performance Trends** with 7-day historical charts
- **CV Simulator Interface** for testing detection scenarios
- **Wrapper KPI Dashboard** with detailed wrapper utilization metrics
- **Responsive Design** for desktop and mobile
- **Admin Panel** for configuring KPI thresholds

### Backend
- **RESTful API** with Next.js API routes
- **MongoDB Atlas** integration with demo mode fallback
- **CV Event Processing** with source and confidence tracking
- **Real-time KPI calculations**
- **Pagination** for large datasets
- **Error handling** and validation
- **Demo Mode** for testing without database setup

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB Atlas
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB Atlas account
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Install

\`\`\`bash
git clone <repository-url>
cd Pallet_Tracker
npm install
\`\`\`

### 2. Environment Setup

Create a \`.env.local\` file in the root directory:

\`\`\`env
MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/pallet-tracker?retryWrites=true&w=majority
\`\`\`

### 3. Database Setup

1. Create a MongoDB Atlas cluster
2. Get your connection string
3. Update the \`MONGODB_URI\` in \`.env.local\`
4. The application will automatically create the necessary collections

### 4. Run the Application

\`\`\`bash
npm run dev
\`\`\`

Visit [http://localhost:3000](http://localhost:3000) to see the dashboard.

## 📊 API Endpoints

### Pallets
- \`GET /api/pallets\` - List all pallets (with pagination)
- \`POST /api/pallets\` - Create new pallet
- \`GET /api/pallets/:id\` - Get pallet by ID
- \`POST /api/pallets/:id/event\` - Add event to pallet

### KPIs
- \`GET /api/kpis\` - Get real-time KPI data

### Configuration
- \`GET /api/config\` - Get system configuration
- \`POST /api/config\` - Update configuration

## 🧪 Testing

### Run API Tests
\`\`\`bash
node scripts/test-api.js
\`\`\`

### Run CV API Tests
\`\`\`bash
node scripts/test-cv-api.js
\`\`\`

### Run Real-time CV Simulation
\`\`\`bash
node scripts/test-cv-api.js --realtime
\`\`\`

### Test Wrapper API
\`\`\`bash
curl http://localhost:3000/api/wrappers
\`\`\`

### Generate Sample Data
\`\`\`bash
node scripts/sample-data.js
\`\`\`

## 📱 Usage

### Dashboard
1. **View Real-time Metrics**: The dashboard shows current KPIs and pallet status
2. **Monitor Performance**: Track processing times and bottlenecks
3. **CV Simulator**: Click "CV Simulator" to test computer vision detection
4. **Quick Actions**: Use quick transition buttons to move pallets between stages

### Computer Vision Integration
1. **CV Simulator**: Test automatic pallet detection scenarios
2. **Camera Monitoring**: View real-time camera status and detections
3. **Event Details**: See confidence scores, bounding boxes, and camera sources
4. **Automatic Updates**: CV events automatically update pallet status

### Wrapper KPI Monitoring
1. **Wrapper Dashboard**: Comprehensive wrapper utilization and performance metrics
2. **Real-time Status**: Monitor wrapper status (Active, Inactive, Maintenance, Offline)
3. **Efficiency Tracking**: Track individual wrapper efficiency and performance
4. **Utilization Analysis**: Monitor capacity utilization and load distribution
5. **Alert System**: Get notified of low efficiency, maintenance needs, and offline wrappers

### Adding Pallets
1. Click "Add Pallet" button
2. Enter unique pallet ID
3. Pallet starts in "Unloaded" status with initial CV detection

### Managing Events
1. Click on any pallet to view timeline
2. See CV detection details (camera, confidence, bounding box)
3. Use "Add Event" to manually add stage transitions
4. View complete lifecycle history with CV data

### Admin Configuration
1. Navigate to Admin panel
2. Configure KPI thresholds for bottleneck detection
3. Save changes to update system-wide settings

## 🏗 Project Structure

\`\`\`
Pallet_Tracker/
├── app/
│   ├── api/                 # API routes
│   │   ├── pallets/        # Pallet CRUD operations
│   │   ├── kpis/           # KPI calculations
│   │   └── config/         # Configuration management
│   ├── admin/              # Admin page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Dashboard page
├── components/             # React components
│   ├── Dashboard.tsx       # Main dashboard
│   ├── KPICards.tsx        # KPI display cards
│   ├── PalletList.tsx      # Pallet listing
│   ├── PalletTimeline.tsx  # Lifecycle timeline
│   ├── PerformanceChart.tsx # Performance charts
│   ├── BottleneckAlerts.tsx # Bottleneck notifications
│   └── AdminPanel.tsx      # Admin configuration
├── lib/
│   └── mongodb.ts          # Database connection
├── models/                 # MongoDB schemas
│   ├── Pallet.ts           # Pallet data model
│   └── Config.ts           # Configuration model
├── scripts/                # Utility scripts
│   ├── sample-data.js      # Sample data generation
│   └── test-api.js         # API testing
└── README.md
\`\`\`

## 🔧 Configuration

### KPI Thresholds
Configure maximum time allowed per stage:
- **Unloading**: Default 30 minutes
- **Pre-Staging**: Default 45 minutes  
- **Wrapping**: Default 20 minutes
- **Staging**: Default 15 minutes

Pallets exceeding these thresholds will appear in bottleneck alerts.

### Auto-refresh
Dashboard automatically refreshes every 30 seconds to show real-time data.

## 🚨 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Verify \`MONGODB_URI\` in \`.env.local\`
   - Check network access in MongoDB Atlas
   - Ensure cluster is running

2. **Build Errors**
   - Run \`npm install\` to ensure all dependencies are installed
   - Check Node.js version (requires 18+)

3. **API Errors**
   - Check browser console for detailed error messages
   - Verify API routes are accessible
   - Check MongoDB connection

### Performance Tips

1. **Large Datasets**: Use pagination parameters in API calls
2. **Real-time Updates**: Adjust auto-refresh interval if needed
3. **Database**: Consider adding indexes for better query performance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation
3. Create an issue in the repository

---

**Built with ❤️ for efficient warehouse management**
