// Front-end only login for a demo project. Accounts live in this browser.
// It is NOT real security: a real app must check passwords on a server.
const USERS = 'playvault_users'
const SESSION = 'playvault_session'
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}

async function hash(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

export const getUser = () => read(SESSION, null)

export function updateCurrentUser(currentEmail, { name, email }) {
  const users = read(USERS, {})
  const oldId = currentEmail.trim().toLowerCase()
  const newId = email.trim().toLowerCase()
  if (newId !== oldId && users[newId]) throw new Error('That email already belongs to another PlayVault account.')

  const existing = users[oldId]
  if (existing) {
    users[newId] = { ...existing, name }
    if (newId !== oldId) delete users[oldId]
    localStorage.setItem(USERS, JSON.stringify(users))
  }
  localStorage.setItem(SESSION, JSON.stringify({ name, email: newId }))
}

export async function signUp(name, email, password) {
  const users = read(USERS, {})
  const id = email.trim().toLowerCase()
  if (users[id]) throw new Error('That email already has an account. Sign in instead.')
  users[id] = { name: name.trim(), hash: await hash(password) }
  localStorage.setItem(USERS, JSON.stringify(users))
  localStorage.setItem(SESSION, JSON.stringify({ name: users[id].name, email: id }))
}

export async function signIn(email, password) {
  const id = email.trim().toLowerCase()
  const user = read(USERS, {})[id]
  if (!user || user.hash !== (await hash(password))) throw new Error('Email or password is wrong.')
  localStorage.setItem(SESSION, JSON.stringify({ name: user.name, email: id }))
}

export function signOut() {
  localStorage.removeItem(SESSION)
  window.location.assign('/')
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
