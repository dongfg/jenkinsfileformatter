import { useEffect, useRef, useState } from 'react'
import { basicSetup } from 'codemirror'
import { EditorView, keymap, placeholder } from '@codemirror/view'
import { Compartment, EditorState } from '@codemirror/state'
import { indentWithTab } from '@codemirror/commands'
import { StreamLanguage, indentUnit } from '@codemirror/language'
import { groovy } from '@codemirror/legacy-modes/mode/groovy'
import { oneDark } from '@codemirror/theme-one-dark'

const language = StreamLanguage.define(groovy)
const spacing = (size) => [indentUnit.of(' '.repeat(size)), EditorState.tabSize.of(size)]

export default function Editor({ dark, value, indent, onChange }) {
  const host = useRef(null)
  const editor = useRef(null)
  const [palette] = useState(() => new Compartment())
  const [unit] = useState(() => new Compartment())
  const [initial] = useState(value)
  const readOnly = !onChange

  useEffect(() => {
    const view = new EditorView({
      parent: host.current,
      doc: initial,
      extensions: [
        basicSetup,
        language,
        palette.of([]),
        unit.of(spacing(2)),
        EditorView.contentAttributes.of({
          'aria-label': readOnly ? 'Formatted output' : 'Jenkinsfile input',
        }),
        placeholder(readOnly ? 'Formatted code will appear here' : 'Paste your Jenkinsfile here…'),
        readOnly
          ? EditorState.readOnly.of(true)
          : [
              keymap.of([indentWithTab]),
              EditorView.updateListener.of((update) => {
                if (update.docChanged) onChange(update.state.doc.toString())
              }),
            ],
      ],
    })
    editor.current = view
    return () => view.destroy()
  }, [initial, onChange, readOnly, unit, palette])

  useEffect(() => {
    editor.current.dispatch({ effects: palette.reconfigure(dark ? oneDark : []) })
  }, [dark, palette])

  useEffect(() => {
    editor.current.dispatch({ effects: unit.reconfigure(spacing(indent)) })
  }, [indent, unit])

  useEffect(() => {
    const view = editor.current
    if (view.state.doc.toString() !== value) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
    }
  }, [value])

  return <div className="editor" ref={host} />
}
