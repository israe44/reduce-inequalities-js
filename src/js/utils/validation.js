export function isRequired(value) {
  if (value === null || value === undefined) {
    return false;
  }
  return String(value).trim().length > 0;
}

export function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(String(email || '').trim());
}

export function isPositiveNumber(value) {
  const parsed = Number(value);
  return !Number.isNaN(parsed) && parsed > 0;
}

export function isNonNegativeNumber(value) {
  const parsed = Number(value);
  return !Number.isNaN(parsed) && parsed >= 0;
}

export function validateFields(rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, checks]) => {
    for (const check of checks) {
      if (!check.valid) {
        errors[field] = check.message;
        break;
      }
    }
  });
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
