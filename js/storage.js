(function () {
  const { STORAGE_KEYS, FALLBACK_SEED, PUBLIC_API_URL } = window.MOUBADARA_CONFIG;

  class DataStore {
    constructor() {
      this.state = null;
      this.weather = null;
    }

    async init() {
      const saved = localStorage.getItem(STORAGE_KEYS.DATA);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.initiatives) && Array.isArray(parsed.categories)) {
            this.state = parsed;
            this.ensureCollections();
            return { offlineFallback: false };
          }
        } catch (error) {
          localStorage.removeItem(STORAGE_KEYS.DATA);
        }
      }
      return this.fetchSeedData();
    }

    async fetchSeedData() {
      let offlineFallback = false;
      try {
        const response = await fetch('data/seed.json');
        if (!response.ok) throw new Error('Seed HTTP error');
        this.state = await response.json();
      } catch (error) {
        this.state = JSON.parse(JSON.stringify(FALLBACK_SEED));
        offlineFallback = true;
      }
      this.ensureCollections();
      this.save();
      return { offlineFallback };
    }

    ensureCollections() {
      if (!this.state) return;
      const defaults = {
        trainings: FALLBACK_SEED.trainings || [],
        participations: FALLBACK_SEED.participations || [],
        notifications: FALLBACK_SEED.notifications || [],
        profiles: FALLBACK_SEED.profiles || []
      };
      let changed = false;
      Object.keys(defaults).forEach((key) => {
        if (!Array.isArray(this.state[key])) {
          this.state[key] = JSON.parse(JSON.stringify(defaults[key]));
          changed = true;
        }
      });
      if (changed) this.save();
    }

    async fetchPublicWeather() {
      try {
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Weather timeout')), 3500);
        });
        const response = await Promise.race([fetch(PUBLIC_API_URL), timeoutPromise]);
        if (!response.ok) return null;
        const payload = await response.json();
        if (payload && payload.current && typeof payload.current.temperature_2m === 'number') {
          this.weather = {
            temperature: payload.current.temperature_2m
          };
          localStorage.setItem(STORAGE_KEYS.WEATHER, JSON.stringify(this.weather));
          return this.weather;
        }
      } catch (error) {
        try {
          const cached = localStorage.getItem(STORAGE_KEYS.WEATHER);
          this.weather = cached ? JSON.parse(cached) : null;
        } catch (parseErr) {
          this.weather = null;
        }
      }
      return this.weather;
    }

    save() {
      localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(this.state));
    }

    async resetData() {
      localStorage.removeItem(STORAGE_KEYS.DATA);
      return this.fetchSeedData();
    }

    getAll(entity) {
      const items = this.state && Array.isArray(this.state[entity]) ? this.state[entity] : [];
      if (entity === 'categories') {
        return items.map((cat) => ({
          ...cat,
          initiativesCount: this.state.initiatives.filter((ini) => ini.categoryId === cat.id).length
        }));
      }
      if (entity === 'organizers') {
        return items.map((org) => ({
          ...org,
          initiativesCount: this.state.initiatives.filter((ini) => ini.organizerId === org.id).length
        }));
      }
      return items.map((item) => ({ ...item }));
    }

    getById(entity, id) {
      return this.getAll(entity).find((item) => item.id === id) || null;
    }

    create(entity, record) {
      const prefix = entity.slice(0, 3);
      const newRecord = {
        ...record,
        id: `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      };
      this.state[entity].unshift(newRecord);
      this.save();
      return newRecord;
    }

    update(entity, id, changes) {
      this.state[entity] = this.state[entity].map((item) =>
        item.id === id ? { ...item, ...changes } : item
      );
      this.save();
      return this.getById(entity, id);
    }

    remove(entity, id) {
      if (entity === 'categories') {
        const linked = this.state.initiatives.filter((ini) => ini.categoryId === id).length;
        if (linked > 0) return { ok: false, key: 'errDeleteLinkedCategory', count: linked };
      }
      if (entity === 'organizers') {
        const linked = this.state.initiatives.filter((ini) => ini.organizerId === id).length;
        if (linked > 0) return { ok: false, key: 'errDeleteLinkedOrganizer', count: linked };
      }
      if (entity === 'initiatives') {
        const linked = this.state.donations.filter((don) => don.initiativeId === id).length;
        if (linked > 0) return { ok: false, key: 'errDeleteLinkedInitiative', count: linked };
      }
      this.state[entity] = this.state[entity].filter((item) => item.id !== id);
      this.save();
      return { ok: true };
    }

    getProfile(email, fallbackName = '') {
      this.ensureCollections();
      const normalized = (email || '').trim().toLowerCase();
      const existing = this.state.profiles.find((p) => p.email.toLowerCase() === normalized);
      if (existing) return { ...existing, documents: [...(existing.documents || [])] };
      return {
        email: normalized,
        fullName: fallbackName,
        phone: '',
        city: 'Casablanca',
        bio: '',
        skills: '',
        documents: []
      };
    }

    saveProfile(email, profileData) {
      this.ensureCollections();
      const normalized = (email || '').trim().toLowerCase();
      const idx = this.state.profiles.findIndex((p) => p.email.toLowerCase() === normalized);
      const updated = {
        ...this.getProfile(normalized),
        ...profileData,
        email: normalized
      };
      if (idx >= 0) {
        this.state.profiles[idx] = updated;
      } else {
        this.state.profiles.push(updated);
      }
      this.save();
      return updated;
    }

    getUserNotifications(email) {
      this.ensureCollections();
      const normalized = (email || '').trim().toLowerCase();
      return this.state.notifications
        .filter((n) => n.userEmail.toLowerCase() === normalized)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    addNotification({ userEmail, titleKey = 'notifInfoTitle', message, type = 'info' }) {
      this.ensureCollections();
      const entry = {
        id: `not-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userEmail: (userEmail || '').trim().toLowerCase(),
        titleKey,
        message,
        type,
        read: false,
        createdAt: new Date().toISOString()
      };
      this.state.notifications.unshift(entry);
      this.save();
      return entry;
    }

    markNotificationRead(id) {
      this.ensureCollections();
      this.state.notifications = this.state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
      this.save();
    }

    markAllNotificationsRead(email) {
      this.ensureCollections();
      const normalized = (email || '').trim().toLowerCase();
      this.state.notifications = this.state.notifications.map((n) =>
        n.userEmail.toLowerCase() === normalized ? { ...n, read: true } : n
      );
      this.save();
    }
  }

  window.dataStore = new DataStore();
})();
