import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchPost, postHref } from '../src/components/Posts/postDetails.mjs'

const id = '0123456789abcdef01234567'

test('question marks, hashes and percent signs cannot hide the post ID', () => {
    const title = 'Why is C# at 100%?'
    const url = new URL(postHref(title, id), 'https://example.org')
    assert.equal(url.searchParams.get('id'), id)
    assert.equal(decodeURIComponent(url.pathname), '/post/' + title)
    assert.equal(url.hash, '')
})

test('invalid and repeated IDs never reach the API', async t => {
    const request = t.mock.method(globalThis, 'fetch', () => {})
    for (const value of [undefined, '', 'undefined', [id, id]]) {
        assert.equal((await fetchPost(value)).status, 404)
    }
    assert.equal(request.mock.callCount(), 0)
})

test('a missing post is distinct from HTML or malformed API responses', async t => {
    const post = { _id: id, title: 'Example' }
    const responses = [
        Response.json({ data: { post } }),
        Response.json({ data: {} }),
        Response.json({}, { status: 404 }),
        new Response('<!DOCTYPE html>', { status: 500 }),
        new Response('<!DOCTYPE html>', { headers: { 'content-type': 'text/html' } }),
        new Response('invalid', { headers: { 'content-type': 'application/json' } }),
    ]
    t.mock.method(globalThis, 'fetch', async () => responses.shift())
    assert.deepEqual(await fetchPost(id), { status: 200, post })
    for (const status of [404, 404, 502, 502, 502]) {
        assert.equal((await fetchPost(id)).status, status)
    }
})
