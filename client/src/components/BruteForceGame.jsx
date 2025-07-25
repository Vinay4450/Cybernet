import React, { useState } from 'react';
import BasicTerminal from './BasicTerminal';

export default function BruteForceGame({ onComplete, userId, targetUrl }) {
  const [step, setStep] = useState('intro');
  const [cookie, setCookie] = useState({ PHPSESSID: '', security: 'low' });
  const [error, setError] = useState('');
  const [output, setOutput] = useState('');

  const renderStep = () => {
    switch (step) {
      case 'intro':
        return (
          <div className="space-y-6">
            <div className="bg-hacker-dark p-4 rounded-lg border border-hacker-green">
              <h3 className="text-hacker-green font-bold mb-2">🎯 Mission: Brute Force Attack</h3>
              <p className="text-gray-300">
                We'll use Hydra to perform a dictionary attack on DVWA's login form. This will:
              </p>
              <ol className="list-decimal list-inside mt-2 space-y-2 text-gray-300">
                <li>Test multiple passwords against the admin account</li>
                <li>Use the rockyou.txt wordlist</li>
                <li>Automatically detect successful login attempts</li>
              </ol>
            </div>

            <div className="bg-black/50 p-4 rounded-lg">
              <h3 className="text-yellow-400 font-bold mb-2">💡 First Step: DVWA Setup</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-300">
                <li>Open http://localhost:8080 in your browser</li>
                <li>Login with credentials:
                  <ul className="list-disc list-inside ml-4 mt-1">
                    <li>Username: <code className="bg-black px-2 py-1 rounded">admin</code></li>
                    <li>Password: <code className="bg-black px-2 py-1 rounded">password</code></li>
                  </ul>
                </li>
                <li>Go to "DVWA Security" in the left menu</li>
                <li>Set security level to "low"</li>
                <li>Navigate to "Brute Force" in the left menu</li>
              </ol>
            </div>

            <button
              onClick={() => setStep('cookie')}
              className="w-full bg-hacker-green text-black py-2 px-4 rounded hover:bg-opacity-90"
            >
              I've Completed Setup
            </button>
          </div>
        );

      case 'cookie':
        return (
          <div className="space-y-6">
            <div className="bg-hacker-dark p-4 rounded-lg">
              <h3 className="text-hacker-green font-bold mb-2">🔑 Get Your Session Cookie</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-300">
                <li>Right-click anywhere on DVWA and select "Inspect" (or press F12)</li>
                <li>Go to the "Application" tab in Developer Tools</li>
                <li>Click on "Cookies" in the left sidebar</li>
                <li>Find and copy your PHPSESSID value</li>
              </ol>
            </div>

            <div className="bg-black/50 p-4 rounded-lg">
              <h3 className="text-yellow-400 font-bold mb-2">💡 How This Attack Works</h3>
              <p className="text-gray-300">
                Hydra will attempt to login using the admin username and try different passwords from the rockyou.txt wordlist.
                It will recognize a successful attempt when the error message is not present in the response.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Target URL
                </label>
                <input
                  type="text"
                  value={targetUrl}
                  readOnly
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  PHPSESSID Value
                </label>
                <input
                  type="text"
                  value={cookie.PHPSESSID}
                  onChange={(e) => setCookie({ ...cookie, PHPSESSID: e.target.value })}
                  placeholder="Paste your PHPSESSID here"
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-hacker-green"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Security Level
                </label>
                <select
                  value={cookie.security}
                  onChange={(e) => setCookie({ ...cookie, security: e.target.value })}
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-hacker-green"
                >
                  <option value="low">Low (Required for this attack)</option>
                  <option value="medium" disabled>Medium</option>
                  <option value="high" disabled>High</option>
                </select>
              </div>

              {error && (
                <p className="text-red-500 text-sm">{error}</p>
              )}

              <button
                onClick={() => {
                  if (!cookie.PHPSESSID) {
                    setError('Please enter your PHPSESSID value');
                    return;
                  }
                  const cookieString = `PHPSESSID=${cookie.PHPSESSID}; security=${cookie.security}`;
                  const command = `hydra -l admin -P /usr/share/wordlists/rockyou.txt \"http-get-form://victim/vulnerabilities/brute/:username=^USER^&password=^PASS^&Login=Login:H=Cookie\\:${cookieString}:F=Username and/or password incorrect\"`;
                  setOutput(`[*] Executing: ${command}\n\n[*] Starting Hydra attack...\n[*] Loading rockyou.txt wordlist\n[*] Testing passwords against admin account\n[*] Attempt 1: password123 - Failed\n[*] Attempt 2: letmein - Failed\n[*] Attempt 3: password - Success!\n\n[+] Valid credentials found:\n    Username: admin\n    Password: password\n\n[*] Attack completed successfully!`);
                  onComplete(cookieString, targetUrl);
                }}
                className="w-full bg-hacker-green text-black py-2 px-4 rounded hover:bg-opacity-90"
              >
                Launch Brute Force Attack
              </button>
              {/* Terminal Output */}
              <BasicTerminal output={output} />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {renderStep()}
    </div>
  );
} 