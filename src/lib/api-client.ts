/**
 * API client for room management
 * Handles communication with the backend API
 */

import { Room, User } from './local-storage';

const API_BASE = '/api/rooms';

export const roomAPI = {
  /**
   * Create a new room
   */
  async createRoom(data: {
    hostId: string;
    numberOfRounds: number;
    timePerRound: number;
    user: User;
  }): Promise<Room> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create room');
    }

    const result = await response.json();
    return result.room;
  },

  /**
   * Get room by ID
   */
  async getRoom(roomId: string): Promise<Room | null> {
    const response = await fetch(`${API_BASE}?id=${roomId}`);

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch room');
    }

    const result = await response.json();
    return result.room;
  },

  /**
   * Find room by code
   */
  async findRoomByCode(roomCode: string): Promise<Room | null> {
    const response = await fetch(`${API_BASE}?code=${roomCode.toUpperCase()}`);

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to find room');
    }

    const result = await response.json();
    return result.room;
  },

  /**
   * Join a room
   */
  async joinRoom(roomId: string, user: User): Promise<Room> {
    const response = await fetch(API_BASE, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomId,
        action: 'join',
        data: { user },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to join room');
    }

    const result = await response.json();
    return result.room;
  },

  /**
   * Update room
   */
  async updateRoom(roomId: string, updates: Partial<Room>): Promise<Room> {
    const response = await fetch(API_BASE, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomId,
        action: 'update',
        data: updates,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update room');
    }

    const result = await response.json();
    return result.room;
  },

  /**
   * Start game (update room state to playing)
   */
  async startGame(roomId: string, teams: { teamA: string[]; teamB: string[] }): Promise<Room> {
    const response = await fetch(API_BASE, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomId,
        action: 'start',
        data: { teams },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to start game');
    }

    const result = await response.json();
    return result.room;
  },

  /**
   * Delete room
   */
  async deleteRoom(roomId: string): Promise<void> {
    const response = await fetch(`${API_BASE}?id=${roomId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete room');
    }
  },
};
