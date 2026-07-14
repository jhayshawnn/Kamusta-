import React from 'react';
import { Wind } from 'lucide-react';

interface BreathingWidgetProps {
  isBreathing: boolean;
  breathingPhase: 'idle' | 'Inhale' | 'Hold' | 'Exhale' | 'HoldOut';
  breathingTimer: number;
  completedBreathingCycles: number;
  startBreathing: () => void;
  stopBreathing: () => void;
}

export default function BreathingWidget({
  isBreathing,
  breathingPhase,
  breathingTimer,
  completedBreathingCycles,
  startBreathing,
  stopBreathing
}: BreathingWidgetProps) {
  return (
    <div className="bg-brand-panel border border-brand-faint p-5 rounded-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-[8px] bg-brand-accent/25 text-brand-accent border border-brand-accent/30 px-1.5 py-0.5 font-bold tracking-widest">
            MODULE_01
          </span>
          <h3 className="font-display text-sm font-bold text-brand-ink mt-1">Box Breathing</h3>
        </div>
        <Wind className={`w-4 h-4 text-brand-accent ${isBreathing ? 'animate-pulse' : ''}`} />
      </div>

      <p className="text-[11px] text-brand-medium leading-relaxed">
        Use this box breathing cycle to down-regulate your autonomic pulse and adrenaline in 2 minutes. Used by elite rescue teams.
      </p>

      {/* Breathing oscillator box matches CSS: "OSCILLATOR ACTIVE" */}
      <div className="h-32 border border-dashed border-brand-faint flex flex-col items-center justify-center relative overflow-hidden bg-brand-bg/50">
        {isBreathing ? (
          <div className="text-center z-10 space-y-1">
            <div className="font-mono text-[9px] uppercase tracking-widest text-brand-accent animate-pulse">
              {breathingPhase} PHASE
            </div>
            <div className="font-display text-3xl font-black text-brand-ink">
              {breathingTimer}s
            </div>
            <div className="font-mono text-[8px] text-brand-medium">
              CYCLE {completedBreathingCycles + 1}
            </div>
          </div>
        ) : (
          <div className="text-center z-10 space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-wider text-brand-medium">
              OSCILLATOR STANDBY
            </div>
            <div className="font-mono text-[8px] text-brand-medium/50">
              PRESS START TO CYCLE
            </div>
          </div>
        )}
        {/* Pulsing visual circle inside oscillator box */}
        <div 
          className={`absolute rounded-full border-2 border-brand-accent/30 bg-brand-accent/5 transition-all duration-1000 ${
            isBreathing 
              ? (breathingPhase === 'Inhale' ? 'scale-[1.5] border-brand-accent' : 
                 breathingPhase === 'Hold' ? 'scale-[1.5] border-yellow-500 bg-yellow-500/5' : 
                 breathingPhase === 'Exhale' ? 'scale-100' : 'scale-100 border-indigo-500') 
              : 'scale-75'
          }`}
          style={{ width: '70px', height: '70px' }}
        />
      </div>

      <div className="font-mono text-[9px] text-brand-medium/95 leading-normal bg-brand-bg/60 p-2.5 border border-brand-faint/60 rounded-sm">
        <strong className="text-brand-accent font-bold">INTERVALS:</strong> 4s Inhale → 4s Hold → 4s Exhale → 4s Empty Hold.
      </div>

      <button
        onClick={isBreathing ? stopBreathing : startBreathing}
        className={`w-full py-2.5 font-display text-xs font-bold uppercase tracking-wider transition-all rounded-sm cursor-pointer ${
          isBreathing 
            ? 'bg-rose-900/40 border border-rose-800 text-rose-300 hover:bg-rose-900/60' 
            : 'bg-brand-accent text-white hover:bg-opacity-95'
        }`}
      >
        {isBreathing ? 'Stop & Recover' : 'Start Cycle'}
      </button>
    </div>
  );
}
