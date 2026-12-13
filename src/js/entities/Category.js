export class Category {
  constructor({
    id = '',
    name = '',
    description = '',
    color = '#16A34A'
  } = {}) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.color = color;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      color: this.color
    };
  }
}
