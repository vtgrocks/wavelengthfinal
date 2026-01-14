
"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import { useParams } from 'next/navigation';
import { Scoreboard } from "./Scoreboard";
import { Wavelength } from "./Wavelength";
import { GamePanel } from "./GamePanel";
import { getNewTarget } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "../ui/card";
import genres from '@/lib/genres.json';
import { useLocalState } from "@/lib/local-state-provider";
import { roomAPI } from "@/lib/api-client";
import { roundStorage, Round, Room } from "@/lib/local-storage";
import { Loader2 } from "lucide-react";

type GamePhase = 'NEW_ROUND' | 'GIVING_CLUE' | 'GUESSING' | 'REVEAL';
type Team = 'teamA' | 'teamB';

export default function GameBoard() {
  const params = useParams();
  const roomId = params.roomId as string;
  const { user, getRounds, updateRound } = useLocalState();
  const [room, setRoom] = useState<Room | null>(null);

  const rounds = getRounds(roomId) || [];
  const currentRound = rounds[0];

  // Fetch room from API
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const fetchedRoom = await roomAPI.getRoom(roomId);
        if (fetchedRoom) {
          setRoom(fetchedRoom);
        }
      } catch (error) {
        console.error('Error fetching room:', error);
      }
    };

    if (roomId) {
      fetchRoom();
      // Poll for updates every 2 seconds
      const interval = setInterval(fetchRoom, 2000);
      return () => clearInterval(interval);
    }
  }, [roomId]);

  const [guess, setGuess] = useState(50);
  const [pointsGained, setPointsGained] = useState({ team: null as Team | null, points: 0 });
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const isClueGiver = currentRound?.clueGiverId === user?.id;
  const isGuessingTeam = currentRound?.guessingTeam && room?.teams[currentRound.guessingTeam]?.includes(user?.id || '');
  const phase: GamePhase | undefined = currentRound?.phase as GamePhase;

  const handleNewRound = useCallback(() => {
    if (!room) return;
    const nextRoundNumber = (currentRound?.roundNumber || 0) + 1;
    if (nextRoundNumber > room.numberOfRounds) {
        roomAPI.updateRoom(roomId, { gameState: 'finished' });
        return;
    }

    const newClueGiverTeam = currentRound?.guessingTeam || 'teamA';
    const newGuessingTeam = newClueGiverTeam === 'teamA' ? 'teamB' : 'teamA';
    const clueGiverId = room.teams[newClueGiverTeam][(nextRoundNumber -1) % room.teams[newClueGiverTeam].length];

    startTransition(async () => {
      const { data, error } = await getNewTarget();
      if (error) {
        toast({ title: 'AI Error', description: error, variant: 'destructive' });
      }
      if(data !== undefined) {
        const roundId = roundStorage.generateRoundId();
        const newRound: Round = {
            id: roundId,
            roomId: roomId,
            roundNumber: nextRoundNumber,
            phase: 'GIVING_CLUE',
            target: data,
            clueGiverId: clueGiverId,
            guessingTeam: newGuessingTeam,
            cluePhrase: '',
            guess: null,
            createdAt: Date.now(),
        };
        updateRound(roomId, newRound);
        setGuess(50);
        setPointsGained({ team: null, points: 0 });
      } else {
        toast({ title: 'Game Error', description: 'Could not start a new round.', variant: 'destructive' });
      }
    });
  }, [room, currentRound, roomId, updateRoom, updateRound, toast]);

  useEffect(() => {
    // start first round
    if (room && room.gameState === 'playing' && !rounds?.length) {
      handleNewRound();
    }
  }, [room, rounds, handleNewRound]);

  const handleClueSubmit = (submittedClue: string) => {
    if (!currentRound || !room) return;
    const updatedRound: Round = {
      ...currentRound,
      cluePhrase: submittedClue,
      phase: 'GUESSING',
    };
    updateRound(roomId, updatedRound);
  };

  const handleGuessSubmit = () => {
    if (!currentRound || !room) return;

    const difference = Math.abs(currentRound.target - guess);
    let points = 0;
    if (difference <= 2) points = 4;
    else if (difference <= 5) points = 3;
    else if (difference <= 9) points = 2;

    const newScores = { ...room.scores, [currentRound.guessingTeam]: room.scores[currentRound.guessingTeam] + points };
    
    const updatedRound: Round = {
      ...currentRound,
      guess: guess,
      phase: 'REVEAL',
    };
    updateRound(roomId, updatedRound);
    roomAPI.updateRoom(roomId, { scores: newScores });
    setPointsGained({ team: currentRound.guessingTeam, points });
  };
  
  if (!room || !currentRound || !phase) {
    return <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  }

  const clueGiver = room.users[currentRound.clueGiverId] || { id: currentRound.clueGiverId, username: 'Unknown' };
  const clueGiverTeam = currentRound.guessingTeam === 'teamA' ? 'teamB' : 'teamA';
  
  // Use concept stored in round or random one based on round number
  const concept = genres.genres[(currentRound.roundNumber - 1) % genres.genres.length] || genres.genres[0];

  return (
    <div className="container mx-auto py-8 px-4">
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <Scoreboard scores={room.scores} pointsGained={pointsGained} />

      <Card>
        <CardContent className="p-4 md:p-6">
            <Wavelength
              target={currentRound.target}
              guess={phase === 'REVEAL' ? (currentRound.guess || guess) : guess}
              onGuessChange={setGuess}
              phase={phase}
              isClueGiver={isClueGiver}
              isGuessingTeam={isGuessingTeam}
              leftConcept={concept.left}
              rightConcept={concept.right}
            />
        </CardContent>
      </Card>
      
      <GamePanel
        phase={phase}
        isPending={isPending}
        clue={currentRound.cluePhrase}
        clueGiver={clueGiver}
        clueGiverTeam={clueGiverTeam}
        guessingTeam={currentRound.guessingTeam}
        onClueSubmit={handleClueSubmit}
        onGuessSubmit={handleGuessSubmit}
        onNextRound={handleNewRound}
        pointsAwarded={pointsGained.points}
        isBullseye={currentRound.target !== null && currentRound.guess !== null && Math.abs(currentRound.target - currentRound.guess) <= 2}
        isClueGiver={isClueGiver}
        isGuessingTeam={isGuessingTeam}
      />
    </div>
    </div>
  );
}
