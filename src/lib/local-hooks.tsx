'use client';

import { useEffect, useState, useMemo } from 'react';
import { useLocalState } from './local-state-provider';
import { Room, Round } from './local-storage';

// Hook to replace useFirebase
export function useLocalFirebase() {
  const localState = useLocalState();
  
  return {
    user: localState.user,
    isUserLoading: localState.isUserLoading,
    firestore: null, // Not needed in local mode
    auth: null, // Not needed in local mode
  };
}

// Hook to replace useDoc - for rooms or users
export function useLocalDoc<T = Room | any>(
  docRef: { id: string; path: string } | null | undefined
): { data: T | null; isLoading: boolean; error: Error | null } {
  const { getRoom } = useLocalState();
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!docRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Determine if it's a room or user document
    if (docRef.path.includes('/rooms/')) {
      const roomId = docRef.id;
      const room = getRoom(roomId) as T | null;
      setData(room);
      setIsLoading(false);

      // Listen for updates
      const handleUpdate = (e: CustomEvent) => {
        if (e.detail.roomId === roomId) {
          const updatedRoom = getRoom(roomId) as T | null;
          setData(updatedRoom);
        }
      };

      window.addEventListener('room:updated', handleUpdate as EventListener);
      return () => {
        window.removeEventListener('room:updated', handleUpdate as EventListener);
      };
    } else if (docRef.path.includes('/users/')) {
      // For users, get from local storage
      const userId = docRef.id;
      const users = JSON.parse(localStorage.getItem('wavelength_users') || '{}');
      setData(users[userId] || null);
      setIsLoading(false);
    } else {
      setData(null);
      setIsLoading(false);
    }
  }, [docRef?.id, docRef?.path, getRoom]);

  return { data, isLoading, error };
}

// Hook to replace useCollection - for rounds
export function useLocalCollection<T = Round | any>(
  queryRef: { path: string; id?: string } | null | undefined
): { data: T[] | null; isLoading: boolean; error: Error | null } {
  const { getRounds } = useLocalState();
  const [data, setData] = useState<T[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!queryRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Extract roomId from path like "rooms/{roomId}/rounds"
    const pathMatch = queryRef.path.match(/rooms\/([^/]+)\/rounds/);
    if (pathMatch) {
      const roomId = pathMatch[1];
      const rounds = getRounds(roomId) as T[];
      setData(rounds);
      setIsLoading(false);

      // Listen for updates
      const handleUpdate = (e: CustomEvent) => {
        if (e.detail.roomId === roomId) {
          const updatedRounds = getRounds(roomId) as T[];
          setData(updatedRounds);
        }
      };

      window.addEventListener('round:updated', handleUpdate as EventListener);
      return () => {
        window.removeEventListener('round:updated', handleUpdate as EventListener);
      };
    } else {
      setData(null);
      setIsLoading(false);
    }
  }, [queryRef?.path, getRounds]);

  return { data, isLoading, error };
}

// Memo helper similar to useMemoFirebase
export function useMemoLocal<T>(
  factory: () => T | null,
  deps: React.DependencyList
): T | null {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}

// Helper to create a doc-like reference
export function createDocRef(path: string, id: string) {
  return { id, path, __memo: true };
}
