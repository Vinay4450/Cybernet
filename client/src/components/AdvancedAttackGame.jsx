import React, { useState, useEffect } from 'react';
import api from '../api/config';
import StepCard from './StepCard';

const AdvancedAttackGame = ({ userId, attackType }) => {
    const [attackId, setAttackId] = useState(null);
    const [currentStep, setCurrentStep] = useState(1);
    const [steps, setSteps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [commandOutput, setCommandOutput] = useState('');
    const [hint, setHint] = useState('');
    const [hintsAvailable, setHintsAvailable] = useState(3);

    useEffect(() => {
        startAttack();
        // eslint-disable-next-line
    }, [attackType]);

    // Start a new advanced attack session and get attackId
    const startAttack = async () => {
        setLoading(true);
        setError(null);
        setHint('');
        try {
            const res = await api.post('/api/advanced-attacks/start', {
                userId,
                attackType
            });
            setAttackId(res.data.attackId);
            setCurrentStep(res.data.currentStep + 1); // steps are 1-indexed in UI
            setSteps(res.data.step ? [res.data.step, ...(res.data.steps || []).slice(1)] : res.data.steps || []);
            setLoading(false);
        } catch (err) {
            setError('Failed to start attack session');
            setLoading(false);
        }
    };

    const handleStepCompletion = async (stepNumber) => {
        try {
            await api.post('/api/advanced-attacks/progress', {
                userId,
                attackType,
                stepNumber
            });
            setCurrentStep(stepNumber + 1);
            setHint('');
        } catch (err) {
            setError('Failed to update progress');
        }
    };

    const handleHint = async () => {
        if (!attackId) {
            setHint('No attack session found.');
            return;
        }
        try {
            const attack = await api.post('/api/advanced-attacks/hint', {
                attackId
            });
            setHint(attack.data.hint);
            setHintsAvailable(attack.data.hintsAvailable);
        } catch (err) {
            setHint('No hints available or error fetching hint.');
        }
    };

    if (loading) return <div className="p-4 text-white">Loading...</div>;
    if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

    return (
        <div className="flex flex-col h-full">
            {/* Attacker Terminals */}
            <div className="grid grid-cols-1 gap-4 mb-4">
                <div className="w-full">
                    <h3 className="text-lg font-bold mb-2 text-white">Terminal 1 (Listener)</h3>
                    <div className="bg-hacker-light rounded-lg p-2 h-64">
                        <iframe
                            src="http://localhost:7690"
                            className="w-full h-full"
                            title="Attacker Terminal 1"
                        />
                    </div>
                </div>
                <div className="w-full">
                    <h3 className="text-lg font-bold mb-2 text-white">Terminal 2 (Payload)</h3>
                    <div className="bg-hacker-light rounded-lg p-2 h-64">
                        <iframe
                            src="http://localhost:7690"
                            className="w-full h-full"
                            title="Attacker Terminal 2"
                        />
                    </div>
                </div>
            </div>

            {/* Steps Section */}
            <div className="bg-gray-800 p-4 rounded-lg">
                <h2 className="text-xl font-bold mb-4 text-white">Attack Steps</h2>
                <div className="space-y-4">
                    {steps.map((step) => (
                        <StepCard
                            key={step.order}
                            step={step}
                            isActive={step.order === currentStep}
                            isCompleted={step.order < currentStep}
                            onComplete={() => handleStepCompletion(step.order)}
                            commandOutput={commandOutput}
                            onHint={handleHint}
                            hint={hint}
                            hintsAvailable={hintsAvailable}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdvancedAttackGame; 