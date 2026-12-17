export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

/** Password rules: 8+ characters with at least one uppercase and one lowercase letter. */
export function passwordIssues(password: string) {
  const issues: string[] = []
  // Better Auth rejects passwords shorter than 8 characters.
  if (password.length < 8) issues.push("At least 8 characters")
  if (!/[A-Z]/.test(password)) issues.push("One uppercase letter")
  if (!/[a-z]/.test(password)) issues.push("One lowercase letter")
  return issues
}

export function isValidImageUrl(value: string) {
  try {
    const url = new URL(value.trim())
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}
