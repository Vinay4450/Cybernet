import React, { useState } from 'react';
import BasicTerminal from './BasicTerminal';

export default function SQLInjectionGame({ onComplete, userId, targetUrl }) {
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
              <h3 className="text-hacker-green font-bold mb-2">🎯 Mission: SQL Injection Attack</h3>
              <p className="text-gray-300">
                To perform a successful SQL injection attack on DVWA, we need to:
              </p>
              <ol className="list-decimal list-inside mt-2 space-y-2 text-gray-300">
                <li>Access DVWA and set up the environment</li>
                <li>Get the authentication cookie</li>
                <li>Launch the automated SQLMap attack</li>
              </ol>
            </div>

            <div className="bg-black/50 p-4 rounded-lg">
              <h3 className="text-yellow-400 font-bold mb-2">💡 First Step: DVWA Setup</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-300">
                <li>Open http://localhost:8080 in your browser (Note: We use victim:80 internally, but access via localhost:8080 in your browser)</li>
                <li>Login with credentials:
                  <ul className="list-disc list-inside ml-4 mt-1">
                    <li>Username: <code className="bg-black px-2 py-1 rounded">admin</code></li>
                    <li>Password: <code className="bg-black px-2 py-1 rounded">password</code></li>
                  </ul>
                </li>
                <li>Go to "DVWA Security" in the left menu</li>
                <li>Set security level to "low"</li>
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
              <h3 className="text-yellow-400 font-bold mb-2">💡 Why Do We Need This?</h3>
              <p className="text-gray-300">
                The PHPSESSID cookie proves to DVWA that we're authenticated. Without it, 
                SQLMap won't be able to access the vulnerable pages we want to test.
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
                  const command = `sqlmap -u \"http://victim/vulnerabilities/sqli/?id=1&Submit=Submit\" --cookie=\"${cookieString}\" --batch --dump`;
                  setOutput(`[*] Executing: ${command}\n\n[*] Starting SQLMap attack...\n[*] Testing for SQL injection vulnerabilities\n[*] Analyzing responses...\n[+] Found injectable parameter: id\n[+] Dumping database tables...\n\nDatabase: dvwa\nTable: users\n[DATA RETRIEVED]\n+----+------------+---------------------------------------------+\n| id | user     | password                                    |\n+----+------------+---------------------------------------------+\n| 1  | admin     | 5f4dcc3b5aa765d61d8327deb882cf99 (password)|\n| 2  | gordonb   | e99a18c428cb38d5f260853678922e03 (abc123)  |\n| 3  | 1337      | 8d3533d75ae2c3966d7e0d4fcc69216b (charley) |\n| 4  | pablo     | 0d107d09f5bbe40cade3de5c71e9e9b7 (letmein) |\n| 5  | smithy    | 5f4dcc3b5aa765d61d8327deb882cf99 (password)|\n+----+------------+---------------------------------------------+\n\n[*] Attack completed successfully!`);
                  onComplete(cookieString, targetUrl);
                }}
                className="w-full bg-hacker-green text-black py-2 px-4 rounded hover:bg-opacity-90"
              >
                Launch SQL Injection Attack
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