import { Initiative } from '../entities/Initiative.js';
import { Opportunity } from '../entities/Opportunity.js';
import { Application } from '../entities/Application.js';
import { Volunteer } from '../entities/Volunteer.js';
import { Category } from '../entities/Category.js';
import { loadFromStorage, saveToStorage, removeFromStorage } from './storage.js';
import { generateId } from '../utils/helpers.js';

const DATA_STORAGE_KEY = 'app_data';

const ENTITY_CLASSES = {
  initiatives: Initiative,
  opportunities: Opportunity,
  applications: Application,
  volunteers: Volunteer,
  categories: Category
};

const ID_PREFIXES = {
  initiatives: 'ini',
  opportunities: 'opp',
  applications: 'app',
  volunteers: 'vol',
  categories: 'cat'
};

class DataService {
  constructor() {
    this.state = {
      initiatives: [],
      opportunities: [],
      applications: [],
      volunteers: [],
      categories: [],
      communityPosts: []
    };
    this.initialized = false;
  }

  async initialize(forceReset = false) {
    if (this.initialized && !forceReset) {
      return this.state;
    }

    if (!forceReset) {
      const cached = loadFromStorage(DATA_STORAGE_KEY);
      if (cached && Array.isArray(cached.initiatives)) {
        this.hydrateState(cached);
        this.initialized = true;
        return this.state;
      }
    }

    try {
      const response = await fetch('/data/initial-data.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rawData = await response.json();
      this.hydrateState(rawData);
      this.persist();
      this.initialized = true;
      return this.state;
    } catch (error) {
      console.error(error);
      this.initialized = true;
      return this.state;
    }
  }

  hydrateState(rawData) {
    this.state.initiatives = (rawData.initiatives || []).map((item) => new Initiative(item));
    this.state.opportunities = (rawData.opportunities || []).map((item) => new Opportunity(item));
    this.state.applications = (rawData.applications || []).map((item) => new Application(item));
    this.state.volunteers = (rawData.volunteers || []).map((item) => new Volunteer(item));
    this.state.categories = (rawData.categories || []).map((item) => new Category(item));
    this.state.communityPosts = Array.isArray(rawData.communityPosts) ? rawData.communityPosts : [];
  }

  persist() {
    const serializable = {
      initiatives: this.state.initiatives.map((item) => item.toJSON()),
      opportunities: this.state.opportunities.map((item) => item.toJSON()),
      applications: this.state.applications.map((item) => item.toJSON()),
      volunteers: this.state.volunteers.map((item) => item.toJSON()),
      categories: this.state.categories.map((item) => item.toJSON()),
      communityPosts: this.state.communityPosts
    };
    saveToStorage(DATA_STORAGE_KEY, serializable);
  }

  async resetDemoData() {
    removeFromStorage(DATA_STORAGE_KEY);
    return this.initialize(true);
  }

  getAll(entityName) {
    return this.state[entityName] || [];
  }

  getById(entityName, id) {
    return this.getAll(entityName).find((item) => item.id === id) || null;
  }

  create(entityName, payload) {
    const EntityClass = ENTITY_CLASSES[entityName];
    if (!EntityClass) {
      return null;
    }
    const prefix = ID_PREFIXES[entityName] || 'item';
    const record = new EntityClass({
      ...payload,
      id: payload.id || generateId(prefix)
    });
    this.state[entityName].unshift(record);
    this.persist();
    return record;
  }

  update(entityName, id, updates) {
    const list = this.getAll(entityName);
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) {
      return null;
    }
    const EntityClass = ENTITY_CLASSES[entityName];
    const merged = new EntityClass({
      ...list[index].toJSON(),
      ...updates,
      id
    });
    list[index] = merged;
    this.persist();
    return merged;
  }

  remove(entityName, id) {
    const list = this.getAll(entityName);
    const nextList = list.filter((item) => item.id !== id);
    if (nextList.length === list.length) {
      return false;
    }
    this.state[entityName] = nextList;
    if (entityName === 'initiatives') {
      this.state.applications = this.state.applications.filter((app) => app.initiativeId !== id);
    }
    if (entityName === 'volunteers') {
      this.state.applications = this.state.applications.filter((app) => app.volunteerId !== id);
    }
    this.persist();
    return true;
  }

  getCategoryById(categoryId) {
    return this.getById('categories', categoryId);
  }

  getInitiativeById(initiativeId) {
    return this.getById('initiatives', initiativeId);
  }

  getVolunteerById(volunteerId) {
    return this.getById('volunteers', volunteerId);
  }

  getVolunteerByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    return this.state.volunteers.find((vol) => vol.email.toLowerCase() === normalized) || null;
  }

  getApplicationsByUser(userId) {
    return this.state.applications.filter((app) => app.userId === userId);
  }

  getApplicationsByInitiative(initiativeId) {
    return this.state.applications.filter((app) => app.initiativeId === initiativeId);
  }

  getInitiativeCountByCategory(categoryId) {
    return this.state.initiatives.filter((item) => item.categoryId === categoryId).length;
  }

  getCommunityPosts() {
    return this.state.communityPosts;
  }

  likeCommunityPost(postId) {
    const post = this.state.communityPosts.find((item) => item.id === postId);
    if (!post) {
      return null;
    }
    post.likes += 1;
    this.persist();
    return post;
  }
}

export const dataService = new DataService();
