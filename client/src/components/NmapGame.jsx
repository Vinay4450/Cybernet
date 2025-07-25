import React, { useState } from 'react';
import BasicTerminal from './BasicTerminal';

export default function NmapGame({ onComplete, userId, targetUrl }) {
  const [step, setStep] = useState('intro');
  const [output, setOutput] = useState('');

  const renderStep = () => {
    switch (step) {
      case 'intro':
        return (
          <div className="space-y-6">
            <div className="bg-hacker-dark p-4 rounded-lg border border-hacker-green">
              <h3 className="text-hacker-green font-bold mb-2">🎯 Mission: Port Scanning</h3>
              <p className="text-gray-300">
                We'll use Nmap to scan the target system for open ports and services. This will:
              </p>
              <ol className="list-decimal list-inside mt-2 space-y-2 text-gray-300">
                <li>Scan all ports (1-65535)</li>
                <li>Detect service versions</li>
                <li>Identify potential vulnerabilities</li>
              </ol>
            </div>

            <div className="bg-black/50 p-4 rounded-lg">
              <h3 className="text-yellow-400 font-bold mb-2">💡 Understanding Port Scanning</h3>
              <p className="text-gray-300">
                Port scanning is a crucial first step in penetration testing. It helps identify:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-2 text-gray-300">
                <li>Open ports that could be potential entry points</li>
                <li>Services running on those ports</li>
                <li>Possible vulnerabilities based on service versions</li>
              </ul>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Target
              </label>
              <input
                type="text"
                value={targetUrl}
                readOnly
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              />
            </div>

            <button
              onClick={() => {
                const command = `nmap -sV -p- ${targetUrl}`;
                setOutput(`[*] Executing: ${command}\n\nStarting Nmap 7.94 ( https://nmap.org ) at 2024-03-19 12:00 UTC\nNmap scan report for victim\nHost is up (0.00042s latency).\nNot shown: 65533 closed tcp ports (reset)\n\nPORT   STATE SERVICE VERSION\n80/tcp open  http    Apache httpd 2.4.25 ((Debian))\n|_http-server-header: Apache/2.4.25 (Debian)\n|_http-title: DVWA - Login\n443/tcp open  ssl/http Apache httpd 2.4.25 ((Debian))\n|_http-server-header: Apache/2.4.25 (Debian)\n|_http-title: DVWA - Login\n| ssl-cert: Subject: commonName=victim\n| Not valid before: 2024-03-19T11:00:00\n|_Not valid after:  2025-03-19T11:00:00\n\nService detection performed. Scan completed -- 2 IP addresses (1 host up) scanned in 15.32 seconds`);
                onComplete(null , targetUrl);
              }}
              className="w-full bg-hacker-green text-black py-2 px-4 rounded hover:bg-opacity-90"
            >
              Launch Port Scan
            </button>
            {/* Terminal Output */}
            <BasicTerminal output={output} />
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