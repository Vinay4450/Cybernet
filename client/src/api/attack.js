import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const launchSQLInjectionAttack = async ({ targetUrl, cookie }) => {
  try {
    const response = await axios.post(`${API_URL}/attacks/launch`, {
      type: 'sqlmap',
      targetUrl: targetUrl || 'http://localhost:8080/vulnerabilities/sqli',
      cookie,
      userId: localStorage.getItem('userId')
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to launch attack');
  }
}; 