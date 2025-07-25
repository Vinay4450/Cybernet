# CyberNet - Gamified Cybersecurity Training Platform

CyberNet is an interactive cybersecurity training platform that simulates real-world attack scenarios in a controlled environment. It provides hands-on experience for both attackers and defenders, making security training engaging and practical.

## 🚀 Features

### Attack Scenarios
- **SQL Injection (SQLMap)**
  - Automated database enumeration
  - Table extraction
  - Vulnerability assessment
  
- **Brute Force (Hydra)**
  - Password cracking simulation
  - Rate limiting challenges
  - Dictionary attack practice
  
- **Port Scanning (Nmap)**
  - Network reconnaissance
  - Service enumeration
  - Vulnerability scanning

### Coming Soon
- **Reverse Shell Attack**
  - Remote system access
  - Payload delivery
  - Shell stabilization techniques
  
- **Command Injection**
  - OS command execution
  - Input validation bypass
  - System command manipulation

### Defender Features
- **Real-time System Monitoring**
  - CPU usage tracking
  - Memory utilization
  - Network activity
  - Disk I/O monitoring

- **Defense Modes**
  - Normal Mode: Basic monitoring
  - Enhanced Security: Automated responses
  - Lockdown Mode: Maximum protection

- **Alert System**
  - Real-time attack detection
  - Severity classification
  - Automated response triggers

- **Security Metrics**
  - Attack success/failure rates
  - System performance impact
  - Defense effectiveness tracking

## 🛠️ Prerequisites

- Node.js >= 16
- MongoDB
- Docker
- Docker Compose

### Docker Containers
1. **Attacker (Kali Linux)**
   - Pre-installed tools:
     - SQLMap
     - Hydra
     - Nmap
     - Metasploit (coming soon)
     - Custom attack scripts

2. **Victim (DVWA)**
   - Deliberately vulnerable web application
   - Configurable security levels
   - Multiple attack vectors

## 🚀 Quick Start

1. **Clone the Repository**
```bash
git clone <repository-url>
cd cybernet
```

2. **Environment Setup**
```bash
# Create .env file in server directory
echo "PORT=5000
MONGO_URI=mongodb://localhost:27017/cybernet
CLIENT_URL=http://localhost:5173" > server/.env
```

3. **Start Docker Containers**
```bash
# Pull and run Kali Linux (Attacker)
docker run -d --name attacker --network cybernet kalilinux/kali-rolling

# Pull and run DVWA (Victim)
docker run -d --name victim --network cybernet vulnerables/web-dvwa
```

4. **Install Dependencies**
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

5. **Start the Application**
```bash
# Start MongoDB (if not using Docker)
mongod

# Start backend server (from server directory)
npm run dev

# Start frontend (from client directory)
npm run dev
```

## 🎮 Usage

1. **Access the Platform**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - DVWA (Victim): http://localhost:8080

2. **Login Credentials**
   - Attacker Role:
     - Username: any
     - Role: attacker
   - Defender Role:
     - Username: any
     - Role: victim

3. **Attack Execution**
   - Select attack type
   - Configure attack parameters
   - Launch and monitor progress
   - View real-time results

4. **Defense Operations**
   - Monitor system metrics
   - Choose defense mode
   - View attack logs
   - Implement countermeasures

## 🛡️ Defense Mechanisms

1. **Web Application Firewall (WAF)**
   - SQL injection protection
   - XSS prevention
   - Rate limiting

2. **System Hardening**
   - Port access control
   - Service management
   - Resource limiting

3. **Network Security**
   - Connection monitoring
   - Traffic analysis
   - Automated blocking

## 🎯 Learning Objectives

- Understanding common attack vectors
- Real-time attack detection
- System monitoring and metrics
- Incident response procedures
- Security tool proficiency
- Defense strategy implementation

## ⚠️ Security Notice

This platform is for educational purposes only. All attacks are contained within the Docker network and should not be used against unauthorized targets.

## 🔜 Upcoming Features

### New Attack Scenarios
1. **Reverse Shell Attack**
   - Netcat listener setup
   - Shell payload creation
   - Connection establishment
   - Post-exploitation techniques

2. **Command Injection**
   - Parameter manipulation
   - Filter bypass techniques
   - Command chaining
   - Output extraction

### Enhanced Defense Features
- Machine learning-based attack detection
- Advanced logging and forensics
- Custom WAF rule creation
- Automated incident response

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests, report bugs, or suggest new features.

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details. 