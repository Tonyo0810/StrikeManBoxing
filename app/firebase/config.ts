// For demo purposes, we'll use mock authentication
// In production, replace this with real Firebase configuration

// Import mock authentication
export { auth } from './mockAuth';

// Mock Firestore for demo
export const db = {
  collection: (name: string) => ({
    add: (data: any) => Promise.resolve({ id: `mock_${Date.now()}` }),
    doc: (id: string) => ({
      get: () => Promise.resolve({ exists: false, data: () => null }),
      set: (data: any) => Promise.resolve(),
      update: (data: any) => Promise.resolve(),
      delete: () => Promise.resolve()
    })
  })
};

// Mock Firebase app
export default {
  name: 'mock-firebase-app'
};
