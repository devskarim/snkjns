// Demo version using localStorage for testing
// In production, replace with actual Supabase configuration

export interface User {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  status: 'online' | 'offline' | 'away';
  created_at: string;
}

export interface Message {
  id: string;
  user_id: string;
  content: string;
  room_id: string;
  created_at: string;
  user?: User;
}

export interface Room {
  id: string;
  name: string;
  type: 'direct' | 'group';
  created_at: string;
}

export interface RoomMember {
  room_id: string;
  user_id: string;
  joined_at: string;
  user?: User;
}

// Demo data storage
const STORAGE_KEYS = {
  users: 'chat_users',
  messages: 'chat_messages',
  rooms: 'chat_rooms',
  roomMembers: 'chat_room_members'
};

// Helper functions for localStorage
function getStorageData<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function setStorageData<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Initialize demo data
function initializeDemoData() {
  const users = getStorageData<User>(STORAGE_KEYS.users);
  const rooms = getStorageData<Room>(STORAGE_KEYS.rooms);
  
  if (rooms.length === 0) {
    const generalRoom: Room = {
      id: 'general-room',
      name: 'General Chat',
      type: 'group',
      created_at: new Date().toISOString()
    };
    setStorageData(STORAGE_KEYS.rooms, [generalRoom]);
  }
}

// Initialize on load
initializeDemoData();

// User functions
export async function updateUserStatus(userId: string, status: User['status']) {
  const users = getStorageData<User>(STORAGE_KEYS.users);
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex >= 0) {
    users[userIndex].status = status;
    setStorageData(STORAGE_KEYS.users, users);
  }
}

export async function getUsers() {
  return getStorageData<User>(STORAGE_KEYS.users);
}

// Message functions
export async function sendMessage(content: string, roomId: string, userId: string) {
  const messages = getStorageData<Message>(STORAGE_KEYS.messages);
  const users = getStorageData<User>(STORAGE_KEYS.users);
  const user = users.find(u => u.id === userId);
  
  const newMessage: Message = {
    id: Date.now().toString(),
    user_id: userId,
    content,
    room_id: roomId,
    created_at: new Date().toISOString(),
    user
  };
  
  messages.push(newMessage);
  setStorageData(STORAGE_KEYS.messages, messages);
  
  // Simulate real-time by triggering storage event
  window.dispatchEvent(new CustomEvent('newMessage', { detail: newMessage }));
  
  return newMessage;
}

export async function getMessages(roomId: string, limit = 50) {
  const messages = getStorageData<Message>(STORAGE_KEYS.messages);
  const users = getStorageData<User>(STORAGE_KEYS.users);
  
  return messages
    .filter(m => m.room_id === roomId)
    .map(m => ({
      ...m,
      user: users.find(u => u.id === m.user_id)
    }))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(-limit);
}

// Room functions
export async function createRoom(name: string, type: Room['type'] = 'group') {
  const rooms = getStorageData<Room>(STORAGE_KEYS.rooms);
  const newRoom: Room = {
    id: Date.now().toString(),
    name,
    type,
    created_at: new Date().toISOString()
  };
  
  rooms.push(newRoom);
  setStorageData(STORAGE_KEYS.rooms, rooms);
  return newRoom;
}

export async function getRooms(userId: string) {
  const roomMembers = getStorageData<RoomMember>(STORAGE_KEYS.roomMembers);
  const rooms = getStorageData<Room>(STORAGE_KEYS.rooms);
  
  const userRoomIds = roomMembers
    .filter(rm => rm.user_id === userId)
    .map(rm => rm.room_id);
  
  return rooms.filter(r => userRoomIds.includes(r.id));
}

export async function joinRoom(roomId: string, userId: string) {
  const roomMembers = getStorageData<RoomMember>(STORAGE_KEYS.roomMembers);
  
  // Check if already a member
  const existingMember = roomMembers.find(rm => rm.room_id === roomId && rm.user_id === userId);
  if (existingMember) return;
  
  const newMember: RoomMember = {
    room_id: roomId,
    user_id: userId,
    joined_at: new Date().toISOString()
  };
  
  roomMembers.push(newMember);
  setStorageData(STORAGE_KEYS.roomMembers, roomMembers);
}

export async function getRoomMembers(roomId: string) {
  const roomMembers = getStorageData<RoomMember>(STORAGE_KEYS.roomMembers);
  const users = getStorageData<User>(STORAGE_KEYS.users);
  
  return roomMembers
    .filter(rm => rm.room_id === roomId)
    .map(rm => ({
      ...rm,
      user: users.find(u => u.id === rm.user_id)
    }));
}

// Real-time subscriptions (demo version)
export function subscribeToMessages(roomId: string, callback: (message: Message) => void) {
  const handleNewMessage = (event: CustomEvent) => {
    const message = event.detail as Message;
    if (message.room_id === roomId) {
      callback(message);
    }
  };
  
  window.addEventListener('newMessage', handleNewMessage as EventListener);
  
  return {
    unsubscribe: () => {
      window.removeEventListener('newMessage', handleNewMessage as EventListener);
    }
  };
}

export function subscribeToUserStatus(callback: (user: User) => void) {
  // Demo implementation - in real app this would listen to Supabase changes
  return {
    unsubscribe: () => {}
  };
}

// Demo user creation helper
export function createDemoUser(email: string, username: string): User {
  const users = getStorageData<User>(STORAGE_KEYS.users);
  const newUser: User = {
    id: Date.now().toString(),
    email,
    username,
    status: 'online',
    created_at: new Date().toISOString()
  };
  
  users.push(newUser);
  setStorageData(STORAGE_KEYS.users, users);
  return newUser;
}