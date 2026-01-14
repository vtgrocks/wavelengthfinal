import { NextRequest, NextResponse } from 'next/server';
import { Room, User } from '@/lib/local-storage';

// In-memory storage (for development)
// In production, replace this with a database (PostgreSQL, MongoDB, etc.)
const rooms: Map<string, Room> = new Map();

// Helper to generate room code
function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// GET - Get room by ID or find by code
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const roomId = searchParams.get('id');
  const roomCode = searchParams.get('code');

  if (roomId) {
    const room = rooms.get(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    return NextResponse.json({ room });
  }

  if (roomCode) {
    const room = Array.from(rooms.values()).find(r => r.roomCode === roomCode.toUpperCase());
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    return NextResponse.json({ room });
  }

  return NextResponse.json({ error: 'Missing room id or code' }, { status: 400 });
}

// POST - Create a new room
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { hostId, numberOfRounds, timePerRound, user } = body;

    if (!hostId || !user) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const roomCode = generateRoomCode();

    // Ensure room code is unique
    let uniqueCode = roomCode;
    while (Array.from(rooms.values()).some(r => r.roomCode === uniqueCode)) {
      uniqueCode = generateRoomCode();
    }

    const newRoom: Room = {
      id: roomId,
      roomCode: uniqueCode,
      hostId,
      numberOfRounds: numberOfRounds || 5,
      timePerRound: timePerRound || 60,
      userIds: [hostId],
      users: {
        [hostId]: user
      },
      teams: {
        teamA: [],
        teamB: []
      },
      scores: {
        teamA: 0,
        teamB: 0
      },
      gameState: 'lobby',
      createdAt: Date.now(),
    };

    rooms.set(roomId, newRoom);

    return NextResponse.json({ room: newRoom }, { status: 201 });
  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}

// PUT - Update a room (join, update state, etc.)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, action, data } = body;

    if (!roomId || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const room = rooms.get(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    switch (action) {
      case 'join':
        const { user } = data;
        if (!user) {
          return NextResponse.json({ error: 'User data required' }, { status: 400 });
        }
        if (!room.userIds.includes(user.id)) {
          room.userIds.push(user.id);
          room.users[user.id] = user;
        }
        break;

      case 'update':
        Object.assign(room, data);
        break;

      case 'start':
        room.gameState = 'playing';
        if (data?.teams) {
          room.teams = data.teams;
        }
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    rooms.set(roomId, room);
    return NextResponse.json({ room });
  } catch (error) {
    console.error('Error updating room:', error);
    return NextResponse.json({ error: 'Failed to update room' }, { status: 500 });
  }
}

// DELETE - Delete a room
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const roomId = searchParams.get('id');

    if (!roomId) {
      return NextResponse.json({ error: 'Missing room id' }, { status: 400 });
    }

    if (!rooms.has(roomId)) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    rooms.delete(roomId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting room:', error);
    return NextResponse.json({ error: 'Failed to delete room' }, { status: 500 });
  }
}
