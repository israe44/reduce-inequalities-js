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
      this.save();
      return { offlineFallback };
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
  }

  window.dataStore = new DataStore();
})();
