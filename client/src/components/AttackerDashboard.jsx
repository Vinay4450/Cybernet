import React, { useState, useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import io from 'socket.io-client';
import axios from 'axios';
import 'xterm/css/xterm.css';
import CookieInput from './CookieInput';
import SQLInjectionGame from './SQLInjectionGame';
import BruteForceGame from './BruteForceGame';
import NmapGame from './NmapGame';
import AdvancedAttackGame from './AdvancedAttackGame';

const API_URL = 'http://localhost:5000';
const SOCKET_URL = 'http://localhost:5000';

const AttackerDashboard = ({ user }) => {
  const [selectedAttack, setSelectedAttack] = useState(null);
  const [showTerminal, setShowTerminal] = useState(false);
  const [attackType, setAttackType] = useState('sqlmap');
  const [targetUrl, setTargetUrl] = useState('http://victim/vulnerabilities/sqli');
  const [isAttacking, setIsAttacking] = useState(false);
  const [error, setError] = useState(null);
  const [showGame, setShowGame] = useState(false);
  const [attackHistory, setAttackHistory] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const terminalRef = useRef(null);
  const socketRef = useRef(null);
  const terminalInstance = useRef(null);
  const fitAddonRef = useRef(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const basicAttacks = [
    {
      id: 'sql',
      title: 'SQL Injection',
      description: 'Learn how to exploit SQL injection vulnerabilities',
      getComponent: (props) => (
        <SQLInjectionGame
          {...props}
          targetUrl="http://victim/vulnerabilities/sqli"
        />
      ),
    },
    {
      id: 'brute',
      title: 'Brute Force',
      description: 'Practice password cracking techniques',
      getComponent: (props) => (
        <BruteForceGame
          {...props}
          targetUrl="http://victim/vulnerabilities/brute"
        />
      ),
    },
    {
      id: 'nmap',
      title: 'Port Scanning',
      description: 'Master network reconnaissance with Nmap',
      getComponent: (props) => (
        <NmapGame
          {...props}
          targetUrl="victim"
        />
      ),
    },
  ];

  const advancedAttacks = [
    {
      id: 'reverse_shell',
      title: 'Reverse Shell',
      description: 'Learn to establish remote access through reverse shells',
      component: <AdvancedAttackGame attackType="reverse_shell" userId={user._id} />,
    },
    {
      id: 'command_injection',
      title: 'Command Injection',
      description: 'Exploit command injection vulnerabilities in web applications',
      component: <AdvancedAttackGame attackType="command_injection" userId={user._id} />,
    },
  ];

  const handleAttackSelect = (attack) => {
    setSelectedAttack(attack);
    setShowTerminal(attack.id === 'reverse_shell' || attack.id === 'command_injection');
    if (attack.id === 'sql') setAttackType('sqlmap');
  else if (attack.id === 'brute') setAttackType('hydra');
  else if (attack.id === 'nmap') setAttackType('nmap');
  else if (attack.id === 'reverse_shell') setAttackType('reverse_shell');
  else if (attack.id === 'command_injection') setAttackType('command_injection');

  };

  const handleGameComplete = async (cookie, targetUrl) => {
    try {
      setIsAttacking(true);
      setError(null);

      // Clear terminal before starting new attack
      if (terminalInstance.current) {
        terminalInstance.current.clear();
        terminalInstance.current.writeln('Starting attack...\r\n');
      }

      const response = await axios.post(`${API_URL}/api/attacks/launch`, {
        userId: user._id,
        attackType,
        targetUrl,
        cookie
      });

      const { attackId } = response.data;
      console.log('Attack launched:', attackId);

    } catch (error) {
      console.error('Error launching attack:', error);
      setError(error.response?.data?.error || 'Failed to launch attack');
      setIsAttacking(false);
      if (terminalInstance.current) {
        terminalInstance.current.writeln('Error: ' + (error.response?.data?.error || 'Failed to launch attack') + '\r\n');
      }
    }
  };

  const loadAttackHistory = async () => {
    if (!user?._id) return;
    
    setIsLoading(true);
    try {
      console.log('Loading attack history for user:', user._id);
      const response = await axios.get(`${API_URL}/api/attacks/logs/${user._id}`);
      console.log('Attack history loaded:', response.data);
      setAttackHistory(response.data);
    } catch (error) {
      console.error('Error loading attack history:', error);
      setError('Failed to load attack history');
    }
    setIsLoading(false);
  };

  const launchAttack = async () => {
    try {
      setIsAttacking(true);
      setError(null);

      // Clear terminal before starting new attack
      if (terminalInstance.current) {
        terminalInstance.current.clear();
        terminalInstance.current.writeln('Starting attack...\r\n');
      }

      const response = await axios.post(`${API_URL}/api/attacks/launch`, {
        userId: user._id,
        attackType,
        targetUrl,
        cookie: '' // Empty cookie for non-game attacks
      });

      const { attackId } = response.data;
      console.log('Attack launched:', attackId);

    } catch (error) {
      console.error('Error launching attack:', error);
      setError(error.response?.data?.error || 'Failed to launch attack');
      setIsAttacking(false);
      if (terminalInstance.current) {
        terminalInstance.current.writeln('Error: ' + (error.response?.data?.error || 'Failed to launch attack') + '\r\n');
      }
    }
  };

  const handleAttackClick = () => {
    if (attackType === 'sqlmap') {
      setShowGame(true);
    } else if (attackType === 'hydra') {
      setShowGame(true);
    } else if (attackType === 'nmap') {
      setShowGame(true);
    } else {
      launchAttack();
    }
  };

  const replayInTerminal = (command, output) => {
    if (terminalInstance.current) {
      terminalInstance.current.clear();
      terminalInstance.current.writeln(`$ ${command}\r\n`);
      
      const lines = output.split('\n');
      lines.forEach(line => {
        if (line.trim()) {
          const cleanLine = line.replace(/\x1b\[[0-9;]*[mGKH]/g, '');
          terminalInstance.current.writeln(cleanLine);
        }
      });
      
      terminalInstance.current.scrollToBottom();
    }
  };

  // Initialize socket connection
  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    function onConnect() {
      console.log('Socket connected');
      setIsConnected(true);
      if (user?._id) {
        socketRef.current.emit('join', user._id);
      }
    }

    function onDisconnect() {
      console.log('Socket disconnected');
      setIsConnected(false);
    }

    socketRef.current.on('connect', onConnect);
    socketRef.current.on('disconnect', onDisconnect);

    socketRef.current.on('attackUpdate', (data) => {
      loadAttackHistory();
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.off('connect', onConnect);
        socketRef.current.off('disconnect', onDisconnect);
        socketRef.current.disconnect();
      }
    };
  }, [user?._id]);

  // Handle attack events
  useEffect(() => {
    if (!socketRef.current) return;

    function onAttackOutput({ output }) {
      console.log('Received output:', output);
      if (terminalInstance.current) {
        const lines = output.toString().split('\n');
        lines.forEach(line => {
          if (line.trim()) {
            terminalInstance.current.writeln(line + '\r\n');
          }
        });
        terminalInstance.current.scrollToBottom();
      }
    }

    function onAttackComplete({ attackId, status }) {
      console.log('Attack completed:', { attackId, status });
      setIsAttacking(false);
      if (terminalInstance.current) {
        terminalInstance.current.writeln(`\r\nAttack completed with status: ${status}\r\n`);
      }
      loadAttackHistory();
    }

    function onSocketError(error) {
      console.error('Socket error:', error);
      setError('Connection error: ' + error.message);
      if (terminalInstance.current) {
        terminalInstance.current.writeln(`\r\nError: ${error.message}\r\n`);
      }
    }

    socketRef.current.on('attackOutput', onAttackOutput);
    socketRef.current.on('attackEnd', onAttackComplete);
    socketRef.current.on('error', onSocketError);

    return () => {
      if (socketRef.current) {
        socketRef.current.off('attackOutput', onAttackOutput);
        socketRef.current.off('attackEnd', onAttackComplete);
        socketRef.current.off('error', onSocketError);
      }
    };
  }, []);

  // Initialize terminal
  useEffect(() => {
    if (!terminalRef.current) return;

    console.log('Initializing terminal...');

    const terminal = new Terminal({
      theme: {
        background: '#0a0a0a',
        foreground: '#00ff00',
        cursor: '#00ff00'
      },
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Courier New',
      rows: 24,
      convertEol: true,
      scrollback: 10000,
      disableStdin: true
    });

    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);
    terminal.open(terminalRef.current);
    
    setTimeout(() => {
      if (fitAddon) {
        try {
          fitAddon.fit();
          terminal.writeln('Terminal initialized. Ready for attack output...\r\n');
          console.log('Terminal initialized successfully');
        } catch (e) {
          console.error('Error fitting terminal:', e);
        }
      }
    }, 100);

    terminalInstance.current = terminal;
    fitAddonRef.current = fitAddon;

    const handleResize = () => {
      if (fitAddonRef.current) {
        try {
          fitAddonRef.current.fit();
        } catch (e) {
          console.error('Error fitting terminal on resize:', e);
        }
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (terminalInstance.current) {
        terminalInstance.current.dispose();
        terminalInstance.current = null;
        fitAddonRef.current = null;
      }
    };
  }, [terminalRef.current, showGame]);

  // Load attack history on mount
  useEffect(() => {
    if (user?._id) {
      loadAttackHistory();
    }
  }, [user?._id]);

  const renderAttackHistory = () => {
    if (isLoading) {
      return <p className="text-gray-400">Loading attack history...</p>;
    }

    if (attackHistory.length === 0) {
      return <p className="text-gray-400">No attacks performed yet.</p>;
    }

    return (
      <div className="space-y-4">
        {attackHistory.map((attack) => (
          <div
            key={attack._id}
            className="rounded-lg bg-gray-900 p-4 space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className={`h-2 w-2 rounded-full ${
                  attack.status === 'completed' ? 'bg-green-500' : 
                  attack.status === 'failed' ? 'bg-red-500' : 
                  'bg-yellow-500'
                }`} />
                <h3 className="font-medium text-white">
                  {attack.attackType.toUpperCase()}
                </h3>
              </div>
              <span className="text-sm text-gray-400">
                {new Date(attack.timestamp).toLocaleString()}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-gray-400">Target: {attack.targetUrl}</p>
              <div className="bg-black rounded p-2">
                <p className="text-sm font-mono text-gray-300">$ {attack.command}</p>
              </div>
              {attack.output && (
                <div className="max-h-32 overflow-y-auto bg-black/50 rounded p-2">
                  <pre className="text-xs font-mono text-gray-300 whitespace-pre-wrap">
                    {attack.output}
                  </pre>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (showGame) {
    return (
      <div className="min-h-screen bg-hacker-dark p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <header className="mb-6">
            <h1 className="text-2xl font-bold text-hacker-green">
              {attackType === 'sqlmap' ? 'SQL Injection Attack' : 
               attackType === 'hydra' ? 'Brute Force Attack' : 
               'Port Scanning Attack'}
            </h1>
            <button 
              onClick={() => {
                setShowGame(false);
                if (terminalInstance.current) {
                  terminalInstance.current.clear();
                  terminalInstance.current.writeln('Terminal initialized. Ready for attack output...\r\n');
                }
              }}
              className="mt-2 text-gray-400 hover:text-white"
            >
              ← Back to Dashboard
            </button>
          </header>
          
          {attackType === 'sqlmap' ? (
            <SQLInjectionGame
              onComplete={handleGameComplete}
              userId={user._id}
              targetUrl={targetUrl}
            />
          ) : attackType === 'hydra' ? (
            <BruteForceGame
              onComplete={handleGameComplete}
              userId={user._id}
              targetUrl={targetUrl}
            />
          ) : (
            <NmapGame
              onComplete={handleGameComplete}
              userId={user._id}
              targetUrl={targetUrl}
            />
          )}

          <div 
            ref={terminalRef} 
            className="h-96 rounded-lg overflow-hidden bg-black border border-hacker-green/30"
            style={{ padding: '4px' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Left Panel - Attack Selection and History */}
        <div className="lg:w-1/3">
          <div className="bg-gray-800 p-4 rounded-lg mb-4">
            <h2 className="text-xl font-bold mb-4">Select Attack</h2>
            <select
              className="w-full bg-gray-700 text-white p-2 rounded-lg mb-4"
              onChange={(e) => {
                const attack = [...basicAttacks, ...advancedAttacks].find(
                  a => a.id === e.target.value
                );
                if (attack) handleAttackSelect(attack);
              }}
              value={selectedAttack?.id || ''}
            >
              <option value="">Choose an attack...</option>
              <optgroup label="Basic Attacks">
                {basicAttacks.map(attack => (
                  <option key={attack.id} value={attack.id}>
                    {attack.title}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Advanced Attacks">
                {advancedAttacks.map(attack => (
                  <option key={attack.id} value={attack.id}>
                    {attack.title}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Attack History */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Attack History</h2>
              <button
                onClick={loadAttackHistory}
                className="text-gray-400 hover:text-white"
                title="Refresh history"
              >
                🔄
              </button>
            </div>
            {renderAttackHistory()}
          </div>
        </div>

        {/* Right Panel - Game Area */}
        <div className="lg:w-2/3">
          {selectedAttack && (
            <div className="bg-gray-800 rounded-lg p-4">
              <h2 className="text-2xl font-bold mb-4">{selectedAttack.title}</h2>
              <p className="text-gray-400 mb-4">{selectedAttack.description}</p>
              {/* Basic attacks use getComponent, advanced use component */}
              {'getComponent' in selectedAttack
                ? selectedAttack.getComponent({ onComplete: handleGameComplete, userId: user._id })
                : selectedAttack.component}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttackerDashboard; 