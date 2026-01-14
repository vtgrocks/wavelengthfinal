
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocalState } from '@/lib/local-state-provider';
import { CreateRoomForm } from '@/components/home/CreateRoomForm';
import { JoinRoomForm } from '@/components/home/JoinRoomForm';
import { UserProfileForm } from '@/components/home/UserProfileForm';
import { Button } from '@/components/ui/button';
import { Loader2, Waves } from 'lucide-react';

export default function Home() {
  const [view, setView] = useState<'main' | 'create' | 'join'>('main');
  const router = useRouter();
  const { user, isUserLoading } = useLocalState();

  if (isUserLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !user.username) {
    return <UserProfileForm />;
  }

  return (
    <div className="container flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md text-center">
        <header className="mb-8 flex items-center justify-center gap-3">
          <Waves className="h-12 w-12 text-primary" />
          <h1 className="font-headline text-5xl font-extrabold tracking-tight">
            Wavelength Wonders
          </h1>
        </header>

        {view === 'main' && (
          <div className="grid grid-cols-1 gap-4">
            <Button size="lg" onClick={() => setView('create')}>
              Create Private Room
            </Button>
            <Button size="lg" variant="secondary" onClick={() => setView('join')}>
              Join Private Room
            </Button>
          </div>
        )}

        {view === 'create' && (
          <CreateRoomForm
            onBack={() => setView('main')}
          />
        )}

        {view === 'join' && (
          <JoinRoomForm
            onBack={() => setView('main')}
            onJoinSuccess={(roomId) => router.push(`/room/${roomId}`)}
          />
        )}
      </div>
    </div>
  );
}
