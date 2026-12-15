import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { sportsService } from '../src/services/sportsService.js'

class MemoryStorage {
  values = new Map()
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
}

beforeEach(() => { globalThis.localStorage = new MemoryStorage() })

test('team creation validates required fields and rejects duplicate names', async () => {
  await assert.rejects(sportsService.createTeam({ name: '  ', sport: 'basketball' }), /Team name is required/)
  await assert.rejects(sportsService.createTeam({ name: 'New Falcons', sport: '' }), /Sport selection is required/)

  const created = await sportsService.createTeam({ name: 'QA Falcons', sport: 'soccer', coach: 'Test Coach' })
  assert.equal(created.name, 'QA Falcons')
  assert.equal((await sportsService.getTeams())[0].id, created.id)
  await assert.rejects(sportsService.createTeam({ name: 'qa falcons', sport: 'soccer' }), /already exists/)
})

test('scheduling creates a fixture and matching venue booking, then blocks a double booking', async () => {
  const fixture = {
    sport: 'basketball', teamAId: 'team-1', teamBId: 'team-2',
    date: '2099-01-01', time: '10:00', venueId: 'ven-1',
  }
  const created = await sportsService.scheduleMatch(fixture)
  assert.equal(created.status, 'upcoming')
  assert.equal((await sportsService.getMatches()).some((match) => match.id === created.id), true)
  assert.equal((await sportsService.getBookings()).some((booking) => booking.matchId === created.id), true)
  await assert.rejects(sportsService.scheduleMatch(fixture), /Venue conflict/)
})

test('match scheduler rejects identical teams and past dates', async () => {
  await assert.rejects(sportsService.scheduleMatch({ teamAId: 'team-1', teamBId: 'team-1' }), /cannot play against itself/)
  await assert.rejects(sportsService.scheduleMatch({
    sport: 'basketball', teamAId: 'team-1', teamBId: 'team-2',
    date: '2000-01-01', time: '10:00', venueId: 'ven-1',
  }), /cannot be in the past/)
})
