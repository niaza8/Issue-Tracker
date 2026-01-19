import { z } from 'zod'

// =============================================================================
// TypeScript Interfaces
// =============================================================================

/**
 * Represents the strength assessment of a password.
 * @property score - Numeric score from 0 to 100
 * @property level - Qualitative strength level
 * @property feedback - Array of suggestions for improving the password
 */
export interface PasswordStrength {
  score: number
  level: 'weak' | 'fair' | 'good' | 'strong' | 'excellent'
  feedback: string[]
}

/**
 * Represents a single password requirement and whether it has been met.
 * @property met - Whether the requirement is satisfied
 * @property message - Human-readable description of the requirement
 */
export interface PasswordRequirement {
  met: boolean
  message: string
}

/**
 * Result of password validation with confirmation.
 */
export interface PasswordConfirmationResult {
  password: string
  confirmPassword: string
}

// =============================================================================
// Constants
// =============================================================================

/** Minimum password length */
export const PASSWORD_MIN_LENGTH = 12

/** Maximum password length (prevents DoS via bcrypt) */
export const PASSWORD_MAX_LENGTH = 128

/** Set of allowed special characters */
export const SPECIAL_CHARACTERS = '!@#$%^&*(),.?":{}|<>'

/** Regular expression patterns for password validation */
const PATTERNS = {
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /[0-9]/,
  special: /[!@#$%^&*(),.?":{}|<>]/,
} as const

// =============================================================================
// Zod Password Schema
// =============================================================================

/**
 * Zod schema for password validation with comprehensive security requirements.
 *
 * Requirements:
 * - Minimum 12 characters
 * - Maximum 128 characters (prevents DoS via bcrypt)
 * - At least one uppercase letter (A-Z)
 * - At least one lowercase letter (a-z)
 * - At least one number (0-9)
 * - At least one special character (!@#$%^&*(),.?":{}|<>)
 *
 * @example
 * ```ts
 * const result = passwordSchema.safeParse('MySecureP@ss123')
 * if (result.success) {
 *   console.log('Password is valid')
 * } else {
 *   console.log(result.error.errors)
 * }
 * ```
 */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, {
    message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    message: `Password must not exceed ${PASSWORD_MAX_LENGTH} characters`,
  })
  .refine((password) => PATTERNS.uppercase.test(password), {
    message: 'Password must contain at least one uppercase letter (A-Z)',
  })
  .refine((password) => PATTERNS.lowercase.test(password), {
    message: 'Password must contain at least one lowercase letter (a-z)',
  })
  .refine((password) => PATTERNS.number.test(password), {
    message: 'Password must contain at least one number (0-9)',
  })
  .refine((password) => PATTERNS.special.test(password), {
    message: `Password must contain at least one special character (${SPECIAL_CHARACTERS})`,
  })

/**
 * TypeScript type inferred from the password schema.
 */
export type Password = z.infer<typeof passwordSchema>

// =============================================================================
// Password Confirmation Schema
// =============================================================================

/**
 * Zod schema for forms requiring password confirmation.
 * Validates both password fields and ensures they match.
 *
 * @example
 * ```ts
 * const result = passwordConfirmationSchema.safeParse({
 *   password: 'MySecureP@ss123',
 *   confirmPassword: 'MySecureP@ss123'
 * })
 * ```
 */
export const passwordConfirmationSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

/**
 * TypeScript type inferred from the password confirmation schema.
 */
export type PasswordConfirmation = z.infer<typeof passwordConfirmationSchema>

// =============================================================================
// Password Strength Calculator
// =============================================================================

/**
 * Calculates the strength of a password based on multiple factors.
 *
 * Scoring factors:
 * - Length: Up to 25 points (12-24 chars scale)
 * - Character variety: Up to 40 points (10 each for uppercase, lowercase, numbers, special)
 * - Length bonus: Up to 15 points for passwords 16+ characters
 * - Pattern penalties: Deductions for common patterns
 * - Entropy bonus: Up to 20 points for character distribution
 *
 * @param password - The password to evaluate
 * @returns PasswordStrength object with score, level, and feedback
 *
 * @example
 * ```ts
 * const strength = calculatePasswordStrength('MySecureP@ss123')
 * console.log(strength.score) // e.g., 75
 * console.log(strength.level) // e.g., 'good'
 * console.log(strength.feedback) // e.g., ['Consider using 16+ characters for better security']
 * ```
 */
