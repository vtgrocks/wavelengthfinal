
"use client";

import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Target as TargetIcon } from "lucide-react";
import { useState } from "react";

type WavelengthProps = {
  target: number | null;
  guess: number;
  onGuessChange: (value: number) => void;
  phase: 'GIVING_CLUE' | 'GUESSING' | 'REVEAL' | 'NEW_ROUND';
  isClueGiver: boolean;
  isGuessingTeam: boolean;
  leftConcept: string;
  rightConcept: string;
};

const PointZone = ({ points, className }: { points: number, className?: string }) => (
  <div className={cn("flex h-full flex-col items-center justify-center text-white font-bold opacity-0 transition-opacity duration-500", className)}>
    <span>{points}</span>
  </div>
);

export function Wavelength({ target, guess, onGuessChange, phase, isClueGiver, isGuessingTeam, leftConcept, rightConcept }: WavelengthProps) {
  const [showTarget, setShowTarget] = useState(true);
  
  const isRevealView = phase === 'REVEAL';
  const shouldShowTargetForClueGiver = isClueGiver && showTarget;

  const targetPercentage = target !== null ? `${target}%` : '50%';
  const guessPercentage = `${guess}%`;

  const bullseyeWidth = 4; // %
  const threePointWidth = 10; // %
  const twoPointWidth = 18; // %

  return (
    <div className="w-full space-y-4">
      <div className="relative h-16 w-full rounded-lg bg-muted/50 shadow-inner overflow-hidden group">
        {/* Scoring zones for reveal */}
        <div 
          className="absolute top-0 h-full transition-all duration-500 ease-in-out" 
          style={{ 
            left: isRevealView && target !== null ? `${target - twoPointWidth / 2}%` : '50%',
            width: isRevealView ? `${twoPointWidth}%` : '0%',
            backgroundColor: 'hsl(var(--primary) / 0.3)',
          }}
        >
           <PointZone points={2} className={cn(isRevealView && 'opacity-100')} />
        </div>
        <div 
          className="absolute top-0 h-full transition-all duration-500 ease-in-out" 
          style={{ 
            left: isRevealView && target !== null ? `${target - threePointWidth / 2}%` : '50%',
            width: isRevealView ? `${threePointWidth}%` : '0%',
            backgroundColor: 'hsl(var(--primary) / 0.5)',
          }}
        >
          <PointZone points={3} className={cn(isRevealView && 'opacity-100 delay-100')} />
        </div>
        <div 
          className="absolute top-0 h-full bg-accent transition-all duration-500 ease-in-out" 
          style={{ 
            left: isRevealView && target !== null ? `${target - bullseyeWidth / 2}%` : '50%',
            width: isRevealView ? `${bullseyeWidth}%` : '0%',
          }}
        >
           <PointZone points={4} className={cn(isRevealView && 'opacity-100 delay-200')} />
        </div>
        
        {/* Target line for reveal */}
        {isRevealView && target !== null && (
          <div className="absolute top-0 h-full w-0.5 bg-white/80" style={{ left: targetPercentage }}>
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-background shadow">
              Target
            </div>
          </div>
        )}

        {/* Guess marker */}
        <div className="absolute top-0 h-full" style={{ left: guessPercentage }}>
            <div className="relative h-full w-1 bg-white rounded-full shadow-lg">
                <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-background shadow">
                    Guess
                </div>
            </div>
        </div>

        {/* Hidden Target Marker for clue giver */}
        {shouldShowTargetForClueGiver && target !== null && (
           <div className="absolute top-0 h-full w-1 bg-accent/80" style={{ left: targetPercentage }}>
             <TargetIcon className="absolute -top-6 left-1/2 -translate-x-1/2 h-5 w-5 text-accent" />
          </div>
        )}
      </div>

      <div className="relative">
        <Slider
          value={[guess]}
          onValueChange={(value) => onGuessChange(value[0])}
          max={100}
          step={1}
          disabled={phase !== 'GUESSING' || !isGuessingTeam}
          className={cn((phase !== 'GUESSING' || !isGuessingTeam) && 'opacity-50')}
        />
        {isClueGiver && (
          <button 
            onClick={() => setShowTarget(!showTarget)} 
            className="absolute right-0 -top-8 text-muted-foreground hover:text-foreground"
            aria-label={showTarget ? "Hide target" : "Show target"}
          >
            {showTarget ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      
      <div className="flex justify-between font-semibold text-lg px-1">
        <span className="text-left">{leftConcept}</span>
        <span className="text-right">{rightConcept}</span>
      </div>
    </div>
  );
}
