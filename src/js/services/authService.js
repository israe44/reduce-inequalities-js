import { loadFromStorage, saveToStorage, removeFromStorage } from './storage.js';

const SESSION_KEY = 'session';

const DEMO_ACCOUNTS = [
  {
    id: 'usr-admin',
    email: 'admin@app.com',
    password: 'admin123',
    role: 'admin',
    fullName: 'Admin Finderr',
    city: 'Paris',
    volunteerId: ''
  },
  {
    id: 'usr-user',
    email: 'user@app.com',
    password: 'user123',
    role: 'user',
    fullName: 'Camille Laurent',
    city: 'Paris',
    volunteerId: 'vol-1'
  }
];

const ADMIN_ONLY_ROUTES = [
  'dashboard',
  'initiatives-manage',
  'volunteers',
  'opportunities',
  'applications-manage',
  'categories'
];

class AuthService {
  getCurrentUser() {
    return loadFromStorage(SESSION_KEY, null);
  }

  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return Boolean(user && user.role === 'admin');
  }

  login(email, password) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const account = DEMO_ACCOUNTS.find(
      (item) => item.email.toLowerCase() === normalizedEmail && item.password === password
    );

    if (!account) {
      return { success: false, user: null };
    }

    const sessionUser = {
      id: account.id,
      email: account.email,
      role: account.role,
      fullName: account.fullName,
      city: account.city,
      volunteerId: account.volunteerId
    };

    saveToStorage(SESSION_KEY, sessionUser);
    return { success: true, user: sessionUser };
  }

  updateSessionUser(updates) {
    const current = this.getCurrentUser();
    if (!current) {
      return null;
    }
    const updated = { ...current, ...updates };
    saveToStorage(SESSION_KEY, updated);
    return updated;
  }

  logout() {
    removeFromStorage(SESSION_KEY);
  }

  canAccessRoute(route) {
    if (!this.isAuthenticated()) {
      return route === 'login';
    }
    if (ADMIN_ONLY_ROUTES.includes(route)) {
      return this.isAdmin();
    }
    return true;
  }

  getDefaultRoute() {
    return this.isAdmin() ? 'dashboard' : 'home';
  }
}

export const authService = new AuthService();
