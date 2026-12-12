export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

export type PasswordChecks = {
  minLength: boolean;
  hasLower: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
};

export const PASSWORD_MIN_LENGTH = 8;

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };
}

export function scorePassword(password: string): {
  score: number;
  level: PasswordStrengthLevel;
  checks: PasswordChecks;
} {
  if (!password) {
    return {
      score: 0,
      level: "empty",
      checks: getPasswordChecks(""),
    };
  }

  const checks = getPasswordChecks(password);
  const score = [
    checks.minLength,
    checks.hasLower,
    checks.hasUpper,
    checks.hasNumber,
    checks.hasSymbol,
  ].filter(Boolean).length;

  let level: PasswordStrengthLevel = "weak";
  if (score >= 5) level = "strong";
  else if (score === 4) level = "good";
  else if (score === 3) level = "fair";
  else level = "weak";

  return { score, level, checks };
}

export function isStrongPassword(password: string) {
  const { checks } = scorePassword(password);
  return (
    checks.minLength &&
    checks.hasLower &&
    checks.hasUpper &&
    checks.hasNumber &&
    checks.hasSymbol
  );
}

export const STRONG_PASSWORD_HINT =
  "Use no mínimo 8 caracteres, com letra maiúscula, minúscula, número e símbolo.";

export const STRONG_PASSWORD_ERROR =
  "Senha fraca. Use 8+ caracteres com maiúscula, minúscula, número e símbolo.";
