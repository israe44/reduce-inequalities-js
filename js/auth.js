(function () {
  const { STORAGE_KEYS, USERS } = window.MOUBADARA_CONFIG;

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
    const matched = USERS.find(
      (user) => user.email.toLowerCase() === normalized && user.password === password
    );
    if (!matched) return null;
    const sessionUser = {
      email: matched.email,
      name: matched.name,
      role: matched.role,
      initials: matched.initials
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionUser));
    return sessionUser;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  };

  const isAuthenticated = () => Boolean(getSession());

  window.auth = {
    getSession,
    login,
    logout,
    isAuthenticated
  };
})();
