import React, { useState } from 'react';

export default function ReverseShellDefenseGame({ attack, onDefend, onComplete }) {
  const [step, setStep] = useState(1);
  const [action, setAction] = useState('');
  const [feedback, setFeedback] = useState('');
  const [defenseComplete, setDefenseComplete] = useState(false);

  const handleAction = async (selectedAction) => {
    setAction(selectedAction);
    setFeedback('');
    
    if (onDefend && attack) {
      try {
        const result = await onDefend(selectedAction, attack);
        setFeedback(result?.message || 'Action sent.');
        if (result?.success) {
          setDefenseComplete(true);
        }
      } catch (error) {
        setFeedback('Defense action failed. Please try again.');
      }
    }
  };

  const handleComplete = () => {
    if (onComplete) {
      onComplete(attack);
    }
  };

  return (
    <div className="space-y-6 bg-hacker-light p-6 rounded-lg border border-hacker-green">
      <h2 className="text-2xl font-bold text-red-400 flex items-center gap-2">
        🚨 Reverse Shell Detected!
      </h2>
      <p className="text-gray-300">
        A reverse shell attack is in progress. Follow the steps below to detect and block the attack in real time.
      </p>

      {attack && (
        <div className="bg-black/70 p-3 rounded-lg">
          <h4 className="text-hacker-green font-semibold mb-2">Attack Details:</h4>
          <div className="text-sm text-gray-300">
            <p>Type: {attack.type || attack.attackType}</p>
            <p>Status: {attack.status}</p>
            <p>Time: {new Date(attack.timestamp).toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="bg-black/70 p-4 rounded-lg">
        <h3 className="text-hacker-green font-bold mb-2">
          Step {step}: {
            step === 1 ? 'Detect Suspicious Connection' : 
            step === 2 ? 'Identify Malicious Process' : 
            step === 3 ? 'Block the Attack' : 
            'Defense Complete'
          }
        </h3>
        
        {step === 1 && (
          <>
            <p className="mb-2 text-gray-300">
              Run <code className="bg-black px-2 py-1 rounded">netstat -antp</code> in the terminal below. 
              Look for suspicious connections (e.g., remote IP, bash process).
            </p>
            <iframe 
              src="http://localhost:7691" 
              title="Victim Terminal" 
              className="w-full h-64 rounded border border-hacker-green mb-4" 
            />
            <button 
              onClick={() => setStep(2)} 
              className="bg-hacker-green text-black px-4 py-2 rounded hover:bg-opacity-90"
            >
              Next: Identify Process
            </button>
          </>
        )}
        
        {step === 2 && (
          <>
            <p className="mb-2 text-gray-300">
              Run <code className="bg-black px-2 py-1 rounded">ps aux | grep bash</code> to find the malicious process.
            </p>
            <iframe 
              src="http://localhost:7691" 
              title="Victim Terminal" 
              className="w-full h-64 rounded border border-hacker-green mb-4" 
            />
            <button 
              onClick={() => setStep(3)} 
              className="bg-hacker-green text-black px-4 py-2 rounded hover:bg-opacity-90"
            >
              Next: Block Attack
            </button>
          </>
        )}
        
        {step === 3 && (
          <>
            <p className="mb-2 text-gray-300">Choose an action to block the reverse shell:</p>
            <div className="flex gap-4 mb-4">
              <button 
                onClick={() => handleAction('kill_process')} 
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Kill Process
              </button>
              <button 
                onClick={() => handleAction('block_ip')} 
                className="bg-yellow-500 text-black px-4 py-2 rounded hover:bg-yellow-600"
              >
                Block IP
              </button>
              <button 
                onClick={() => handleAction('restart_container')} 
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Restart Container
              </button>
            </div>
            {feedback && (
              <div className={`font-bold mb-2 p-2 rounded ${
                defenseComplete ? 'text-hacker-green bg-green-900/50' : 'text-yellow-400 bg-yellow-900/50'
              }`}>
                {feedback}
              </div>
            )}
            {defenseComplete && (
              <button 
                onClick={() => setStep(4)} 
                className="bg-hacker-green text-black px-4 py-2 rounded hover:bg-opacity-90"
              >
                Finish
              </button>
            )}
          </>
        )}
        
        {step === 4 && (
          <>
            <div className="text-hacker-green font-bold mb-4 p-4 bg-green-900/50 rounded">
              ✅ You have successfully blocked the reverse shell attack!
            </div>
            <button 
              onClick={handleComplete} 
              className="bg-hacker-green text-black px-4 py-2 rounded hover:bg-opacity-90"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
} 