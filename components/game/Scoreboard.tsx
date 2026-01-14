import React from "react";

type Team = "teamA" | "teamB";

interface ScoreboardProps {
  scores: { [key: string]: number } | undefined;
  pointsGained: { team: Team | null; points: number };
}

export function Scoreboard({ scores, pointsGained }: ScoreboardProps) {
  const teamAScore = scores?.teamA ?? 0;
  const teamBScore = scores?.teamB ?? 0;

  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-md shadow-sm">
      <div className="flex flex-col items-start">
        <div className="text-sm text-muted-foreground">Team A</div>
        <div className="text-2xl font-semibold">{teamAScore}</div>
        {pointsGained.team === "teamA" && pointsGained.points > 0 && (
          <div className="text-sm text-green-600">+{pointsGained.points}</div>
        )}
      </div>

      <div className="text-lg font-medium">Scores</div>

      <div className="flex flex-col items-end">
        <div className="text-sm text-muted-foreground">Team B</div>
        <div className="text-2xl font-semibold">{teamBScore}</div>
        {pointsGained.team === "teamB" && pointsGained.points > 0 && (
          <div className="text-sm text-green-600">+{pointsGained.points}</div>
        )}
      </div>
    </div>
  );
}