import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'passwordStrength', async: false })
export class PasswordStrengthConstraint implements ValidatorConstraintInterface {
  validate(password: string): boolean {
    if (!password || typeof password !== 'string') {
      return false;
    }

    // Minimum 8 karakter
    if (password.length < 8) {
      return false;
    }

    // Harus ada huruf besar
    if (!/[A-Z]/.test(password)) {
      return false;
    }

    // Harus ada huruf kecil
    if (!/[a-z]/.test(password)) {
      return false;
    }

    // Harus ada angka
    if (!/[0-9]/.test(password)) {
      return false;
    }

    // Harus ada karakter spesial
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return false;
    }

    return true;
  }

  defaultMessage(): string {
    return 'Password harus minimal 8 karakter, mengandung huruf besar, huruf kecil, angka, dan karakter spesial (!@#$%^&* dll)';
  }
}

/**
 * Decorator validasi kekuatan password.
 * Password harus memenuhi semua kriteria:
 * - Minimal 8 karakter
 * - Mengandung huruf besar (A-Z)
 * - Mengandung huruf kecil (a-z)
 * - Mengandung angka (0-9)
 * - Mengandung karakter spesial
 */
export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: PasswordStrengthConstraint,
    });
  };
}
