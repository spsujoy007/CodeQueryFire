import assert from 'node:assert/strict'
import test from 'node:test'
import { addTopics } from '../src/components/Posts/MakePost/topics.mjs'

test('pasting separates tags on spaces, tabs and newlines', () => {
    assert.deepEqual(addTopics([], ' Java   CPP\tPython \n', { paste: true }),
        ['Java', 'CPP', 'Python'])
})

test('pasting keeps the first five tags in order', () => {
    assert.deepEqual(addTopics([], 'Java CPP Python Go C# Rust SQL', { paste: true }),
        ['Java', 'CPP', 'Python', 'Go', 'C#'])
})

test('existing tags count toward the limit and duplicates do not use slots', () => {
    const existing = ['Go', 'Rust', 'SQL']
    const result = addTopics(existing, 'go Java JAVA CPP Python', { paste: true })
    assert.deepEqual(result, ['Go', 'Rust', 'SQL', 'Java', 'CPP'])
    assert.deepEqual(addTopics(result, 'C#', { paste: true }), result)
    assert.deepEqual(existing, ['Go', 'Rust', 'SQL'])
})

test('pressing Enter still adds a multi-word topic as one tag', () => {
    assert.deepEqual(addTopics([], ' Machine Learning '), ['Machine Learning'])
})
