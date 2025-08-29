// Demo authentication using localStorage
// In production, replace with actual Supabase auth

export interface AuthUser {
  id: string;
  email: string;
  username?: string;
  avatar_url?: string;
  status?: 'online' | 'offline' | 'away';
}

interface StoredUser {
  id: string;
  email: string;
  username: string;
  status: 'online' | 'offline' | 'away';
  created_at: string;
}

const CURRENT_USER_KEY = 'chat_current_user';

export async function signUp(email: string, password: string, username: string) {
  // Demo implementation - in real app this would use Supabase auth
  const { createDemoUser } = await import('./supabase');
  
  // Check if user already exists
  const existingUsers: StoredUser[] = JSON.parse(localStorage.getItem('chat_users') || '[]');
  const existingUser = existingUsers.find((u: StoredUser) => u.email === email || u.username === username);
  
  if (existingUser) {
    throw new Error('User with this email or username already exists');
  }
  
  const user = createDemoUser(email, username);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  
  return { user };
}

export async function signIn(email: string, password: string) {
  // Demo implementation - in real app this would use Supabase auth
  const users: StoredUser[] = JSON.parse(localStorage.getItem('chat_users') || '[]');
  const user = users.find((u: StoredUser) => u.email === email);
  
  if (!user) {
    throw new Error('Invalid email or password');
  }
  
  // Update status to online
  user.status = 'online';
  const userIndex = users.findIndex((u: StoredUser) => u.id === user.id);
  users[userIndex] = user;
  localStorage.setItem('chat_users', JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  
  return { user };
}

export async function signOut() {
  const currentUser = getCurrentUser();
  if (currentUser) {
    // Update status to offline
    const users: StoredUser[] = JSON.parse(localStorage.getItem('chat_users') || '[]');
    const userIndex = users.findIndex((u: StoredUser) => u.id === currentUser.id);
    if (userIndex >= 0) {
      users[userIndex].status = 'offline';
      localStorage.setItem('chat_users', JSON.stringify(users));
    }
  }
  
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function getCurrentUser(): AuthUser | null {
  const userData = localStorage.getItem(CURRENT_USER_KEY);
  return userData ? JSON.parse(userData) : null;
}

export function onAuthStateChange(callback: (user: AuthUser | null) => void) {
  // Initial call
  const currentUser = getCurrentUser();
  callback(currentUser);
  
  // Listen for storage changes (demo implementation)
  const handleStorageChange = () => {
    const user = getCurrentUser();
    callback(user);
  };
  
  window.addEventListener('storage', handleStorageChange);
  
  return {
    data: {
      subscription: {
        unsubscribe: () => {
          window.removeEventListener('storage', handleStorageChange);
        }
      }
    }
  };
}