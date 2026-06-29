// ==========================================
// Client-side Validators
// ==========================================

const Validators = {
  required: (val) => val && val.trim().length > 0,

  email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),

  minLength: (val, n) => val && val.trim().length >= n,

  validateUserForm(fields) {
    const errors = {};

    if (!this.required(fields.firstName)) {
      errors.firstName = 'First name is required.';
    } else if (!this.minLength(fields.firstName, 2)) {
      errors.firstName = 'First name must be at least 2 characters.';
    }

    if (!this.required(fields.lastName)) {
      errors.lastName = 'Last name is required.';
    } else if (!this.minLength(fields.lastName, 2)) {
      errors.lastName = 'Last name must be at least 2 characters.';
    }

    if (!this.required(fields.email)) {
      errors.email = 'Email is required.';
    } else if (!this.email(fields.email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!this.required(fields.department)) {
      errors.department = 'Department is required.';
    }

    return { valid: Object.keys(errors).length === 0, errors };
  },
};
