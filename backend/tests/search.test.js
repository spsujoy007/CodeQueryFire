import assert from 'node:assert/strict'
import test from 'node:test'
import { search, searchTerms, postSearchPipeline } from '../src/controllers/search.controllers.js'
import { MongoClient } from 'mongodb'
import { DB_NAME } from '../src/constants.js'
import { Post } from '../src/models/post.models.js'
import { User } from '../src/models/users.models.js'

function request(q) {
    return new Promise((resolve, reject) => {
        search({ query: { q } }, {
            status(code) { this.code = code; return this },
            json(body) { resolve({ status: this.code, body }) },
        }, reject)
    })
}

test('rejects short, oversized, repeated or structured searches before querying MongoDB', async t => {
    const posts = t.mock.method(Post, 'aggregate', () => {})
    const users = t.mock.method(User, 'aggregate', () => {})
    for (const q of [undefined, ' ', ' x ', 'x'.repeat(81), ['one', 'two'], { q: 'test' }, 'a\0b']) {
        assert.equal((await request(q)).status, 400)
    }
    assert.equal(posts.mock.callCount() + users.mock.callCount(), 0)
})

test('search treats punctuation literally and bounds public results', async t => {
    const aggregate = () => ({ option: async () => [] })
    const posts = t.mock.method(Post, 'aggregate', aggregate)
    const users = t.mock.method(User, 'aggregate', aggregate)
    const response = await request('  C++  ')
    assert.equal(response.status, 200)
    assert.deepEqual(response.body.data, { posts: [], users: [] })

    const [postStages] = posts.mock.calls[0].arguments
    const [userStages] = users.mock.calls[0].arguments
    const pattern = postStages[0].$match.$or[0].title
    assert.match('Learning c++', pattern)
    assert.doesNotMatch('Learning C', pattern)
    assert.equal(postStages[0].$match.$or[1]['topics.name'], pattern)
    assert.equal(postStages.at(-2).$limit, 5)
    assert.deepEqual(postStages.at(-1).$project, { title: 1 })
    assert.equal(userStages[3].$limit, 4)
    assert.deepEqual(Object.keys(userStages[0].$project).sort(), ['_id', 'full_name', 'username'])
    assert.equal(userStages[0].$project._id, 0)
})

test('search keeps distinct meaningful terms and programming punctuation', () => {
    assert.deepEqual(searchTerms('Functions in JAVASCRIPT'), ['functions', 'javascript'])
    assert.deepEqual(searchTerms('how do functions work in JavaScript?'), ['functions', 'work', 'javascript'])
    assert.deepEqual(searchTerms('C++ and Node.js C++'), ['c++', 'node.js'])
    assert.deepEqual(searchTerms('??'), ['??'])
    assert.deepEqual(searchTerms('in'), ['in'])
})

test('non-adjacent query terms match titles, topics and details before limiting results', () => {
    const pipeline = postSearchPipeline('functions in javascript')
    const alternatives = pipeline[0].$match.$or
    assert.match('How functions work in JavaScript', alternatives[0].title)
    assert.match('JavaScript', alternatives[1]['topics.name'])
    assert.match('A guide to functions', alternatives[2].details)
    assert.doesNotMatch('in another language', alternatives[0].title)
    const sort = pipeline.findIndex(stage => stage.$sort)
    assert.ok(sort >= 0 && sort < pipeline.findIndex(stage => stage.$limit))
    assert.deepEqual(Object.keys(pipeline[sort].$sort),
        ['exact', 'phrase', 'coverage', 'titleHits', 'topicOrTitleHits', 'createdAt', '_id'])
})

// Run with node --env-file=.env --test tests/search.test.js from the backend.
// $documents runs the real pipeline on in-memory fixtures, without a collection.
test('MongoDB ranks exact, phrase, all-keyword and partial matches in order', {
    skip: !process.env.MONGODB_URL,
}, async t => {
    const client = new MongoClient(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 5000 })
    t.after(() => client.close())
    const examples = [
        { title: 'How functions work in JavaScript' },
        { title: 'Functions', topics: [{ name: 'JavaScript' }] },
        { title: 'Other', details: 'Functions in JavaScript' },
        { title: 'JavaScript basics' },
        { title: 'Functions in JavaScript explained' },
        { title: 'Functions in JavaScript' },
    ].map((post, i) => ({ ...post, _id: i, createdAt: new Date(i) }))
    const run = async (docs, query) => {
        const rows = await client.db(DB_NAME).aggregate([
            { $documents: docs }, ...postSearchPipeline(query),
        ]).toArray()
        return rows.map(row => row._id)
    }
    assert.deepEqual(await run(examples, 'functions in javascript'), [5, 4, 0, 1, 2])
    assert.deepEqual(await run(examples.slice(0, 4), 'functions in javascript'), [0, 1, 2, 3])
    assert.deepEqual(await run(examples.slice(0, 4), 'javascript functions'), [0, 1, 2, 3])
})
