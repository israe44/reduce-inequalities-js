export class Opportunity {
  constructor({
    id = '',
    title = '',
    organization = '',
    description = '',
    categoryId = '',
    location = '',
    deadline = '',
    status = 'open',
    requiredSkills = [],
    tags = []
  } = {}) {
    this.id = id;
    this.title = title;
    this.organization = organization;
    this.description = description;
    this.categoryId = categoryId;
    this.location = location;
    this.deadline = deadline;
    this.status = status;
    this.requiredSkills = Array.isArray(requiredSkills) ? requiredSkills : [];
    this.tags = Array.isArray(tags) ? tags : [];
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      organization: this.organization,
      description: this.description,
      categoryId: this.categoryId,
      location: this.location,
      deadline: this.deadline,
      status: this.status,
      requiredSkills: this.requiredSkills,
      tags: this.tags
    };
  }
}
