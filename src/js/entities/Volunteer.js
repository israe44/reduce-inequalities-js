export class Volunteer {
  constructor({
    id = '',
    fullName = '',
    email = '',
    phone = '',
    city = '',
    skills = [],
    availability = 'weekends',
    status = 'active',
    joinedAt = new Date().toISOString().slice(0, 10)
  } = {}) {
    this.id = id;
    this.fullName = fullName;
    this.email = email;
    this.phone = phone;
    this.city = city;
    this.skills = Array.isArray(skills) ? skills : [];
    this.availability = availability;
    this.status = status;
    this.joinedAt = joinedAt;
  }

  toJSON() {
    return {
      id: this.id,
      fullName: this.fullName,
      email: this.email,
      phone: this.phone,
      city: this.city,
      skills: this.skills,
      availability: this.availability,
      status: this.status,
      joinedAt: this.joinedAt
    };
  }
}
