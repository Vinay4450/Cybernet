# Victim Role Guide - Cybernet

## Overview
The Victim Role in Cybernet provides a comprehensive cybersecurity training experience focused on defense and monitoring. Users in the victim role can monitor system metrics, receive real-time attack alerts, and participate in interactive defense scenarios.

## Features

### 🖥️ Real-time System Monitoring
- **CPU Metrics**: Usage percentage, process count, temperature
- **Memory Metrics**: Total, used, free, and cached memory
- **Network Metrics**: Bytes in/out, packets, active connections
- **Disk Metrics**: Usage percentage, read/write operations

### 🚨 Attack Detection & Alerts
- Real-time attack notifications via WebSocket
- Attack history with detailed logs
- Visual status indicators (running, completed, failed)
- Automatic alert generation for system anomalies

### 🛡️ Interactive Defense Games
- **Reverse Shell Defense**: Step-by-step defense scenario
- Real-time terminal access (port 7691)
- Multiple defense actions: kill process, block IP, restart container
- Educational guidance through defense process

### 📊 Analytics Dashboard
- Attack success rate analysis
- Defense action tracking
- Historical data visualization
- Performance metrics

## API Endpoints

### System Monitoring
```
GET /api/system/metrics/:userId
GET /api/system/metrics/:userId/history
GET /api/system/alerts/:userId
```

### Attack Management
```
GET /api/attacks/logs/:userId
GET /api/attacks/logs/all
POST /api/attacks/defend
POST /api/attacks/restart
```

### Defense Actions
```
GET /api/attacks/defenses
```

## WebSocket Events

### Incoming Events
- `attackStart`: New attack detected
- `attackOutput`: Real-time attack output
- `attackEnd`: Attack completed
- `incomingAttack`: Attack notification (legacy)

### Connection Management
- Automatic reconnection on disconnect
- Room-based messaging for user isolation
- Connection status indicators

## Defense Modes

### 1. Normal Mode
- Basic monitoring only
- Manual defense actions required

### 2. Enhanced Defense
- Automatic WAF rules for SQL injection
- Rate limiting for brute force attacks
- Process monitoring

### 3. Lockdown Mode
- Aggressive defense measures
- Automatic IP blocking
- Container isolation

## Reverse Shell Defense Game

### Step 1: Detection
- Use `netstat -antp` to identify suspicious connections
- Look for remote IP addresses and bash processes

### Step 2: Process Identification
- Use `ps aux | grep bash` to find malicious processes
- Identify process IDs and user contexts

### Step 3: Defense Actions
- **Kill Process**: Terminate malicious bash processes
- **Block IP**: Block attacker's IP address
- **Restart Container**: Reset the victim environment

## Setup Requirements

### Docker Containers
```bash
# Victim container (port 7691 for terminal)
docker run -d --name victim -p 7691:7691 victim-image

# Attacker container
docker run -d --name attacker attacker-image
```

### Environment Variables
```env
MONGO_URI=mongodb://localhost:27017/cybernet
PORT=5000
```

### Dependencies
- Node.js 16+
- MongoDB
- Docker
- Socket.IO

## Testing

Run the test script to verify functionality:
```bash
node test-victim-role.js
```

## Troubleshooting

### Common Issues

1. **WebSocket Connection Failed**
   - Check if backend server is running
   - Verify CORS configuration
   - Check firewall settings

2. **Terminal Not Loading**
   - Ensure victim container is running on port 7691
   - Check container logs: `docker logs victim`

3. **Metrics Not Updating**
   - Verify Docker container access
   - Check system permissions
   - Review backend logs for errors

4. **Defense Actions Failing**
   - Ensure Docker containers are accessible
   - Check container names match configuration
   - Verify user permissions for Docker commands

### Debug Mode
Enable detailed logging in the backend:
```javascript
// In server.js
process.env.DEBUG = 'cybernet:*';
```

## Security Considerations

⚠️ **Important**: This is a training environment with intentionally vulnerable components.

- All containers should be isolated in a training network
- Do not use production credentials
- Regularly reset containers to clean state
- Monitor for unauthorized access attempts

## Performance Optimization

- Metrics polling interval: 5 seconds
- History data limit: 60 data points
- Alert refresh interval: 10 seconds
- WebSocket ping interval: 25 seconds

## Future Enhancements

- Machine learning-based attack detection
- Advanced threat intelligence feeds
- Automated incident response workflows
- Integration with SIEM systems
- Multi-tenant support
- Advanced analytics and reporting 