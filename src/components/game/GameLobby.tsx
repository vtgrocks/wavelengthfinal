'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocalState } from '@/lib/local-state-provider';
import { roomAPI } from '@/lib/api-client';
import { Room } from '@/lib/local-storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Copy, Users, LogOut, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function shuffle(array: any[]) {
    let currentIndex = array.length,  randomIndex;
  
    while (currentIndex != 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [
        array[randomIndex], array[currentIndex]];
    }
  
    return array;
}

export default function GameLobby() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  const { user } = useLocalState();
  const { toast } = useToast();
  const [room, setRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isHost = room?.hostId === user?.id;

  // Fetch room data
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const fetchedRoom = await roomAPI.getRoom(roomId);
        setRoom(fetchedRoom);
      } catch (error) {
        console.error('Error fetching room:', error);
        toast({ title: 'Error', description: 'Failed to load room', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };

    if (roomId) {
      fetchRoom();
      // Poll for updates every 2 seconds
      const interval = setInterval(fetchRoom, 2000);
      return () => clearInterval(interval);
    }
  }, [roomId, toast]);

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard.writeText(room.roomCode);
    toast({ title: 'Copied!', description: 'Room code copied to clipboard.' });
  };

  const handleStartGame = async () => {
    if (!room) return;
    
    const shuffledUsers = shuffle([...room.userIds]);
    const teamA = shuffledUsers.slice(0, Math.ceil(shuffledUsers.length / 2));
    const teamB = shuffledUsers.slice(Math.ceil(shuffledUsers.length / 2));

    try {
      await roomAPI.startGame(roomId, { teamA, teamB });
      // Room will be updated on next poll
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to start game', 
        variant: 'destructive' 
      });
    }
  };

  const handleLeaveRoom = () => {
    router.push('/');
  };

  if (isLoading || !room) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  const allUsers = Object.values(room.users || {});

  return (
    <div className="container mx-auto flex h-screen max-w-2xl flex-col items-center justify-center p-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-center text-3xl">Game Lobby</CardTitle>
          <CardDescription className="text-center">
            Waiting for players to join...
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center space-x-2 rounded-md border p-4">
            <span className="text-lg font-semibold text-muted-foreground">Room Code</span>
            <span className="text-2xl font-bold tracking-widest">{room.roomCode}</span>
            <Button variant="ghost" size="icon" onClick={handleCopyCode}>
              <Copy className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-4">
            <h3 className="flex items-center justify-center text-lg font-semibold">
              <Users className="mr-2 h-5 w-5" />
              Players ({allUsers.length})
            </h3>
            <div className="grid grid-cols-2 gap-2 text-center">
                {allUsers.map((player: any) => (
                    <div key={player.id} className="rounded-md bg-muted p-2 font-medium">
                        {player.username} {player.id === room.hostId && '(Host)'}
                    </div>
                ))}
            </div>
          </div>
          
          <div className="flex flex-col space-y-2">
            {isHost && (
              <Button size="lg" onClick={handleStartGame} disabled={allUsers.length < 2}>
                <Play className="mr-2"/>
                {allUsers.length < 2 ? 'Need at least 2 players' : 'Start Game'}
              </Button>
            )}
            <Button variant="outline" size="lg" onClick={handleLeaveRoom}>
              <LogOut className="mr-2"/>
              Leave Room
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
