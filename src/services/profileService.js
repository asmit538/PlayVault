import { updateCurrentUser } from './auth.js'

const PROFILE_PREFIX = 'playvault_profile_v1:'

export const DEFAULT_WIDGETS = {
  favoriteTeams: true,
  recommendedMatches: true,
  news: true,
  weather: true,
}

function storageKey(email = '') {
  return `${PROFILE_PREFIX}${email.trim().toLowerCase()}`
}

function safeRead(key) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    try { localStorage.removeItem(key) } catch { /* storage may be unavailable */ }
    return null
  }
}

function usernameFrom(user) {
  return (user?.email || user?.name || 'playvault-member')
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24) || 'playvault-member'
}

function createDefaultProfile(user) {
  return {
    fullName: user?.name || '',
    username: usernameFrom(user),
    email: user?.email || '',
    bio: '',
    avatarDataUrl: '',
    favoriteSports: [],
    favoriteTeamIds: [],
    memberSince: new Date().toISOString(),
    appearance: 'system',
    widgets: { ...DEFAULT_WIDGETS },
  }
}

function normalizeProfile(raw, user) {
  const defaults = createDefaultProfile(user)
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const widgets = source.widgets && typeof source.widgets === 'object' ? source.widgets : {}
  return {
    ...defaults,
    ...source,
    fullName: typeof source.fullName === 'string' ? source.fullName : defaults.fullName,
    username: typeof source.username === 'string' ? source.username : defaults.username,
    email: typeof source.email === 'string' ? source.email : defaults.email,
    bio: typeof source.bio === 'string' ? source.bio : '',
    avatarDataUrl: typeof source.avatarDataUrl === 'string' && source.avatarDataUrl.startsWith('data:image/') ? source.avatarDataUrl : '',
    favoriteSports: Array.isArray(source.favoriteSports) ? [...new Set(source.favoriteSports.filter((item) => typeof item === 'string'))] : [],
    favoriteTeamIds: Array.isArray(source.favoriteTeamIds) ? [...new Set(source.favoriteTeamIds.filter((item) => typeof item === 'string'))] : [],
    memberSince: typeof source.memberSince === 'string' && !Number.isNaN(Date.parse(source.memberSince)) ? source.memberSince : defaults.memberSince,
    appearance: ['dark', 'light', 'system'].includes(source.appearance) ? source.appearance : 'system',
    widgets: Object.fromEntries(Object.keys(DEFAULT_WIDGETS).map((key) => [key, typeof widgets[key] === 'boolean' ? widgets[key] : DEFAULT_WIDGETS[key]])),
  }
}

export function getUserProfile(user) {
  return normalizeProfile(safeRead(storageKey(user?.email)), user)
}

export function saveUserProfile(currentProfile, patch) {
  const next = normalizeProfile({ ...currentProfile, ...patch, widgets: { ...currentProfile.widgets, ...patch.widgets } }, currentProfile)
  const oldEmail = currentProfile.email.trim().toLowerCase()
  const newEmail = next.email.trim().toLowerCase()

  // Update only the local demo account's display name/email mapping. Password hashes
  // remain in the existing auth service and are never copied into profile preferences.
  updateCurrentUser(oldEmail, { name: next.fullName, email: newEmail })

  try {
    localStorage.setItem(storageKey(newEmail), JSON.stringify(next))
    if (oldEmail !== newEmail) localStorage.removeItem(storageKey(oldEmail))
  } catch {
    throw new Error('Could not save profile preferences in this browser. Check available storage and try again.')
  }
  return next
}
