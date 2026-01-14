'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { roomAPI } from '@/lib/api-client';
import { Room } from '@/lib/local-storage';
import GameLobby from '@/components/game/GameLobby';
import GameBoard from '@/components/game/GameBoard';
import { Loader2 } from 'lucide-react';

export default function RoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  const [room, setRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setIsLoading(true);
        const fetchedRoom = await roomAPI.getRoom(roomId);
        if (fetchedRoom) {
          setRoom(fetchedRoom);
        } else {
          setError('Room not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load room');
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
  }, [roomId]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="flex h-screen flex-col items-center justify-center text-center">
        <h1 className="text-4xl font-bold">Room not found</h1>
        <p className="text-muted-foreground">
          {error || 'The room you are looking for does not exist or has been deleted.'}
        </p>
      </div>
    );
  }

  return room.gameState === 'lobby' ? <GameLobby /> : <GameBoard />;
}
