import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Login from './components/Login';
import AttackerDashboard from './components/AttackerDashboard';
import VictimDashboard from './components/VictimDashboard';
import SQLInjectionGame from './components/SQLInjectionGame';
import BruteForceGame from './components/BruteForceGame';
import NmapGame from './components/NmapGame';
import AdvancedAttackGame from './components/AdvancedAttackGame';
import Analytics from './pages/Analytics';
// import CommandInjectionGame from './components/CommandInjectionGame';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  const games = [
    { id: 'nmap', title: 'Port Scanning', component: NmapGame },
    { id: 'sqli', title: 'SQL Injection', component: SQLInjectionGame },
    { id: 'bruteforce', title: 'Brute Force', component: BruteForceGame },
    // { id: 'cmdinjection', title: 'Command Injection', component: CommandInjectionGame },
    { id: 'advanced', title: 'Advanced Attack', component: AdvancedAttackGame },
  ];

  return (
    <Router>
      <div className="min-h-screen bg-hacker-dark text-white">
        <Routes>
          <Route 
            path="/" 
            element={
              user ? (
                user.role === 'attacker' ? (
                  <AttackerDashboard user={user} />
                ) : (
                  <VictimDashboard user={user} />
                )
              ) : (
                <Login onLogin={setUser} />
              )
            } 
          />
          <Route 
            path="/analytics" 
            element={user && user.role === 'victim' ? <Analytics /> : <Login onLogin={setUser} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
