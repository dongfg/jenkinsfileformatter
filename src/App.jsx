import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  useSyncExternalStore,
} from 'react'
import { Braces, Check, Copy, FileCode2, FileText, Trash2 } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import './App.css'

const Editor = lazy(() => import('./Editor'))
const sample = `pipeline {
agent any

stages {
stage('Build') {
steps {
echo 'Building application…'
sh 'npm ci'
}
}
stage('Test') {
steps {
sh 'npm test'
}
}
}

post {
always {
echo 'Pipeline finished'
}
}
}`

function usePreference(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? fallback
    } catch {
      return fallback
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* Editing still works when browser storage is unavailable. */
    }
  }, [key, value])
  return [value, setValue]
}

function Panel({ dark, title, icon, value, children, indent, onChange, status }) {
  const lines = value ? value.split('\n').length : 0
  return (
    <section>
      <div className="bar">
        <h2>
          {icon}
          {title}
        </h2>
        {children}
      </div>
      <Suspense fallback={<div className="editor">Loading editor…</div>}>
        <Editor dark={dark} value={value} indent={indent} onChange={onChange} />
      </Suspense>
      <div className="status">
        <span>
          {lines} {lines === 1 ? 'line' : 'lines'} · {value.length.toLocaleString()} chars
        </span>
        <span role="status">{status}</span>
      </div>
    </section>
  )
}

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
function subscribeTheme(listener) {
  systemTheme.addEventListener('change', listener)
  return () => systemTheme.removeEventListener('change', listener)
}

export default function App() {
  const [theme, setTheme] = usePreference('theme', 'system')
  const systemDark = useSyncExternalStore(subscribeTheme, () => systemTheme.matches)
  const dark = theme === 'system' ? systemDark : theme === 'dark'
  useLayoutEffect(() => {
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  const [code, setCode] = usePreference('content', sample)
  const [size, setSize] = usePreference('indent', '2')
  const indent = Number(size) === 4 ? 4 : 2
  const [result, setResult] = useState(null)
  const [stale, setStale] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copyLabel, setCopyLabel] = useState('Copy')
  const worker = useRef(null)
  const latest = useRef(0)
  const timer = useRef(null)
  const empty = !code.trim()
  const output = result?.[indent] || ''

  const format = useCallback(() => {
    if (empty) return
    clearTimeout(timer.current)
    setBusy(true)
    worker.current.postMessage({ code, id: ++latest.current })
  }, [code, empty])

  useEffect(() => {
    const instance = new Worker(new URL('./format.worker.js', import.meta.url), { type: 'module' })
    worker.current = instance
    instance.onmessage = ({ data }) => {
      if (data.id !== latest.current) return
      setStale(false)
      setResult(data)
      setBusy(false)
    }
    instance.onerror = () => {
      setResult({ error: 'Formatter unavailable. Reload to retry.' })
      setBusy(false)
    }
    return () => instance.terminate()
  }, [])

  useEffect(() => {
    timer.current = setTimeout(format, 350)
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        format()
      }
    }
    window.addEventListener('keydown', shortcut, true)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('keydown', shortcut, true)
    }
  }, [format])

  const change = useCallback(
    (value) => {
      latest.current++
      setBusy(false)
      setCode(value)
      setStale(Boolean(value.trim()))
      if (!value.trim()) setResult(null)
      setCopyLabel('Copy')
    },
    [setCode],
  )

  useEffect(() => {
    if (copyLabel === 'Copy') return
    const reset = setTimeout(() => setCopyLabel('Copy'), 1600)
    return () => clearTimeout(reset)
  }, [copyLabel])

  async function copy() {
    try {
      await navigator.clipboard.writeText(output)
      setCopyLabel('Copied')
    } catch {
      setCopyLabel('Copy failed')
    }
  }

  return (
    <>
      <Header
        theme={theme}
        setTheme={setTheme}
        indent={indent}
        setIndent={(next) => {
          setSize(next)
          setCopyLabel('Copy')
          if ((!result || stale) && !busy) format()
        }}
        format={format}
        empty={empty}
        busy={busy}
      />
      <main>
        <Panel
          dark={dark}
          title="Input"
          icon={<FileCode2 />}
          value={code}
          indent={indent}
          onChange={change}
          status="Groovy"
        >
          {code ? (
            <button onClick={() => change('')}>
              <Trash2 />
              Clear
            </button>
          ) : (
            <button onClick={() => change(sample)}>
              <FileText />
              Load example
            </button>
          )}
        </Panel>
        <Panel
          dark={dark}
          title="Output"
          icon={<Braces />}
          value={output}
          indent={indent}
          status={
            stale
              ? 'Updating…'
              : result?.error ||
                (output ? (
                  <>
                    <Check />
                    Formatted · {indent} spaces
                  </>
                ) : empty ? (
                  'Read only'
                ) : (
                  'Formatting…'
                ))
          }
        >
          <button disabled={!output || stale} onClick={copy}>
            {copyLabel === 'Copied' ? <Check /> : <Copy />}
            {copyLabel}
          </button>
        </Panel>
      </main>
      <Footer />
    </>
  )
}
