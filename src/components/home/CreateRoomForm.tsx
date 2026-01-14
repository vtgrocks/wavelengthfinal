
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocalState } from '@/lib/local-state-provider';
import { roomAPI } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Copy, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '../ui/slider';

interface CreateRoomFormProps {
  onBack: () => void;
}

export function CreateRoomForm({ onBack }: CreateRoomFormProps) {
  const [numberOfRounds, setNumberOfRounds] = useState(5);
  const [timePerRound, setTimePerRound] = useState(60);
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();
  const { user } = useLocalState();
  const { toast } = useToast();

  const handleCreateRoom = async () => {
    if (!user) {
      toast({ title: 'Error', description: 'Not signed in.', variant: 'destructive' });
      return;
    }
    setIsCreating(true);

    try {
      const newRoom = await roomAPI.createRoom({
        hostId: user.id,
        numberOfRounds,
        timePerRound,
        user,
      });
      
      router.push(`/room/${newRoom.id}`);
    } catch (error: any) {
      console.error('Error creating room: ', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Could not create room.', 
        variant: 'destructive' 
      });
      setIsCreating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <Button variant="ghost" size="icon" onClick={onBack} className="absolute top-4 left-4">
          <ArrowLeft />
        </Button>
        <CardTitle className="text-center">Create Room</CardTitle>
        <CardDescription className="text-center">Adjust the game settings and start a new room.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="rounds">Number of Rounds: {numberOfRounds}</Label>
          <Slider
            id="rounds"
            min={1}
            max={10}
            step={1}
            value={[numberOfRounds]}
            onValueChange={(value) => setNumberOfRounds(value[0])}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="time">Time Per Round (seconds): {timePerRound}</Label>
          <Slider
            id="time"
            min={30}
            max={120}
            step={5}
            value={[timePerRound]}
            onValueChange={(value) => setTimePerRound(value[0])}
          />
        </div>
        <Button onClick={handleCreateRoom} disabled={isCreating} className="w-full">
          {isCreating ? <Loader2 className="animate-spin" /> : 'Create and Join Lobby'}
        </Button>
      </CardContent>
    </Card>
  );
}
