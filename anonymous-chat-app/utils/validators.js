const constants = require('./constants');

class Validators {
  static validateUsername(username) {
    if (!username || typeof username !== 'string') {
      return { isValid: false, error: 'Username is required' };
    }

    if (username.length < constants.VALIDATION.USERNAME.MIN_LENGTH) {
      return { 
        isValid: false, 
        error: `Username must be at least ${constants.VALIDATION.USERNAME.MIN_LENGTH} characters long` 
      };
    }

    if (username.length > constants.VALIDATION.USERNAME.MAX_LENGTH) {
      return { 
        isValid: false, 
        error: `Username cannot exceed ${constants.VALIDATION.USERNAME.MAX_LENGTH} characters` 
      };
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      return { 
        isValid: false, 
        error: 'Username can only contain letters, numbers, underscores, and hyphens' 
      };
    }

    return { isValid: true };
  }

  static validateEmail(email) {
    if (!email || typeof email !== 'string') {
      return { isValid: false, error: 'Email is required' };
    }

    if (email.length > constants.VALIDATION.EMAIL.MAX_LENGTH) {
      return { 
        isValid: false, 
        error: `Email cannot exceed ${constants.VALIDATION.EMAIL.MAX_LENGTH} characters` 
      };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { isValid: false, error: 'Invalid email format' };
    }

    return { isValid: true };
  }

  static validatePassword(password) {
    if (!password || typeof password !== 'string') {
      return { isValid: false, error: 'Password is required' };
    }

    if (password.length < constants.VALIDATION.PASSWORD.MIN_LENGTH) {
      return { 
        isValid: false, 
        error: `Password must be at least ${constants.VALIDATION.PASSWORD.MIN_LENGTH} characters long` 
      };
    }

    if (password.length > constants.VALIDATION.PASSWORD.MAX_LENGTH) {
      return { 
        isValid: false, 
        error: `Password cannot exceed ${constants.VALIDATION.PASSWORD.MAX_LENGTH} characters` 
      };
    }

    // Basic password strength check
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);

    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
      return { 
        isValid: false, 
        error: 'Password must contain at least one uppercase letter, one lowercase letter, and one number' 
      };
    }

    return { isValid: true };
  }

  static validateMessage(message) {
    if (!message || typeof message !== 'string') {
      return { isValid: false, error: 'Message is required' };
    }

    const trimmedMessage = message.trim();
    
    if (trimmedMessage.length < constants.VALIDATION.MESSAGE.MIN_LENGTH) {
      return { 
        isValid: false, 
        error: 'Message cannot be empty' 
      };
    }

    if (trimmedMessage.length > constants.VALIDATION.MESSAGE.MAX_LENGTH) {
      return { 
        isValid: false, 
        error: `Message cannot exceed ${constants.VALIDATION.MESSAGE.MAX_LENGTH} characters` 
      };
    }

    // Check for excessive whitespace
    if (trimmedMessage.length === 0) {
      return { isValid: false, error: 'Message cannot be empty' };
    }

    return { isValid: true, message: trimmedMessage };
  }

  static validateGroupName(groupName) {
    if (!groupName || typeof groupName !== 'string') {
      return { isValid: false, error: 'Group name is required' };
    }

    const trimmedName = groupName.trim();
    
    if (trimmedName.length < constants.VALIDATION.GROUP_NAME.MIN_LENGTH) {
      return { 
        isValid: false, 
        error: `Group name must be at least ${constants.VALIDATION.GROUP_NAME.MIN_LENGTH} character long` 
      };
    }

    if (trimmedName.length > constants.VALIDATION.GROUP_NAME.MAX_LENGTH) {
      return { 
        isValid: false, 
        error: `Group name cannot exceed ${constants.VALIDATION.GROUP_NAME.MAX_LENGTH} characters` 
      };
    }

    // Check for allowed characters
    if (!/^[a-zA-Z0-9\s\-_💬️]+$/.test(trimmedName)) {
      return { 
        isValid: false, 
        error: 'Group name can only contain letters, numbers, spaces, hyphens, underscores, and emojis' 
      };
    }

    return { isValid: true, groupName: trimmedName };
  }

  static validatePagination(page, limit) {
    const pageNum = parseInt(page) || constants.PAGINATION.DEFAULT_PAGE;
    const limitNum = parseInt(limit) || constants.PAGINATION.DEFAULT_LIMIT;

    if (pageNum < 1) {
      return { isValid: false, error: 'Page must be greater than 0' };
    }

    if (limitNum < 1 || limitNum > constants.PAGINATION.MAX_LIMIT) {
      return { 
        isValid: false, 
        error: `Limit must be between 1 and ${constants.PAGINATION.MAX_LIMIT}` 
      };
    }

    return { 
      isValid: true, 
      page: pageNum, 
      limit: limitNum,
      offset: (pageNum - 1) * limitNum 
    };
  }

  static sanitizeHtml(html) {
    if (typeof html !== 'string') return '';

    return html
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '');
  }
}

module.exports = Validators;