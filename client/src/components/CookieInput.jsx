import React, { useState } from 'react';

export default function CookieInput({ onSubmit }) {
  const [phpsessid, setPhpsessid] = useState('');
  const [securityLevel, setSecurityLevel] = useState('low');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate PHPSESSID
    if (!phpsessid.trim()) {
      setError('Please enter your PHPSESSID value');
      return;
    }

    // Format cookie string for SQLMap
    const cookieString = `PHPSESSID=${phpsessid}; security=${securityLevel}`;
    onSubmit(cookieString);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">
          PHPSESSID Value
        </label>
        <input
          type="text"
          value={phpsessid}
          onChange={(e) => setPhpsessid(e.target.value)}
          placeholder="Enter your PHPSESSID value"
          className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-hacker-green"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">
          Security Level
        </label>
        <select
          value={securityLevel}
          onChange={(e) => setSecurityLevel(e.target.value)}
          className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-hacker-green"
        >
          <option value="low">Low (Required for this mission)</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      <button
        type="submit"
        className="w-full bg-hacker-green text-black font-medium py-2 px-4 rounded hover:bg-opacity-90 transition-colors"
      >
        Submit Cookie
      </button>

      <div className="mt-4 bg-black/50 p-4 rounded-lg">
        <h4 className="text-yellow-400 text-sm font-bold mb-2">💡 How to find PHPSESSID?</h4>
        <ol className="text-sm space-y-1 text-gray-300 list-decimal list-inside">
          <li>Open Developer Tools (F12)</li>
          <li>Go to Application tab</li>
          <li>Click on Cookies under Storage</li>
          <li>Find PHPSESSID value</li>
        </ol>
      </div>
    </form>
  );
} 