export function calculatePasswordStrength(password: string): PasswordStrength {
  let score = 0
  const feedback: string[] = []

  if (!password) {
    return {
      score: 0,
      level: 'weak',
      feedback: ['Please enter a password'],
    }
  }

  const length = password.length

  // Length scoring (up to 25 points)
  if (length >= PASSWORD_MIN_LENGTH) {
    // Scale from 12-24 characters (15 points base + up to 10 more)
    const lengthScore = Math.min(25, 15 + Math.floor((length - PASSWORD_MIN_LENGTH) * (10 / 12)))
    score += lengthScore
  } else {
    // Partial credit for shorter passwords
    score += Math.floor((length / PASSWORD_MIN_LENGTH) * 15)
    feedback.push(`Use at least ${PASSWORD_MIN_LENGTH} characters`)
  }

  // Character variety scoring (up to 40 points - 10 each)
  const hasUppercase = PATTERNS.uppercase.test(password)
  const hasLowercase = PATTERNS.lowercase.test(password)
  const hasNumber = PATTERNS.number.test(password)
  const hasSpecial = PATTERNS.special.test(password)

  if (hasUppercase) {
    score += 10
  } else {
    feedback.push('Add uppercase letters (A-Z)')
  }

  if (hasLowercase) {
    score += 10
  } else {
    feedback.push('Add lowercase letters (a-z)')
  }

  if (hasNumber) {
    score += 10
  } else {
    feedback.push('Add numbers (0-9)')
  }

  if (hasSpecial) {
    score += 10
  } else {
    feedback.push(`Add special characters (${SPECIAL_CHARACTERS})`)
  }

  // Length bonus for extra long passwords (up to 15 points)
  if (length >= 16) {
    const lengthBonus = Math.min(15, Math.floor((length - 16) / 2) + 5)
    score += lengthBonus
  } else if (length >= PASSWORD_MIN_LENGTH) {
    feedback.push('Consider using 16+ characters for better security')
  }

  // Pattern penalties
  const commonPatterns = [
    /^[a-z]+$/i, // All letters
    /^[0-9]+$/, // All numbers
    /(.)\1{2,}/, // Repeated characters (3+)
    /^(?:abc|123|qwerty|password|admin)/i, // Common starts
    /(?:123|abc|qwe)$/i, // Common endings
  ]

  let patternPenalty = 0
  for (const pattern of commonPatterns) {
    if (pattern.test(password)) {
      patternPenalty += 5
    }
  }

  if (patternPenalty > 0) {
    score = Math.max(0, score - patternPenalty)
    if (patternPenalty >= 10) {
      feedback.push('Avoid common patterns and repeated characters')
    }
  }

  // Entropy bonus - reward character distribution (up to 20 points)
  const uniqueChars = new Set(password).size
  const uniqueRatio = uniqueChars / length
  if (uniqueRatio > 0.7) {
    score += Math.min(20, Math.floor(uniqueRatio * 20))
  } else if (uniqueRatio < 0.5 && length >= PASSWORD_MIN_LENGTH) {
    feedback.push('Use more varied characters')
  }

  // Ensure score is within bounds
  score = Math.min(100, Math.max(0, score))

  // Determine level based on score
  let level: PasswordStrength['level']
  if (score < 30) {
    level = 'weak'
  } else if (score < 50) {
    level = 'fair'
  } else if (score < 70) {
    level = 'good'
  } else if (score < 90) {
    level = 'strong'
  } else {
    level = 'excellent'
  }

  // Add encouragement for good passwords
  if (feedback.length === 0 && score >= 70) {
    feedback.push('Great password!')
  }

  return {
    score,
    level,
    feedback,
  }
}

// =============================================================================
// Password Requirements Checker
// =============================================================================

/**
 * Checks a password against all requirements and returns detailed status.
 * Useful for displaying real-time feedback as users type their password.
 *
 * @param password - The password to check
 * @returns Array of PasswordRequirement objects showing pass/fail status
 *
 * @example
 * ```ts
 * const requirements = checkPasswordRequirements('MyPass123')
 * requirements.forEach(req => {
 *   console.log(`${req.met ? 'PASS' : 'FAIL'}: ${req.message}`)
 * })
 * ```
 */
export function checkPasswordRequirements(password: string): PasswordRequirement[] {
  const requirements: PasswordRequirement[] = [
    {
      met: password.length >= PASSWORD_MIN_LENGTH,
      message: `At least ${PASSWORD_MIN_LENGTH} characters`,
    },
    {
      met: password.length <= PASSWORD_MAX_LENGTH,
      message: `No more than ${PASSWORD_MAX_LENGTH} characters`,
    },
    {
      met: PATTERNS.uppercase.test(password),
      message: 'At least one uppercase letter (A-Z)',
    },
    {
      met: PATTERNS.lowercase.test(password),
      message: 'At least one lowercase letter (a-z)',
    },
    {
      met: PATTERNS.number.test(password),
      message: 'At least one number (0-9)',
    },
    {
      met: PATTERNS.special.test(password),
      message: `At least one special character (${SPECIAL_CHARACTERS})`,
    },
  ]

  return requirements
}

/**
 * Checks if all password requirements are met.
 *
 * @param password - The password to validate
 * @returns true if all requirements are met, false otherwise
 *
 * @example
 * ```ts
 * if (isPasswordValid('MySecureP@ss123')) {
 *   console.log('Password meets all requirements')
 * }
 * ```
 */
export function isPasswordValid(password: string): boolean {
  return checkPasswordRequirements(password).every((req) => req.met)
}

/**
 * Gets only the failed password requirements.
 * Useful for displaying error messages.
 *
 * @param password - The password to check
 * @returns Array of PasswordRequirement objects that failed
 *
 * @example
 * ```ts
 * const failures = getFailedRequirements('weak')
 * failures.forEach(req => console.log(`Missing: ${req.message}`))
 * ```
 */
export function getFailedRequirements(password: string): PasswordRequirement[] {
  return checkPasswordRequirements(password).filter((req) => !req.met)
}

/**
 * Gets only the passed password requirements.
 * Useful for displaying progress indicators.
 *
 * @param password - The password to check
 * @returns Array of PasswordRequirement objects that passed
 */
export function getPassedRequirements(password: string): PasswordRequirement[] {
  return checkPasswordRequirements(password).filter((req) => req.met)
}
