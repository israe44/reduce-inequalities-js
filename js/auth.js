(function () {
  const { STORAGE_KEYS, USERS } = window.MOUBADARA_CONFIG;

  const getStoredUsers = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USERS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  };

  const getAllUsers = () => [...USERS, ...getStoredUsers()];

  const computeInitials = (name = '') => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const getSession = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  };

  const login = (email = '', password = '') => {
    const normalized = email.trim().toLowerCase();
    const matched = getAllUsers().find(
      (user) => user.email.toLowerCase() === normalized && user.password === password
    );
    if (!matched) return null;
    const sessionUser = {
      email: matched.email,
      name: matched.name,
      role: matched.role,
      initials: matched.initials || computeInitials(matched.name)
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionUser));
    return sessionUser;
  };

  const signup = ({ name = '', email = '', password = '', city = 'Casablanca' }) => {
    const normalized = email.trim().toLowerCase();
    if (getAllUsers().some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, key: 'errEmailExists' };
    }
    const newUser = {
      email: normalized,
      password,
      name: name.trim(),
      role: 'user',
      initials: computeInitials(name)
    };
    const stored = getStoredUsers();
    stored.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(stored));

    if (window.dataStore) {
      window.dataStore.saveProfile(normalized, {
        fullName: newUser.name,
        city
      });
    }

    const sessionUser = {
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      initials: newUser.initials
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionUser));
    return { ok: true, user: sessionUser };
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  };

  const isAuthenticated = () => Boolean(getSession());

  window.auth = {
    getSession,
    login,
    signup,
    logout,
    isAuthenticated
  };
})();
