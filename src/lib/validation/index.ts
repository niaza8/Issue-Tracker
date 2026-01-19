/**
 * Validation module exports.
 * Centralized exports for all validation schemas and utilities.
 */

export {
  // Schemas
  passwordSchema,
  passwordConfirmationSchema,

  // Types
  type Password,
  type PasswordConfirmation,
  type PasswordStrength,
  type PasswordRequirement,
  type PasswordConfirmationResult,

  // Constants
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  SPECIAL_CHARACTERS,

  // Functions
  calculatePasswordStrength,
  checkPasswordRequirements,
  isPasswordValid,
  getFailedRequirements,
  getPassedRequirements,
} from './password'
