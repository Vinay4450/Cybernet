const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const AttackLog = require('../models/AttackLog');
const DefenseLog = require('../models/DefenseLog');

// Launch attack from attacker container
router.post('/launch', async (req, res) => {
  try {
    const { userId, attackType, targetUrl, cookie } = req.body;
    console.log(req.body);

    // Validate required fields
    if (!userId || !attackType || !targetUrl) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Convert URL to use victim container name
    const containerUrl = targetUrl
      .replace('localhost:8080', 'victim')
      .replace('victim:80', 'victim');

    let command = '';
    if (attackType === 'sqlmap') {
      command = `sqlmap -u "http://victim/vulnerabilities/sqli/?id=1&Submit=Submit" --cookie="${cookie}" --batch --dump`;
    } else if (attackType === 'hydra') {
      command = `hydra -l admin -P /usr/share/wordlists/rockyou.txt "http-get-form://victim/vulnerabilities/brute/:username=^USER^&password=^PASS^&Login=Login:H=Cookie\\: ${cookie}:F=Username and/or password incorrect"`;
    } else if (attackType === 'nmap') {
      command = `nmap victim`;
    } else {
      return res.status(400).json({ error: 'Invalid attack type' });
    }

    // Create attack log entry
    const attackLog = new AttackLog({
      userId,
      attackType,
      targetUrl: containerUrl,
      command,
      status: 'running',
      output: ''
    });

    await attackLog.save();

    // Get Socket.IO instance
    const io = req.app.get('io');

    // Broadcast attack start to all clients
    io.emit('attackStart', { 
      attackId: attackLog._id,
      userId,
      attackType,
      timestamp: new Date()
    });

    // Also emit as incomingAttack for backward compatibility
    io.emit('incomingAttack', {
      _id: attackLog._id,
      type: attackType,
      userId,
      targetUrl: containerUrl,
      timestamp: new Date(),
      success: false
    });

    // Execute the attack command
    const containerName = 'attacker';
    console.log('Executing command:', command); // Debug log
    const dockerExec = spawn('docker', ['exec', containerName, 'bash', '-c', command]);

    let output = '';
    dockerExec.stdout.on('data', (data) => {
      const chunk = data.toString();
      output += chunk;
      console.log('Sending output chunk:', chunk); // Debug log
      
      // Broadcast attack output to all clients
      io.emit('attackOutput', { 
        attackId: attackLog._id,
        output: chunk,
        timestamp: new Date()
      });
    });

    dockerExec.stderr.on('data', (data) => {
      const chunk = data.toString();
      output += chunk;
      console.log('Sending error chunk:', chunk); // Debug log
      
      // Broadcast error output to all clients
      io.emit('attackOutput', { 
        attackId: attackLog._id,
        output: chunk,
        isError: true,
        timestamp: new Date()
      });
    });

    dockerExec.on('close', async (code) => {
      console.log('Command finished with code:', code); // Debug log
      const status = code === 0 ? 'completed' : 'failed';
      
      // Update attack log
      const updatedLog = await AttackLog.findByIdAndUpdate(
        attackLog._id,
        { 
          status,
          output,
          success: code === 0
        },
        { new: true }
      );

      // Broadcast attack end to all clients
      io.emit('attackEnd', { 
        attackId: attackLog._id,
        status,
        success: code === 0,
        timestamp: new Date()
      });

      // Also update incomingAttack status
      io.emit('incomingAttack', {
        ...updatedLog.toObject(),
        type: attackType,
        success: code === 0
      });
    });

    res.json({ attackId: attackLog._id });
  } catch (error) {
    console.error('Error launching attack:', error);
    res.status(500).json({ error: 'Failed to launch attack' });
  }
});

