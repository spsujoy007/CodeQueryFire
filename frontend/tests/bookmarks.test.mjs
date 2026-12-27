import assert from "node:assert/strict"
import test from "node:test"
import { isSaved, savedPosts, setSaved, subscribe } from "../src/components/Saved/bookmarks.mjs"

test("bookmarks persist per account and only notify subscribers after successful writes", () => {
    const entries = new Map()
    globalThis.localStorage = {
        get length() { return entries.size },
        key: index => Array.from(entries.keys())[index],
        getItem: key => entries.get(key) ?? null,
        setItem: (key, value) => entries.set(key, value),
        removeItem: key => entries.delete(key),
    }
    globalThis.window = new EventTarget()
    let changes = 0
    const unsubscribe = subscribe(() => changes++)
    const post = { _id: "123", title: "Using a Map", details: "Full post" }
    setSaved("alice", post, true)
    setSaved("alice", post, true)
    assert.equal(savedPosts("alice").length, 1)
    assert.equal(savedPosts("alice")[0].details, undefined)
    assert.equal(isSaved("bob", post._id), false)
    setSaved("bob", post, true)
    setSaved("alice", post, false)
    assert.deepEqual(savedPosts("alice"), [])
    assert.equal(savedPosts("bob")[0].title, post.title)

    localStorage.setItem = () => { throw new Error("Storage full") }
    assert.throws(() => setSaved("alice", post, true), /Storage full/)
    assert.equal(changes, 4)
    window.dispatchEvent(new Event("storage"))
    assert.equal(changes, 5)
    unsubscribe()
    window.dispatchEvent(new Event("storage"))
    assert.equal(changes, 5)
})
