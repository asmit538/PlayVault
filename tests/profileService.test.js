import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_WIDGETS, getUserProfile, saveUserProfile } from '../src/services/profileService.js'
import { validateProfileDraft } from '../src/services/profileValidation.js'

const PROFILE_KEY = 'playvault_profile_v1:member@example.test'
const USERS_KEY = 'playvault_users'
const SESSION_KEY = 'playvault_session'

class MemoryStorage {
  values = new Map()
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
}

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage()
  localStorage.setItem(USERS_KEY, JSON.stringify({ 'member@example.test': { name: 'Sam Member', hash: 'kept-hash' } }))
  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: 'Sam Member', email: 'member@example.test' }))
})

test('profile defaults use account details and enable dashboard widgets', () => {
  const profile = getUserProfile({ name: 'Sam Member', email: 'member@example.test' })
  assert.equal(profile.fullName, 'Sam Member')
  assert.equal(profile.username, 'member')
  assert.deepEqual(profile.widgets, DEFAULT_WIDGETS)
  assert.deepEqual(profile.favoriteSports, [])
})

test('corrupted stored profile is discarded and defaults are returned', () => {
  localStorage.setItem(PROFILE_KEY, '{bad json')
  const profile = getUserProfile({ name: 'Sam Member', email: 'member@example.test' })
  assert.equal(profile.fullName, 'Sam Member')
  assert.equal(localStorage.getItem(PROFILE_KEY), null)
})

test('saving profile migrates account and retains the existing password hash', () => {
  const current = getUserProfile({ name: 'Sam Member', email: 'member@example.test' })
  const saved = saveUserProfile(current, {
    fullName: 'Sam Updated', email: 'sam.updated@example.test',
    favoriteSports: ['cricket', 'cricket', 4], favoriteTeamIds: ['team-1'],
    widgets: { news: false },
  })
  const users = JSON.parse(localStorage.getItem(USERS_KEY))
  assert.equal(users['member@example.test'], undefined)
  assert.deepEqual(users['sam.updated@example.test'], { name: 'Sam Updated', hash: 'kept-hash' })
  assert.deepEqual(JSON.parse(localStorage.getItem(SESSION_KEY)), { name: 'Sam Updated', email: 'sam.updated@example.test' })
  assert.equal(localStorage.getItem(PROFILE_KEY), null)
  assert.equal(JSON.parse(localStorage.getItem('playvault_profile_v1:sam.updated@example.test')).widgets.news, false)
  assert.deepEqual(saved.favoriteSports, ['cricket'])
  assert.equal(saved.widgets.weather, true)
})

test('email change rejects an address already used by another account', () => {
  localStorage.setItem(USERS_KEY, JSON.stringify({
    'member@example.test': { name: 'Sam Member', hash: 'kept-hash' },
    'taken@example.test': { name: 'Other User', hash: 'other-hash' },
  }))
  const current = getUserProfile({ name: 'Sam Member', email: 'member@example.test' })
  assert.throws(() => saveUserProfile(current, { email: 'taken@example.test' }), /already belongs/)
})

test('profile validation reports required fields and malformed values', () => {
  const errors = validateProfileDraft({ fullName: ' ', username: 'a!', email: 'not-an-email', bio: 'x'.repeat(241) })
  assert.equal(errors.fullName, 'Enter your full name.')
  assert.match(errors.username, /3–24/)
  assert.equal(errors.email, 'Enter a valid email address.')
  assert.equal(errors.bio, 'Bio must be 240 characters or fewer.')
})

test('profile validation accepts a valid draft', () => {
  assert.deepEqual(validateProfileDraft({ fullName: 'Sam Member', username: 'sam.member_1', email: 'sam@example.com', bio: 'Go team!' }), {})
})
