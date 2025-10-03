// Mock authentication for demo purposes
// This simulates Firebase Auth functionality without requiring real Firebase setup

interface User {
  uid: string;
  email: string;
}

interface AuthState {
  currentUser: User | null;
  loading: boolean;
}

class MockAuth {
  private authState: AuthState = {
    currentUser: null,
    loading: false
  };
  
  private listeners: ((user: User | null) => void)[] = [];

  // Mock user storage (in real app, this would be handled by Firebase)
  private users: { [email: string]: { password: string; uid: string } } = {};

  // Simple persistence backing store using localStorage when available
  private storage: Storage | null = null;
  private USERS_KEY = 'sm_mock_auth_users_v1';
  private CURRENT_USER_KEY = 'sm_mock_auth_current_user_v1';

  constructor() {
    // Setup storage if available (web); native will no-op without storage
    try {
      const maybeStorage = (globalThis as any)?.localStorage as Storage | undefined;
      if (maybeStorage) {
        this.storage = maybeStorage;
      }
    } catch (_) {
      this.storage = null;
    }

    // Load persisted users and session
    this.hydrateFromStorage();

    // Simulate initial auth check
    setTimeout(() => {
      this.authState.loading = false;
      this.notifyListeners();
    }, 300);
  }

  async createUserWithEmailAndPassword(email: string, password: string): Promise<{ user: User }> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (this.users[email]) {
          reject(new Error('User already exists'));
          return;
        }

        const uid = `mock_${Date.now()}`;
        this.users[email] = { password, uid };
        
        const user: User = { uid, email };
        this.authState.currentUser = user;
        this.persistUsers();
        this.persistCurrentUser(user);
        this.notifyListeners();
        
        resolve({ user });
      }, 500);
    });
  }

  async signInWithEmailAndPassword(email: string, password: string): Promise<{ user: User }> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userData = this.users[email];
        if (!userData || userData.password !== password) {
          reject(new Error('Invalid email or password'));
          return;
        }

        const user: User = { uid: userData.uid, email };
        this.authState.currentUser = user;
        this.persistCurrentUser(user);
        this.notifyListeners();
        
        resolve({ user });
      }, 500);
    });
  }

  async signOut(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.authState.currentUser = null;
        this.clearCurrentUser();
        this.notifyListeners();
        resolve();
      }, 300);
    });
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this.listeners.push(callback);
    
    // Call immediately with current state
    callback(this.authState.currentUser);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners() {
    this.listeners.forEach(callback => {
      callback(this.authState.currentUser);
    });
  }

  get currentUser() {
    return this.authState.currentUser;
  }

  // ---------- Persistence helpers ----------
  private hydrateFromStorage() {
    try {
      if (!this.storage) return;
      const usersRaw = this.storage.getItem(this.USERS_KEY);
      if (usersRaw) {
        this.users = JSON.parse(usersRaw);
      }

      const currentEmail = this.storage.getItem(this.CURRENT_USER_KEY);
      if (currentEmail && this.users[currentEmail]) {
        const { uid } = this.users[currentEmail];
        this.authState.currentUser = { uid, email: currentEmail };
      }
    } catch (_) {
      // ignore persistence errors in mock
    }
  }

  private persistUsers() {
    try {
      if (!this.storage) return;
      this.storage.setItem(this.USERS_KEY, JSON.stringify(this.users));
    } catch (_) {}
  }

  private persistCurrentUser(user: User | null) {
    try {
      if (!this.storage) return;
      if (user) {
        this.storage.setItem(this.CURRENT_USER_KEY, user.email);
      } else {
        this.storage.removeItem(this.CURRENT_USER_KEY);
      }
    } catch (_) {}
  }

  private clearCurrentUser() {
    this.persistCurrentUser(null);
  }
}

// Create singleton instance
const mockAuth = new MockAuth();

export { mockAuth as auth };
export type { User };