import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchProfile } from '../src/components/Profile/profile.mjs'

test('a guest on /profile never requests an undefined username', async t => {
    const request = t.mock.method(globalThis, 'fetch', () => {})
    assert.equal((await fetchProfile(undefined)).status, 401)
    assert.equal(request.mock.callCount(), 0)
})

test('a profile username is encoded as one query parameter', async t => {
    const profile = { username: 'alex+dev&test', posts: [] }
    const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ data: profile }))
    assert.deepEqual(await fetchProfile('Alex+dev&test'), { status: 200, profile })
    const url = new URL(request.mock.calls[0].arguments[0], 'https://example.org')
    assert.deepEqual([...url.searchParams], [['username', 'Alex+dev&test']])
})

test('missing profiles are distinct from server errors and invalid data', async t => {
    const responses = [
        new Response(null, { status: 404 }),
        new Response(null, { status: 500 }),
        Response.json({ data: {} }),
        new Response('not JSON'),
    ]
    t.mock.method(globalThis, 'fetch', async () => {
        if (!responses.length) throw new TypeError('offline')
        return responses.shift()
    })
    for (const status of [404, 502, 502, 502, 502]) {
        assert.equal((await fetchProfile('alex')).status, status)
    }
})
