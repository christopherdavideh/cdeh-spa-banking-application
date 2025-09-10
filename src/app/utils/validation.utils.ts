export class ValidationUtils {
  static isRequired(value: any): boolean {
    return value !== null && value !== undefined && value !== '';
  }

  static isEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static isPhone(phone: string): boolean {
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone.replace(/\s|-/g, ''));
  }

  static isMinLength(value: string, minLength: number): boolean {
    return Boolean(value && value.length >= minLength);
  }

  static isMaxLength(value: string, maxLength: number): boolean {
    return Boolean(value && value.length <= maxLength);
  }

  static isNumber(value: any): boolean {
    return !isNaN(value) && !isNaN(parseFloat(value));
  }

  static isPositiveNumber(value: any): boolean {
    return this.isNumber(value) && parseFloat(value) > 0;
  }

  static isValidIdentification(identification: string): boolean {
    // Ecuadorian ID validation (simplified)
    if (!identification || identification.length !== 10) {
      return false;
    }

    const digits = identification.split('').map(Number);
    const province = parseInt(identification.substring(0, 2));

    if (province < 1 || province > 24) {
      return false;
    }

    // Luhn algorithm validation
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      let digit = digits[i];
      if (i % 2 === 0) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      sum += digit;
    }

    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === digits[9];
  }
}
