import { ValidationUtils } from './validation.utils';

describe('ValidationUtils', () => {
  describe('isRequired', () => {
    it('should return true for valid values', () => {
      expect(ValidationUtils.isRequired('test')).toBe(true);
      expect(ValidationUtils.isRequired(123)).toBe(true);
      expect(ValidationUtils.isRequired(0)).toBe(true);
      expect(ValidationUtils.isRequired(false)).toBe(true);
    });

    it('should return false for invalid values', () => {
      expect(ValidationUtils.isRequired('')).toBe(false);
      expect(ValidationUtils.isRequired(null)).toBe(false);
      expect(ValidationUtils.isRequired(undefined)).toBe(false);
    });
  });

  describe('isEmail', () => {
    it('should return true for valid emails', () => {
      expect(ValidationUtils.isEmail('test@example.com')).toBe(true);
      expect(ValidationUtils.isEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should return false for invalid emails', () => {
      expect(ValidationUtils.isEmail('invalid.email')).toBe(false);
      expect(ValidationUtils.isEmail('@domain.com')).toBe(false);
      expect(ValidationUtils.isEmail('test@')).toBe(false);
    });
  });

  describe('isPhone', () => {
    it('should return true for valid phone numbers', () => {
      expect(ValidationUtils.isPhone('0987654321')).toBe(true);
      expect(ValidationUtils.isPhone('098-765-4321')).toBe(true);
      expect(ValidationUtils.isPhone('098 765 4321')).toBe(true);
    });

    it('should return false for invalid phone numbers', () => {
      expect(ValidationUtils.isPhone('123')).toBe(false);
      expect(ValidationUtils.isPhone('12345678901')).toBe(false);
      expect(ValidationUtils.isPhone('abcd123456')).toBe(false);
    });
  });

  describe('isValidIdentification', () => {
    it('should return true for valid Ecuadorian IDs', () => {
      expect(ValidationUtils.isValidIdentification('1722249545')).toBe(true);
    });

    it('should return false for invalid Ecuadorian IDs', () => {
      expect(ValidationUtils.isValidIdentification('123456789')).toBe(false);
      expect(ValidationUtils.isValidIdentification('12345678901')).toBe(false);
      expect(ValidationUtils.isValidIdentification('0000000000')).toBe(false);
      expect(ValidationUtils.isValidIdentification('9999999999')).toBe(false);
    });
  });

  describe('isMinLength', () => {
    it('should return true when string meets minimum length', () => {
      expect(ValidationUtils.isMinLength('hello', 3)).toBe(true);
      expect(ValidationUtils.isMinLength('hello', 5)).toBe(true);
    });

    it('should return false when string does not meet minimum length', () => {
      expect(ValidationUtils.isMinLength('hi', 3)).toBe(false);
      expect(ValidationUtils.isMinLength('', 1)).toBe(false);
    });
  });

  describe('isNumber', () => {
    it('should return true for valid numbers', () => {
      expect(ValidationUtils.isNumber(123)).toBe(true);
      expect(ValidationUtils.isNumber('123')).toBe(true);
      expect(ValidationUtils.isNumber('123.45')).toBe(true);
      expect(ValidationUtils.isNumber('-123')).toBe(true);
    });

    it('should return false for invalid numbers', () => {
      expect(ValidationUtils.isNumber('abc')).toBe(false);
      expect(ValidationUtils.isNumber('')).toBe(false);
      expect(ValidationUtils.isNumber('12a3')).toBe(false);
    });
  });

  describe('isPositiveNumber', () => {
    it('should return true for positive numbers', () => {
      expect(ValidationUtils.isPositiveNumber(123)).toBe(true);
      expect(ValidationUtils.isPositiveNumber('123.45')).toBe(true);
      expect(ValidationUtils.isPositiveNumber(0.1)).toBe(true);
    });

    it('should return false for non-positive numbers', () => {
      expect(ValidationUtils.isPositiveNumber(0)).toBe(false);
      expect(ValidationUtils.isPositiveNumber(-123)).toBe(false);
      expect(ValidationUtils.isPositiveNumber('abc')).toBe(false);
    });
  });
});
