export function validateProfileDraft(draft) {
  const errors = {}
  if (!draft.fullName.trim()) errors.fullName = 'Enter your full name.'
  else if (draft.fullName.trim().length > 80) errors.fullName = 'Name must be 80 characters or fewer.'
  if (!draft.username.trim()) errors.username = 'Choose a username.'
  else if (!/^[a-zA-Z0-9._-]{3,24}$/.test(draft.username.trim())) errors.username = 'Use 3–24 letters, numbers, dots, underscores or hyphens.'
  if (!draft.email.trim()) errors.email = 'Enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) errors.email = 'Enter a valid email address.'
  if (draft.bio.length > 240) errors.bio = 'Bio must be 240 characters or fewer.'
  return errors
}
