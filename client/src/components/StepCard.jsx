import React, { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const StepCard = ({ step, isActive, isCompleted, onComplete, commandOutput, onHint, hint, hintsAvailable }) => {
    const [showCommand, setShowCommand] = useState(false);

    const getTerminalInstruction = (stepOrder) => {
        switch (stepOrder) {
            case 1:
            case 2:
                return "Execute in Terminal 1 or 2";
            case 3:
                return "Execute in Terminal 1 (Keep this terminal open!)";
            case 4:
                return "Execute in Terminal 2 while keeping Terminal 1 running";
            default:
                return "";
        }
    };

    return (
        <div className={`p-4 rounded-lg ${
            isActive ? 'bg-blue-900' : 
            isCompleted ? 'bg-green-900' : 
            'bg-gray-700'
        }`}>
            <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-white">
                    Step {step.order}: {step.title}
                </h3>
                <span className={`text-sm font-medium px-2 py-1 rounded ${
                    isCompleted ? 'bg-green-500' : 
                    isActive ? 'bg-blue-500' : 
                    'bg-gray-500'
                } text-white`}>
                    {isCompleted ? 'Completed' : isActive ? 'Current' : 'Pending'}
                </span>
            </div>
            
            <p className="text-gray-300 mb-2">{step.description}</p>
            
            <div className="bg-black bg-opacity-50 p-2 rounded mb-2">
                <p className="font-mono text-yellow-400">{getTerminalInstruction(step.order)}</p>
                <div className="flex items-center justify-between mt-2">
                    <button
                        onClick={() => setShowCommand(!showCommand)}
                        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                        {showCommand ? <FaEyeSlash /> : <FaEye />}
                        <span>{showCommand ? 'Hide Command' : 'Show Command'}</span>
                    </button>
                    {showCommand && (
                        <p className="font-mono text-green-400">
                            {step.expectedCommand}
                        </p>
                    )}
                </div>
            </div>

            {isActive && (
                <div className="mt-4 flex gap-2">
                    <button
                        onClick={onComplete}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-white"
                    >
                        Execute
                    </button>
                    <button
                        onClick={onHint}
                        className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded font-semibold text-white"
                        disabled={hintsAvailable <= 0}
                    >
                        Hint
                    </button>
                </div>
            )}

            {isActive && hint && (
                <div className="mt-2 p-2 bg-yellow-900 text-yellow-200 rounded">
                    <strong>Hint:</strong> {hint}
                </div>
            )}

            {isActive && commandOutput && (
                <div className="mt-2 p-2 bg-black bg-opacity-50 rounded">
                    <pre className="text-green-400 font-mono whitespace-pre-wrap">
                        {commandOutput}
                    </pre>
                </div>
            )}
        </div>
    );
};

export default StepCard; 