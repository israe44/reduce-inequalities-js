export class Initiative {
  constructor({
    id = '',
    title = '',
    description = '',
    categoryId = '',
    location = '',
    city = '',
    startDate = '',
    endDate = '',
    organizer = '',
    volunteersNeeded = 10,
    currentVolunteers = 0,
    status = 'active',
    image = '',
    createdAt = new Date().toISOString().slice(0, 10)
  } = {}) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.categoryId = categoryId;
    this.location = location;
    this.city = city;
    this.startDate = startDate;
    this.endDate = endDate;
    this.organizer = organizer;
    this.volunteersNeeded = Number(volunteersNeeded) || 1;
    this.currentVolunteers = Number(currentVolunteers) || 0;
    this.status = status;
    this.image = image;
    this.createdAt = createdAt;
  }

  getProgressPercentage() {
    if (this.volunteersNeeded <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.currentVolunteers / this.volunteersNeeded) * 100));
  }

  isFull() {
    return this.currentVolunteers >= this.volunteersNeeded;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      categoryId: this.categoryId,
      location: this.location,
      city: this.city,
      startDate: this.startDate,
      endDate: this.endDate,
      organizer: this.organizer,
      volunteersNeeded: this.volunteersNeeded,
      currentVolunteers: this.currentVolunteers,
      status: this.status,
      image: this.image,
      createdAt: this.createdAt
    };
  }
}
