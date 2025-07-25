import React from 'react';

const BasicTerminal = ({ output }) => {
    return (
        <div className="bg-hacker-light rounded-lg p-4 font-mono text-white">
            <div className="flex items-center mb-2 text-gray-400">
                <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="ml-4">Output Terminal</span>
            </div>
            <div className="bg-black bg-opacity-50 p-3 rounded min-h-[100px] whitespace-pre-wrap">
                {output || (
                    <span className="text-gray-500">
                        Command output will appear here...
                    </span>
                )}
            </div>
        </div>
    );
};

export default BasicTerminal; 