'use client';

import { useState } from 'react';
import { useLocalState } from '@/lib/local-state-provider';
import { roomAPI } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface JoinRoomFormProps {
  onBack: () => void;
  onJoinSuccess: (roomId: string) => void;
}

export function JoinRoomForm({ onBack, onJoinSuccess }: JoinRoomFormProps) {
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const { user } = useLocalState();
  const { toast } = useToast();

  const handleJoinRoom = async () => {
    if (!user) return;
    setIsJoining(true);
    const formattedCode = roomCode.trim().toUpperCase();

    try {
      const room = await roomAPI.findRoomByCode(formattedCode);

      if (!room) {
        toast({ title: 'Error', description: 'Room not found.', variant: 'destructive' });
        setIsJoining(false);
        return;
      }

      // Join the room if not already in it
      if (!room.userIds.includes(user.id)) {
        await roomAPI.joinRoom(room.id, user);
      }

      onJoinSuccess(room.id);
    } catch (error: any) {
      console.error('Error joining room: ', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Could not join room.', 
        variant: 'destructive' 
      });
      setIsJoining(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <Button variant="ghost" size="icon" onClick={onBack} className="absolute top-4 left-4">
          <ArrowLeft />
        </Button>
        <CardTitle className="text-center">Join Room</CardTitle>
        <CardDescription className="text-center">Enter the code to join an existing game room.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="room-code">Room Code</Label>
          <Input
            id="room-code"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="ABCDEF"
            className="text-center tracking-widest text-lg"
          />
        </div>
        <Button onClick={handleJoinRoom} disabled={isJoining} className="w-full">
          {isJoining ? <Loader2 className="animate-spin" /> : 'Join Lobby'}
        </Button>
      </CardContent>
    </Card>
  );
}
