import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('xyz');
  const [role, setRole] = useState('attacker');
  const [error, setError] = useState('')
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API_URL}/users/auth`, {
        username,
        role
      });
      onLogin(data);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hacker-dark p-4">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-hacker-light p-6 shadow-xl">
        <div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-hacker-green">
            CyberNet Login
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            Choose your role and begin the simulation
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="username" className="sr-only">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="relative block w-full rounded-md border-0 bg-hacker-dark p-2 text-white placeholder-gray-500 focus:ring-2 focus:ring-hacker-green"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="role" className="sr-only">
                Role
              </label>
              <select
                id="role"
                name="role"
                className="relative block w-full rounded-md border-0 bg-hacker-dark p-2 text-white focus:ring-2 focus:ring-hacker-green"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="attacker">Attacker</option>
                <option value="victim">Victim</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="text-center text-red-500">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              className="group relative flex w-full justify-center rounded-md bg-hacker-green px-3 py-2 text-sm font-semibold text-black hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2"
            >
              Enter Simulation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 