export class Application {
  constructor({
    id = '',
    userId = '',
    volunteerId = '',
    initiativeId = '',
    applicationDate = new Date().toISOString().slice(0, 10),
    status = 'pending',
    motivation = ''
  } = {}) {
    this.id = id;
    this.userId = userId;
    this.volunteerId = volunteerId;
    this.initiativeId = initiativeId;
    this.applicationDate = applicationDate;
    this.status = status;
    this.motivation = motivation;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      volunteerId: this.volunteerId,
      initiativeId: this.initiativeId,
      applicationDate: this.applicationDate,
      status: this.status,
      motivation: this.motivation
    };
  }
}
