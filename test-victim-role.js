const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testVictimRole() {
  console.log('🧪 Testing Victim Role Functionality...\n');

  try {
    // Test 1: Get all attack logs
    console.log('1. Testing attack logs endpoint...');
    const attackLogs = await axios.get(`${API_URL}/attacks/logs/all`);
    console.log(`✅ Attack logs: ${attackLogs.data.length} records found`);
    
    // Test 2: Get defense actions
    console.log('\n2. Testing defense actions endpoint...');
    const defenseActions = await axios.get(`${API_URL}/attacks/defenses`);
    console.log(`✅ Defense actions: ${defenseActions.data.length} records found`);
    
    // Test 3: Test system metrics (with a dummy user ID)
    console.log('\n3. Testing system metrics endpoint...');
    const metrics = await axios.get(`${API_URL}/system/metrics/test-user-123`);
    console.log('✅ System metrics retrieved successfully');
    console.log(`   CPU Usage: ${metrics.data.metrics.cpu.usage}%`);
    console.log(`   Memory Used: ${metrics.data.metrics.memory.used}MB`);
    console.log(`   Network Connections: ${metrics.data.metrics.network.connections}`);
    
    // Test 4: Test defense action
    console.log('\n4. Testing defense action endpoint...');
    const defenseResult = await axios.post(`${API_URL}/attacks/defend`, {
      type: 'KILL_PROCESS',
      attackId: 'test-attack-id'
    });
    console.log(`✅ Defense action result: ${defenseResult.data.message}`);
    
    // Test 5: Test container restart
    console.log('\n5. Testing container restart endpoint...');
    const restartResult = await axios.post(`${API_URL}/attacks/restart`, {
      container: 'victim'
    });
    console.log(`✅ Container restart: ${restartResult.data.message}`);
    
    console.log('\n🎉 All victim role tests passed!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
    
    if (error.response?.status === 500) {
      console.log('\n💡 This might be due to Docker containers not running.');
      console.log('   Make sure the victim and attacker containers are running:');
      console.log('   docker ps');
    }
  }
}

// Run the test
testVictimRole(); 