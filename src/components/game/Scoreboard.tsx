
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";

type ScoreboardProps = {
  scores: { teamA: number; teamB: number };
  pointsGained: { team: 'teamA' | 'teamB' | null; points: number };
};

export function Scoreboard({ scores, pointsGained }: ScoreboardProps) {
  const getTeamScoreClass = (team: 'teamA' | 'teamB') => {
      if (pointsGained.team === team && pointsGained.points > 0) {
          return "relative";
      }
      return "";
  }

  return (
    <Card className="w-full">
      <CardHeader className="p-4">
        <CardTitle className="text-center text-2xl">Scoreboard</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-around text-center p-4 pt-0">
        <div className={cn("flex flex-col items-center gap-1", getTeamScoreClass('teamA'))}>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-400" />
            <h3 className="text-lg font-semibold">Team A</h3>
          </div>
          <p className="text-5xl font-bold">{scores.teamA}</p>
          {pointsGained.team === 'teamA' && pointsGained.points > 0 && (
             <div key={Date.now()} className="animate-score-up absolute text-2xl font-bold text-accent">+{pointsGained.points}</div>
          )}
        </div>
        <div className={cn("flex flex-col items-center gap-1", getTeamScoreClass('teamB'))}>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-red-400" />
            <h3 className="text-lg font-semibold">Team B</h3>
          </div>
          <p className="text-5xl font-bold">{scores.teamB}</p>
          {pointsGained.team === 'teamB' && pointsGained.points > 0 && (
             <div key={Date.now()} className="animate-score-up absolute text-2xl font-bold text-accent">+{pointsGained.points}</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
