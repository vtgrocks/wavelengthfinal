/**
 * Local storage-based state management to replace Firebase
 */

// Types
export interface User {
  id: string;
  username: string;
  createdAt: number;
}

export interface Room {
  id: string;
  roomCode: string;
  hostId: string;
  numberOfRounds: number;
  timePerRound: number;
  userIds: string[];
  users: Record<string, User>;
  teams: {
    teamA: string[];
    teamB: string[];
  };
  scores: {
    teamA: number;
    teamB: number;
  };
  gameState: 'lobby' | 'playing' | 'finished';
  createdAt: number;
}

export interface Round {
  id: string;
  roomId: string;
  roundNumber: number;
  target: number;
  clueGiverId: string;
  cluePhrase: string;
  guessingTeam: 'teamA' | 'teamB';
  guess: number | null;
  phase: 'NEW_ROUND' | 'GIVING_CLUE' | 'GUESSING' | 'REVEAL';
  createdAt: number;
}

// Storage keys
const STORAGE_KEY_USERS = 'wavelength_users';
const STORAGE_KEY_ROOMS = 'wavelength_rooms';
const STORAGE_KEY_ROUNDS = 'wavelength_rounds';
const STORAGE_KEY_CURRENT_USER = 'wavelength_current_user';

// Helper functions
function getStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

// User management
export const userStorage = {
  getCurrentUser(): User | null {
    return getStorage<User | null>(STORAGE_KEY_CURRENT_USER, null);
  },

  setCurrentUser(user: User | null): void {
    setStorage(STORAGE_KEY_CURRENT_USER, user);
  },

  getUser(userId: string): User | null {
    const users = getStorage<Record<string, User>>(STORAGE_KEY_USERS, {});
    return users[userId] || null;
  },

  saveUser(user: User): void {
    const users = getStorage<Record<string, User>>(STORAGE_KEY_USERS, {});
    users[user.id] = user;
    setStorage(STORAGE_KEY_USERS, users);
  },

  generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },
};

// Room management
export const roomStorage = {
  getAllRooms(): Record<string, Room> {
    return getStorage<Record<string, Room>>(STORAGE_KEY_ROOMS, {});
  },

  getRoom(roomId: string): Room | null {
    const rooms = this.getAllRooms();
    return rooms[roomId] || null;
  },

  findRoomByCode(roomCode: string): Room | null {
    const rooms = this.getAllRooms();
    return Object.values(rooms).find(room => room.roomCode === roomCode) || null;
  },

  saveRoom(room: Room): void {
    const rooms = this.getAllRooms();
    rooms[room.id] = room;
    setStorage(STORAGE_KEY_ROOMS, rooms);
    // Trigger custom event for reactivity
    window.dispatchEvent(new CustomEvent('room:updated', { detail: { roomId: room.id } }));
  },

  generateRoomId(): string {
    return `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  },

  deleteRoom(roomId: string): void {
    const rooms = this.getAllRooms();
    delete rooms[roomId];
    setStorage(STORAGE_KEY_ROOMS, rooms);
    window.dispatchEvent(new CustomEvent('room:deleted', { detail: { roomId } }));
  },
};

// Round management
export const roundStorage = {
  getRoundsForRoom(roomId: string): Round[] {
    const rounds = getStorage<Record<string, Record<string, Round>>>(STORAGE_KEY_ROUNDS, {});
    const roomRounds = rounds[roomId] || {};
    return Object.values(roomRounds).sort((a, b) => b.roundNumber - a.roundNumber);
  },

  getRound(roomId: string, roundId: string): Round | null {
    const rounds = this.getRoundsForRoom(roomId);
    return rounds.find(r => r.id === roundId) || null;
  },

  saveRound(roomId: string, round: Round): void {
    const rounds = getStorage<Record<string, Record<string, Round>>>(STORAGE_KEY_ROUNDS, {});
    if (!rounds[roomId]) {
      rounds[roomId] = {};
    }
    rounds[roomId][round.id] = round;
    setStorage(STORAGE_KEY_ROUNDS, rounds);
    window.dispatchEvent(new CustomEvent('round:updated', { detail: { roomId, roundId: round.id } }));
  },

  generateRoundId(): string {
    return `round_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },
};
