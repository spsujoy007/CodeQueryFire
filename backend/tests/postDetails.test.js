import assert from 'node:assert/strict'
import test from 'node:test'
import { SinglePostDetails } from '../src/controllers/post.controllers.js'
import { Post } from '../src/models/post.models.js'

test('post details rejects invalid IDs and reports empty results as JSON', async t => {
    const id = '0123456789abcdef01234567'
    const aggregate = t.mock.method(Post, 'aggregate', async () => [])
    function request(value) {
        return new Promise((resolve, reject) => {
            const res = {
                status(code) { this.code = code; return this },
                json(body) { resolve({ status: this.code, body }) },
            }
            SinglePostDetails({ query: { id: value } }, res, reject)
        })
    }

    for (const value of [undefined, 'undefined', '', [id, id]]) {
        assert.equal((await request(value)).status, 400)
    }
    assert.equal(aggregate.mock.callCount(), 0)
    assert.equal((await request(id)).status, 404)
    const post = { _id: id, title: 'Example' }
    aggregate.mock.mockImplementation(async () => [post])
    assert.deepEqual((await request(id)).body.data.post, post)
})
