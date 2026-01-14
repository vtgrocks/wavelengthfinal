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
import { useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { useCollection } from "@/firebase/firestore/use-collection";
import { useDoc } from "@/firebase/firestore/use-doc";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Loader2 } from "lucide-react";

type GamePhase = 'NEW_ROUND' | 'GIVING_CLUE' | 'GUESSING' | 'REVEAL';
type Team = 'teamA' | 'teamB';

export default function GameBoard() {
  const params = useParams();
  const roomId = params.roomId as string;
  const { firestore, user } = useFirebase();

  const roomRef = useMemoFirebase(() => firestore && roomId ? doc(firestore, 'rooms', roomId) : null, [firestore, roomId]);
  const { data: room } = useDoc(roomRef);

  const roundsRef = useMemoFirebase(() => roomRef ? collection(roomRef, 'rounds') : null, [roomRef]);
  const roundsQuery = useMemoFirebase(() => roundsRef ? query(roundsRef, orderBy('roundNumber', 'desc')) : null, [roundsRef]);
  const { data: rounds } = useCollection(roundsQuery);
  const currentRound = rounds?.[0];

  const [guess, setGuess] = useState(50);
  const [pointsGained, setPointsGained] = useState({ team: null as Team | null, points: 0 });
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const isClueGiver = currentRound?.clueGiverId === user?.uid;
  const isGuessingTeam = currentRound?.guessingTeam && room?.teams[currentRound.guessingTeam]?.includes(user?.uid);
  const phase: GamePhase | undefined = currentRound?.phase as GamePhase;

  const handleNewRound = useCallback(() => {
    if (!roomRef || !room) return;
    const nextRoundNumber = (currentRound?.roundNumber || 0) + 1;
    if (nextRoundNumber > room.numberOfRounds) {
        updateDocumentNonBlocking(roomRef, { gameState: 'finished' });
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
      if(data !== undefined && roundsRef) {
        const newRoundRef = doc(roundsRef);
        updateDocumentNonBlocking(newRoundRef, {
            id: newRoundRef.id,
            roomId: roomId,
            roundNumber: nextRoundNumber,
            phase: 'GIVING_CLUE',
            targetWavelength: data,
            clueGiverId: clueGiverId,
            guessingTeam: newGuessingTeam,
            cluePhrase: '',
            guessWavelength: null,
            score: 0,
            concept: genres.genres[Math.floor(Math.random() * genres.genres.length)],
        });
        setGuess(50);
        setPointsGained({ team: null, points: 0 });
      } else {
        toast({ title: 'Game Error', description: 'Could not start a new round.', variant: 'destructive' });
      }
    });
  }, [room, currentRound, roomRef, roundsRef, roomId, toast]);

  useEffect(() => {
    // start first round
    if (room && room.gameState === 'playing' && !rounds?.length) {
      handleNewRound();
    }
  }, [room, rounds, handleNewRound]);

  const handleClueSubmit = (submittedClue: string) => {
    if (!currentRound) return;
    const roundRef = doc(roundsRef!, currentRound.id);
    updateDocumentNonBlocking(roundRef, {
        cluePhrase: submittedClue,
        phase: 'GUESSING',
    });
  };

  const handleGuessSubmit = () => {
    if (!currentRound || !roomRef || !room) return;
    const roundRef = doc(roundsRef!, currentRound.id);

    const difference = Math.abs(currentRound.targetWavelength - guess);
    let points = 0;
    if (difference <= 2) points = 4;
    else if (difference <= 5) points = 3;
    else if (difference <= 9) points = 2;

    const newScores = { ...room.scores, [currentRound.guessingTeam]: room.scores[currentRound.guessingTeam] + points };
    
    updateDocumentNonBlocking(roundRef, {
        guessWavelength: guess,
        phase: 'REVEAL',
        score: points,
    });
    updateDocumentNonBlocking(roomRef, { scores: newScores });
    setPointsGained({ team: currentRound.guessingTeam, points });
  };
  
  if (!room || !currentRound || !phase) {
    return <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  }

  const clueGiver = room.users[currentRound.clueGiverId];
  const clueGiverTeam = currentRound.guessingTeam === 'teamA' ? 'teamB' : 'teamA';

  return (
    <div className="container mx-auto py-8 px-4">
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <Scoreboard scores={room.scores} pointsGained={pointsGained} />

      <Card>
        <CardContent className="p-4 md:p-6">
            <Wavelength
              target={currentRound.targetWavelength}
              guess={phase === 'REVEAL' ? currentRound.guessWavelength : guess}
              onGuessChange={setGuess}
              phase={phase}
              isClueGiver={isClueGiver}
              isGuessingTeam={isGuessingTeam}
              leftConcept={currentRound.concept.left}
              rightConcept={currentRound.concept.right}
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
        isBullseye={currentRound.targetWavelength !== null && currentRound.guessWavelength !== null && Math.abs(currentRound.targetWavelength - currentRound.guessWavelength) <= 2}
        isClueGiver={isClueGiver}
        isGuessingTeam={isGuessingTeam}
      />
    </div>
    </div>
  );
}
