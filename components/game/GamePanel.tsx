
"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Play, Send, ArrowRight, Sparkles, Lightbulb, Target } from "lucide-react";
import { getClueAnalysis } from "@/app/actions";
import { Badge } from "../ui/badge";

type GamePanelProps = {
  phase: 'NEW_ROUND' | 'GIVING_CLUE' | 'GUESSING' | 'REVEAL';
  isPending: boolean;
  clue: string;
  clueGiver: { username: string };
  clueGiverTeam: 'teamA' | 'teamB';
  guessingTeam: 'teamA' | 'teamB';
  onClueSubmit: (clue: string) => void;
  onGuessSubmit: () => void;
  onNextRound: () => void;
  pointsAwarded: number;
  isBullseye: boolean;
  isClueGiver: boolean;
  isGuessingTeam: boolean;
};

const TeamBadge = ({ team }: { team: 'teamA' | 'teamB' }) => (
  <Badge variant={team === 'teamA' ? 'secondary' : 'destructive'} className={team === 'teamA' ? 'bg-blue-500/20 text-blue-300' : 'bg-red-500/20 text-red-300'}>
    {team === 'teamA' ? "Team A" : "Team B"}
  </Badge>
);

export function GamePanel({ phase, isPending, clue, clueGiver, clueGiverTeam, guessingTeam, onClueSubmit, onGuessSubmit, onNextRound, pointsAwarded, isBullseye, isClueGiver, isGuessingTeam }: GamePanelProps) {
  const [clueInput, setClueInput] = useState("");
  const [clueError, setClueError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{ words?: string, error?: string } | null>(null);
  const [analysisPending, startAnalysisTransition] = useTransition();

  const handleClueSubmit = () => {
    if (clueInput.trim()) {
      onClueSubmit(clueInput);
      startAnalysisTransition(async () => {
        const result = await getClueAnalysis(clueInput);
        setAnalysis(result);
      });
    } else {
        setClueError("Clue cannot be empty.");
    }
  };

  const renderContent = () => {
    switch (phase) {
      case 'NEW_ROUND':
         return (
          <div className="text-center">
            <CardTitle>Starting New Round...</CardTitle>
            <Loader2 className="mx-auto mt-4 h-8 w-8 animate-spin text-primary" />
          </div>
        );
      case 'GIVING_CLUE':
        return (
          <div className="text-center">
            <div className="flex justify-center items-center gap-2 mb-2">
                <CardTitle>{clueGiver.username}'s Turn ({<TeamBadge team={clueGiverTeam} />})</CardTitle>
            </div>
            <CardDescription className="mb-4">Give a clue to help your team guess the target.</CardDescription>
            {isClueGiver ? (
                <div className="flex w-full max-w-sm items-center space-x-2 mx-auto">
                    <Input 
                        type="text" 
                        placeholder="Enter your clue..." 
                        value={clueInput} 
                        onChange={(e) => { setClueInput(e.target.value); setClueError(null); }}
                        onKeyDown={(e) => e.key === 'Enter' && handleClueSubmit()}
                        disabled={isPending}
                    />
                    <Button onClick={handleClueSubmit} disabled={isPending}>
                        <Send />
                    </Button>
                </div>
            ) : (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="animate-spin h-5 w-5" />
                    Waiting for clue...
                </div>
            )}
            {clueError && <p className="text-destructive text-sm mt-2">{clueError}</p>}
          </div>
        );
      case 'GUESSING':
        return (
          <div className="text-center">
             <div className="flex justify-center items-center gap-2 mb-2">
                <CardTitle>Time to Guess, </CardTitle> <TeamBadge team={guessingTeam} />
            </div>
            <CardDescription className="mb-4">Use the clue to pinpoint the location on the wavelength.</CardDescription>
            <blockquote className="my-4 border-l-4 border-accent pl-4 italic text-lg">"{clue}"</blockquote>
            {isGuessingTeam ? (
                <Button size="lg" onClick={onGuessSubmit} disabled={isPending}>
                    <Target />
                    Submit Guess
                </Button>
            ) : (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="animate-spin h-5 w-5" />
                     Waiting for {guessingTeam === 'teamA' ? 'Team A' : 'Team B'} to guess...
                </div>
            )}
          </div>
        );
      case 'REVEAL':
        return (
          <div className="text-center">
            <CardTitle className="flex justify-center items-center gap-2">
              {isBullseye ? "Bullseye!" : "Results In!"} {isBullseye && <Sparkles className="text-accent" />}
            </CardTitle>
            <CardDescription className="mt-2 mb-4">
              <TeamBadge team={guessingTeam} /> scored <span className="font-bold text-accent">{pointsAwarded}</span> points!
            </CardDescription>

            {analysis && (
                <div className="my-6">
                    <h3 className="flex justify-center items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground"><Lightbulb size={16}/> AI Clue Analysis</h3>
                    {analysis.words && <p className="text-sm mt-2 italic">"{analysis.words}"</p>}
                    {analysis.error && <p className="text-sm mt-2 text-destructive">{analysis.error}</p>}
                </div>
            )}
            
            <Button size="lg" onClick={onNextRound} disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : <ArrowRight />}
              Next Round
            </Button>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        {renderContent()}
      </CardContent>
    </Card>
  );
}
