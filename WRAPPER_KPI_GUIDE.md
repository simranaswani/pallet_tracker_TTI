# Wrapper KPI Dashboard Guide

## 🎯 Overview

The Wrapper KPI section provides comprehensive monitoring and analytics for wrapper machines in the warehouse. This feature tracks wrapper utilization, efficiency, performance metrics, and operational status in real-time.

## 📊 Key Metrics Tracked

### Overall Wrapper Metrics
- **Total Wrappers**: Number of wrapper machines in the system
- **Active Wrappers**: Currently operational wrappers
- **Pallets Processed**: Total pallets processed across all wrappers
- **Average Efficiency**: Overall efficiency percentage across all wrappers

### Utilization Metrics
- **Total Capacity**: Combined hourly capacity of all wrappers
- **Current Load**: Currently processing pallets across all wrappers
- **Utilization Rate**: Percentage of total capacity being used
- **Visual Utilization Bar**: Real-time capacity visualization

### Individual Wrapper Performance
- **Wrapper Status**: Active, Inactive, Maintenance, Offline
- **Location**: Physical location of each wrapper
- **Capacity**: Maximum pallets per hour
- **Current Load**: Pallets currently being processed
- **Total Processed**: Lifetime pallets processed
- **Efficiency**: Performance percentage (0-100%)
- **Average Processing Time**: Minutes per pallet

## 🎨 Dashboard Features

### 1. Wrapper Overview Cards
- Quick metrics display with color-coded indicators
- Real-time status updates
- Performance summaries

### 2. Utilization Overview
- Combined capacity visualization
- Current load tracking
- Utilization rate percentage
- Color-coded utilization bar (Green: <70%, Yellow: 70-90%, Red: >90%)

### 3. Detailed Wrapper Table
- Sortable and filterable wrapper list
- Individual performance metrics
- Status indicators with color coding
- Load visualization bars
- Click to select for detailed view

### 4. Wrapper Alerts
- **Low Efficiency Alerts**: Wrappers operating below 70% efficiency
- **Maintenance Alerts**: Wrappers currently under maintenance
- **Offline Alerts**: Wrappers that are offline or disconnected
- **Success Alerts**: All active wrappers operating efficiently

## 🔧 Wrapper Status Types

### Active
- Wrapper is operational and processing pallets
- Green status indicator
- Normal performance monitoring

### Inactive
- Wrapper is available but not currently processing
- Gray status indicator
- Ready for activation

### Maintenance
- Wrapper is under scheduled or emergency maintenance
- Yellow status indicator
- Requires attention from maintenance team

### Offline
- Wrapper is disconnected or experiencing technical issues
- Red status indicator
- Requires immediate technical support

## 📈 Performance Indicators

### Efficiency Levels
- **90%+ (Green)**: Excellent performance
- **70-89% (Yellow)**: Good performance, monitor closely
- **<70% (Red)**: Poor performance, needs attention

### Load Levels
- **Low Load**: <50% of capacity
- **Medium Load**: 50-80% of capacity
- **High Load**: 80-100% of capacity
- **Overloaded**: >100% of capacity

## 🚨 Alert System

### Automatic Alerts
1. **Low Efficiency**: Wrappers below 70% efficiency
2. **Maintenance Required**: Wrappers in maintenance mode
3. **Offline Status**: Wrappers that are offline
4. **High Utilization**: System-wide utilization above 90%

### Alert Actions
- Click on alerts for detailed information
- View wrapper history and performance trends
- Access maintenance logs and schedules
- Contact technical support if needed

## 📱 Usage Instructions

### Accessing Wrapper KPIs
1. Open the main dashboard
2. Click on the "Wrapper KPIs" tab
3. View real-time wrapper performance data

### Monitoring Wrapper Performance
1. **Check Overall Status**: Look at the overview cards for quick metrics
2. **Review Utilization**: Monitor the utilization bar and current load
3. **Examine Individual Wrappers**: Use the detailed table to see specific performance
4. **Address Alerts**: Review and act on any alerts displayed

### Interpreting Data
- **High Efficiency + Low Load**: Wrapper is performing well with capacity available
- **High Efficiency + High Load**: Wrapper is performing well at full capacity
- **Low Efficiency + High Load**: Wrapper may be overloaded or experiencing issues
- **Low Efficiency + Low Load**: Wrapper may have technical problems

## 🔄 Real-time Updates

### Auto-refresh
- Dashboard updates every 30 seconds
- Wrapper status changes are reflected immediately
- Performance metrics are recalculated in real-time

### Manual Refresh
- Click the "Refresh" button for immediate updates
- Useful when investigating specific issues
- Ensures latest data is displayed

## 📊 Data Sources

### Wrapper Data
- **Status**: Real-time from wrapper control systems
- **Load**: Current processing queue from wrapper sensors
- **Efficiency**: Calculated from processing times and success rates
- **Capacity**: Pre-configured based on wrapper specifications

### Performance Metrics
- **Processing Time**: Measured from pallet entry to completion
- **Success Rate**: Percentage of successfully wrapped pallets
- **Uptime**: Time wrapper has been operational
- **Throughput**: Pallets processed per hour

## 🛠️ Configuration

### Wrapper Setup
- Each wrapper has a unique ID and name
- Location is specified for physical tracking
- Capacity is set based on manufacturer specifications
- Status is monitored through control system integration

### Alert Thresholds
- **Efficiency Alert**: Below 70% (configurable)
- **Utilization Alert**: Above 90% (configurable)
- **Maintenance Alert**: When status changes to maintenance
- **Offline Alert**: When wrapper becomes unresponsive

## 📈 Best Practices

### Daily Monitoring
1. Check overall utilization rates
2. Review individual wrapper performance
3. Address any alerts immediately
4. Plan maintenance during low-utilization periods

### Weekly Analysis
1. Review efficiency trends
2. Identify underperforming wrappers
3. Plan capacity adjustments
4. Schedule preventive maintenance

### Monthly Review
1. Analyze long-term performance trends
2. Evaluate capacity planning
3. Review maintenance schedules
4. Update configuration as needed

## 🔧 Troubleshooting

### Common Issues
- **Low Efficiency**: Check for mechanical issues, adjust settings
- **High Load**: Consider adding capacity or redistributing load
- **Offline Status**: Check power, network, and control system connections
- **Maintenance Alerts**: Follow maintenance procedures and schedules

### Support Actions
- Contact maintenance team for mechanical issues
- Check control system logs for technical problems
- Review configuration settings for optimization
- Escalate critical issues to management

This wrapper KPI system provides comprehensive monitoring and management capabilities for warehouse wrapper operations, ensuring optimal performance and efficiency.
