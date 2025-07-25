import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function Analytics() {
  const [attackStats, setAttackStats] = useState([]);
  const [defenseStats, setDefenseStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const [attacksRes, defensesRes] = await Promise.all([
          axios.get(`${API_URL}/attacks/logs/all`),
          axios.get(`${API_URL}/attacks/defenses`)
        ]);
        
        // Ensure we have arrays even if the response is empty
        setAttackStats(Array.isArray(attacksRes.data) ? attacksRes.data : []);
        setDefenseStats(Array.isArray(defensesRes.data) ? defensesRes.data : []);
      } catch (e) {
        console.error('Error fetching analytics:', e);
        setError('Failed to load analytics data. Please try again later.');
        setAttackStats([]);
        setDefenseStats([]);
      }
      setLoading(false);
    };

    fetchStats();
    // Refresh data every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  // Helper: count by type
  const countByType = (arr, key) => {
    if (!Array.isArray(arr)) return {};
    const map = {};
    arr.forEach(item => {
      const value = item[key] || 'unknown';
      map[value] = (map[value] || 0) + 1;
    });
    return map;
  };

  // Helper: count by status
  const countByStatus = (arr, key) => {
    if (!Array.isArray(arr)) return {};
    const map = {};
    arr.forEach(item => {
      const value = item[key] || 'unknown';
      map[value] = (map[value] || 0) + 1;
    });
    return map;
  };

  // Helper: format timestamp (improved)
  const formatTime = (timestamp) => {
    if (!timestamp) return 'Unknown';
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  // Helper: prettify status/type labels
  const prettify = (str) => {
    if (!str) return 'N/A';
    return str.replace(/_/g, ' ')
              .replace(/\b\w/g, c => c.toUpperCase());
  };

  // Helper: format numbers with commas
  const formatNumber = (num) => {
    if (typeof num !== 'number') return '0';
    return num.toLocaleString();
  };

  // Helper: truncate long strings (for output/command if needed)
  const truncate = (str, n = 40) => str && str.length > n ? str.slice(0, n) + '...' : str;

  // Helper: calculate success rate
  const calculateSuccessRate = (stats) => {
    if (!Array.isArray(stats) || stats.length === 0) return 0;
    const successful = stats.filter(s => s.success || s.status === 'completed').length;
    return ((successful / stats.length) * 100).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-hacker-dark text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-hacker-green">Attack & Defense Analytics</h1>
          <a 
            href="/" 
            className="bg-hacker-green text-black px-4 py-2 rounded font-bold hover:bg-opacity-90"
          >
            Back to Dashboard
          </a>
        </div>
        
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-100 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-hacker-green">Loading analytics...</div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-hacker-light rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">Total Attacks</h3>
                <p className="text-4xl font-bold text-hacker-green">{formatNumber(attackStats.length)}</p>
              </div>
              <div className="bg-hacker-light rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">Success Rate</h3>
                <p className="text-4xl font-bold text-hacker-green">{calculateSuccessRate(attackStats)}%</p>
              </div>
              <div className="bg-hacker-light rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">Defense Actions</h3>
                <p className="text-4xl font-bold text-hacker-green">{formatNumber(defenseStats.length)}</p>
              </div>
              <div className="bg-hacker-light rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">Last Attack</h3>
                <p className="text-sm text-hacker-green">
                  {attackStats[0] ? formatTime(attackStats[0].timestamp) : 'No attacks yet'}
                </p>
              </div>
            </div>

            {/* Attack Summary */}
            <div className="bg-hacker-light rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4 text-hacker-green">Attack Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">By Type</h3>
                  <div className="space-y-2">
                    {Object.entries(countByType(attackStats, 'attackType')).map(([type, count]) => (
                      <div key={type} className="flex justify-between items-center">
                        <span className="text-gray-300">{prettify(type)}</span>
                        <span className="font-bold text-hacker-green">{count}</span>
                      </div>
                    ))}
                    {Object.keys(countByType(attackStats, 'attackType')).length === 0 && (
                      <div className="text-gray-500">No attack data available</div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">By Status</h3>
                  <div className="space-y-2">
                    {Object.entries(countByStatus(attackStats, 'status')).map(([status, count]) => (
                      <div key={status} className="flex justify-between items-center">
                        <span className="text-gray-300">{prettify(status)}</span>
                        <span className="font-bold text-hacker-green">{count}</span>
                      </div>
                    ))}
                    {Object.keys(countByStatus(attackStats, 'status')).length === 0 && (
                      <div className="text-gray-500">No status data available</div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Recent Activity</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {attackStats.slice(0, 10).map((attack, index) => (
                      <div key={attack._id || index} className="text-sm">
                        <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                          attack.success || attack.status === 'completed' ? 'bg-green-500' : 'bg-red-500'
                        }`}></span>
                        <span className="text-gray-300">{prettify(attack.attackType || attack.type || 'unknown')}</span>
                        <span className="text-xs text-gray-500 ml-2">{formatTime(attack.timestamp)}</span>
                      </div>
                    ))}
                    {attackStats.length === 0 && (
                      <div className="text-gray-500">No recent activity</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Defense Summary */}
            <div className="bg-hacker-light rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4 text-hacker-green">Defense Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">By Type</h3>
                  <div className="space-y-2">
                    {Object.entries(countByType(defenseStats, 'type')).map(([type, count]) => (
                      <div key={type} className="flex justify-between items-center">
                        <span className="text-gray-300">{prettify(type)}</span>
                        <span className="font-bold text-hacker-green">{count}</span>
                      </div>
                    ))}
                    {Object.keys(countByType(defenseStats, 'type')).length === 0 && (
                      <div className="text-gray-500">No defense data available</div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">By Result</h3>
                  <div className="space-y-2">
                    {Object.entries(countByStatus(defenseStats, 'result')).map(([result, count]) => (
                      <div key={result} className="flex justify-between items-center">
                        <span className="text-gray-300">{prettify(result)}</span>
                        <span className="font-bold text-hacker-green">{count}</span>
                      </div>
                    ))}
                    {Object.keys(countByStatus(defenseStats, 'result')).length === 0 && (
                      <div className="text-gray-500">No result data available</div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Recent Actions</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {defenseStats.slice(0, 10).map((defense, index) => (
                      <div key={defense._id || index} className="text-sm">
                        <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                          defense.result === 'success' ? 'bg-green-500' : 'bg-red-500'
                        }`}></span>
                        <span className="text-gray-300">{prettify(defense.type)}</span>
                        <span className="text-xs text-gray-500 ml-2">{formatTime(defense.timestamp)}</span>
                      </div>
                    ))}
                    {defenseStats.length === 0 && (
                      <div className="text-gray-500">No recent actions</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 