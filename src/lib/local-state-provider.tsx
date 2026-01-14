'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, Room, Round } from './local-storage';
import { userStorage, roomStorage, roundStorage } from './local-storage';

interface LocalStateContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  isUserLoading: boolean;
  rooms: Record<string, Room>;
  rounds: Record<string, Round[]>;
  getRoom: (roomId: string) => Room | null;
  getRounds: (roomId: string) => Round[];
  updateRoom: (room: Room) => void;
  updateRound: (roomId: string, round: Round) => void;
  createUser: (username: string) => User;
  createRoom: (room: Omit<Room, 'id' | 'createdAt'>) => Room;
  findRoomByCode: (code: string) => Room | null;
}

const LocalStateContext = createContext<LocalStateContextValue | undefined>(undefined);

export function LocalStateProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [rooms, setRooms] = useState<Record<string, Room>>({});
  const [rounds, setRounds] = useState<Record<string, Round[]>>({});

  // Load initial state
  useEffect(() => {
    const currentUser = userStorage.getCurrentUser();
    setUserState(currentUser);
    setIsUserLoading(false);

    // Load rooms
    const loadedRooms = roomStorage.getAllRooms();
    setRooms(loadedRooms);

    // Load rounds for all rooms
    const loadedRounds: Record<string, Round[]> = {};
    Object.keys(loadedRooms).forEach(roomId => {
      loadedRounds[roomId] = roundStorage.getRoundsForRoom(roomId);
    });
    setRounds(loadedRounds);

    // Listen for storage changes
    const handleStorageChange = () => {
      const updatedRooms = roomStorage.getAllRooms();
      setRooms(updatedRooms);

      const updatedRounds: Record<string, Round[]> = {};
      Object.keys(updatedRooms).forEach(roomId => {
        updatedRounds[roomId] = roundStorage.getRoundsForRoom(roomId);
      });
      setRounds(updatedRounds);
    };

    const handleRoomUpdate = (e: CustomEvent) => {
      const room = roomStorage.getRoom(e.detail.roomId);
      if (room) {
        setRooms(prev => ({ ...prev, [room.id]: room }));
      }
    };

    const handleRoundUpdate = (e: CustomEvent) => {
      const { roomId } = e.detail;
      const roomRounds = roundStorage.getRoundsForRoom(roomId);
      setRounds(prev => ({ ...prev, [roomId]: roomRounds }));
    };

    const handleRoomDeleted = () => {
      const updatedRooms = roomStorage.getAllRooms();
      setRooms(updatedRooms);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('room:updated', handleRoomUpdate as EventListener);
    window.addEventListener('round:updated', handleRoundUpdate as EventListener);
    window.addEventListener('room:deleted', handleRoomDeleted);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('room:updated', handleRoomUpdate as EventListener);
      window.removeEventListener('round:updated', handleRoundUpdate as EventListener);
      window.removeEventListener('room:deleted', handleRoomDeleted);
    };
  }, []);

  const setUser = useCallback((newUser: User | null) => {
    setUserState(newUser);
    userStorage.setCurrentUser(newUser);
    if (newUser) {
      userStorage.saveUser(newUser);
    }
  }, []);

  const getRoom = useCallback((roomId: string): Room | null => {
    return rooms[roomId] || roomStorage.getRoom(roomId);
  }, [rooms]);

  const getRounds = useCallback((roomId: string): Round[] => {
    return rounds[roomId] || roundStorage.getRoundsForRoom(roomId);
  }, [rounds]);

  const updateRoom = useCallback((room: Room) => {
    roomStorage.saveRoom(room);
    setRooms(prev => ({ ...prev, [room.id]: room }));
  }, []);

  const updateRound = useCallback((roomId: string, round: Round) => {
    roundStorage.saveRound(roomId, round);
    setRounds(prev => ({
      ...prev,
      [roomId]: [...(prev[roomId] || []).filter(r => r.id !== round.id), round]
        .sort((a, b) => b.roundNumber - a.roundNumber)
    }));
  }, []);

  const createUser = useCallback((username: string): User => {
    const userId = userStorage.generateUserId();
    const newUser: User = {
      id: userId,
      username: username.trim(),
      createdAt: Date.now(),
    };
    userStorage.saveUser(newUser);
    setUser(newUser);
    return newUser;
  }, [setUser]);

  const createRoom = useCallback((roomData: Omit<Room, 'id' | 'createdAt'>): Room => {
    const roomId = roomStorage.generateRoomId();
    const roomCode = roomStorage.generateRoomCode();
    const newRoom: Room = {
      ...roomData,
      id: roomId,
      roomCode,
      createdAt: Date.now(),
    };
    roomStorage.saveRoom(newRoom);
    setRooms(prev => ({ ...prev, [roomId]: newRoom }));
    return newRoom;
  }, []);

  const findRoomByCode = useCallback((code: string): Room | null => {
    return roomStorage.findRoomByCode(code.toUpperCase().trim());
  }, []);

  const value: LocalStateContextValue = {
    user,
    setUser,
    isUserLoading,
    rooms,
    rounds,
    getRoom,
    getRounds,
    updateRoom,
    updateRound,
    createUser,
    createRoom,
    findRoomByCode,
  };

  return (
    <LocalStateContext.Provider value={value}>
      {children}
    </LocalStateContext.Provider>
  );
}

export function useLocalState() {
  const context = useContext(LocalStateContext);
  if (context === undefined) {
    throw new Error('useLocalState must be used within LocalStateProvider');
  }
  return context;
}
