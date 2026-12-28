import assert from 'node:assert/strict'
import test from 'node:test'
import { getSchema } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { parsePastedText } from '../src/components/Posts/MakePost/parsePastedText.mjs'

const schema = getSchema([StarterKit])

test('paste preserves indentation, repeated spaces and blank lines at the cursor', () => {
  const paragraph = schema.nodes.paragraph.create(null, schema.text('ab'))
  const doc = schema.nodes.doc.create(null, paragraph)
  const slice = parsePastedText('  x  y\r\n\r\n\r\n\tz  \n', doc.resolve(2))
  const result = doc.replace(2, 2, slice)
  const lines = Array.from({ length: result.childCount }, (_, i) => result.child(i).textContent)
  assert.deepEqual(lines, ['a  x  y', '', '', '\tz  ', 'b'])
})

test('paste keeps literal markup as text and inherits the surrounding bold mark', () => {
  const bold = schema.marks.bold.create()
  const paragraph = schema.nodes.paragraph.create(null, schema.text('ab', [bold]))
  const doc = schema.nodes.doc.create(null, paragraph)
  const slice = parsePastedText('<br>  ', doc.resolve(2))
  assert.equal(doc.replace(2, 2, slice).firstChild.childCount, 1)
  assert.equal(slice.content.firstChild.textContent, '<br>  ')
})
