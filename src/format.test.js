import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatCode, withIndent } from './format.js'

test('nested pipeline and sibling blocks respect both widths', async () => {
  const code = await formatCode(
    "pipeline {\nagent any\nstages {\nstage('Build') {\nsteps {\nsh 'make'\n}\n}\n}\npost {\nalways {\necho 'done'\n}\n}\n}",
  )
  for (const width of [2, 4]) {
    const lines = withIndent(code, width).trimEnd().split('\n')
    assert.deepEqual(
      lines.map((line) => line.length - line.trimStart().length),
      [0, 1, 1, 2, 3, 4, 3, 2, 1, 1, 2, 3, 2, 1, 0].map((level) => level * width),
    )
  }
})

test('changing indentation keeps shell heredocs intact', async () => {
  for (const quote of ["'''", '"""']) {
    const script = quote + '#!/bin/sh\ncat <<EOF\n  keep spaces\nEOF\n' + quote
    const code = await formatCode('steps {\nsh ' + script + '\n}')
    assert.ok(withIndent(code, 4).includes('    sh ' + script))
  }
})
