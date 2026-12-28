import { Fragment, Slice } from '@tiptap/pm/model'

export function parsePastedText(text, context) {
  const { schema } = context.doc.type
  const marks = context.marks()
  // Keep one paragraph per line, including empty lines between paragraphs.
  const paragraphs = text.split(/\r\n?|\n/).map(line =>
    schema.nodes.paragraph.create(null, line ? schema.text(line, marks) : null)
  )

  return Slice.maxOpen(Fragment.fromArray(paragraphs))
}