// Simulate attack for victim view
router.post('/simulate', async (req, res) => {
  try {
    const { userId } = req.body;
    const attackTypes = ['sqlmap', 'nmap', 'hydra'];
    const type = attackTypes[Math.floor(Math.random() * attackTypes.length)];
    
    const attackLog = await AttackLog.create({
      type,
      userId,
      targetUrl: 'http://localhost:8080',
      command: 'simulated_attack',
      success: Math.random() > 0.5
    });

    req.app.get('io').to(userId).emit('incomingAttack', attackLog);
    
    res.json(attackLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// POST /defend - Simulate or perform a defense action
router.post('/defend', async (req, res) => {
  try {
    const { type, attackId } = req.body;
    let result = { success: true, message: '' };
    let command = '';
    
    if (type === 'KILL_PROCESS') {
      command = `docker exec adv-victim pkill -u www-data bash`;
      result.message = 'Malicious process killed.';
    } else if (type === 'BLOCK_IP') {
      command = `docker exec adv-victim iptables -A INPUT -s 172.18.0.2 -j DROP`;
      result.message = 'Attacker IP blocked.';
    } else if (type === 'RESTART_CONTAINER') {
      command = `docker restart adv-victim`;
      result.message = 'Victim container restarted.';
    } else if (type === 'WAF_RULE') {
      command = `docker exec victim bash -c 'echo "SecRule REQUEST_URI \"@contains union\" \"id:1234,phase:1,deny,status:403,msg:\'SQL Injection Attempt\'\"' >> /etc/apache2/modsecurity.d/custom.conf && service apache2 reload'`;
      result.message = 'WAF rule added.';
    } else if (type === 'RATE_LIMIT') {
      command = `docker exec victim bash -c 'echo "<IfModule mod_ratelimit.c>\n<Location />\nSetOutputFilter RATE_LIMIT\nSetEnv rate-limit 10\n</Location>\n</IfModule>" >> /etc/apache2/conf-enabled/rate-limit.conf && service apache2 reload'`;
      result.message = 'Rate limiting enabled.';
    } else if (type === 'LOCKDOWN') {
      command = `docker exec victim iptables -A INPUT -j DROP`;
      result.message = 'Lockdown mode enabled.';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid defense type' });
    }
    
    if (command) {
      const { spawn } = require('child_process');
      const child = spawn(command, { shell: true });
      
      // Wait for command to complete
      await new Promise((resolve, reject) => {
        child.on('close', (code) => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error(`Command failed with code ${code}`));
          }
        });
        child.on('error', reject);
      });
    }
    
    // Log defense action
    await DefenseLog.create({
      type,
      attackId,
      result: result.success ? 'success' : 'fail',
      message: result.message,
      timestamp: new Date()
    });
    
    res.json(result);
  } catch (error) {
    console.error('Defense action error:', error);
    
    // Log failed defense action
    await DefenseLog.create({
      type: req.body.type,
      attackId: req.body.attackId,
      result: 'fail',
      message: error.message,
      timestamp: new Date()
    });
    
    res.status(500).json({ 
      success: false, 
      message: `Defense action failed: ${error.message}` 
    });
  }
});

// POST /restart - Restart a Docker container
router.post('/restart', async (req, res) => {
  try {
    const { container } = req.body;
    const { spawn } = require('child_process');
    spawn(`docker restart ${container}`, { shell: true });
    await DefenseLog.create({
      type: 'RESTART_CONTAINER',
      attackId: null,
      result: 'success',
      message: `Container ${container} restarted`,
      timestamp: new Date()
    });
    res.json({ success: true, message: `Container ${container} restarted` });
  } catch (error) {
    await DefenseLog.create({
      type: 'RESTART_CONTAINER',
      attackId: null,
      result: 'fail',
      message: error.message,
      timestamp: new Date()
    });
    res.status(500).json({ success: false, message: 'Failed to restart container.' });
  }
});

// GET /defenses - Get all defense actions
router.get('/defenses', async (req, res) => {
  // console.log('Fetching all defense logs');
  try {
    const logs = await DefenseLog.find().sort({ timestamp: -1 }).limit(100);
    // console.log(logs);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /logs/all - Get all attack logs
router.get('/logs/all', async (req, res) => {
  // console.log('Fetching all attack logs');
  try {
    // Fetch logs, including the command field for analytics/debugging
    const logs = await AttackLog.find()
      .sort({ timestamp: -1 })
      .limit(100)
      .select('attackType status timestamp targetUrl output command')
      .lean();
    // console.log(logs);
    // Defensive transformation: ensure all fields are present and valid
    const transformedLogs = logs.map(log => ({
      _id: log._id,
      userId: log.userId || null,
      attackType: typeof log.attackType === 'string' ? log.attackType : 'unknown',
      status: typeof log.status === 'string' ? log.status : 'unknown',
      timestamp: log.timestamp instanceof Date ? log.timestamp : (log.timestamp ? new Date(log.timestamp) : new Date()),
      targetUrl: typeof log.targetUrl === 'string' ? log.targetUrl : '',
      output: typeof log.output === 'string' ? log.output : '',
      command: typeof log.command === 'string' ? log.command : '',
      success: log.status === 'completed',
      type: typeof log.attackType === 'string' ? log.attackType : 'unknown', // For backwards compatibility
    }));

    res.json(transformedLogs);
  } catch (error) {
    // Log the error with more detail for debugging
    console.error('Error fetching all attack logs:', error);
    res.status(500).json({ message: 'Failed to fetch attack logs', error: error.message, stack: error.stack });
  }
});

// Get attack logs for a user
router.get('/logs/:userId', async (req, res) => {
  try {
    const logs = await AttackLog.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 
