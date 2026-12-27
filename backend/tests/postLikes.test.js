import test from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { once } from "node:events"
import jwt from "jsonwebtoken"
import { app } from "../src/app.js"
import { User } from "../src/models/users.models.js"
import { Post } from "../src/models/post.models.js"
import { PostLike } from "../src/models/post_likes.models.js"

test("post likes are public to read, authenticated to change and idempotent per user", async t => {
    const postId = "0123456789abcdef01234567"
    const likes = new Set()
    const previousSecret = process.env.ACCESS_TOKEN_SECRET
    process.env.ACCESS_TOKEN_SECRET = randomUUID()
    t.after(() => {
        if (previousSecret === undefined) delete process.env.ACCESS_TOKEN_SECRET
        else process.env.ACCESS_TOKEN_SECRET = previousSecret
    })
    t.mock.method(User, "findById", _id => ({ select: () => ({ _id }) }))
    t.mock.method(Post, "exists", query => query._id === postId)
    t.mock.method(PostLike, "updateOne", (filter, update, options) => {
        assert.equal(options.upsert, true)
        assert.equal(filter.post_id, postId)
        assert.equal(filter.reaction, "like")
        likes.add(filter.liker_id)
    })
    t.mock.method(PostLike, "deleteOne", filter => likes.delete(filter.liker_id))
    t.mock.method(PostLike, "exists", filter => likes.has(filter.liker_id))
    t.mock.method(PostLike, "countDocuments", () => likes.size)

    const server = app.listen(0, "127.0.0.1")
    await once(server, "listening")
    t.after(() => server.close())
    async function request(method, user, status = 200, id = postId) {
        const headers = {}
        if (user) headers.Cookie = "access_token=" + jwt.sign({ _id: user }, process.env.ACCESS_TOKEN_SECRET)
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/post/${id}/likes`, {
            method, headers, signal: AbortSignal.timeout(3000)
        })
        assert.equal(response.status, status)
        return (await response.json()).data
    }

    await request("PUT", null, 401)
    await request("DELETE", null, 401)
    await request("GET", null, 400, "invalid")
    await request("PUT", "alice", 404, "111111111111111111111111")
    assert.deepEqual(await request("PUT", "alice"), { count: 1, liked: true })
    assert.deepEqual(await request("PUT", "alice"), { count: 1, liked: true })
    assert.deepEqual(await request("GET"), { count: 1, liked: false })
    assert.deepEqual(await request("PUT", "bob"), { count: 2, liked: true })
    assert.deepEqual(await request("DELETE", "alice"), { count: 1, liked: false })
    assert.deepEqual(await request("DELETE", "alice"), { count: 1, liked: false })
    assert.deepEqual(await request("GET", "bob"), { count: 1, liked: true })
})
