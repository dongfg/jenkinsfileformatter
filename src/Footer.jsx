import { ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer>
      <span>
        <ShieldCheck />
        Code stays in your browser
      </span>
      <div>
        <a href="#guide">Formatting guide</a> · Powered by{' '}
        <a href="https://prettier.io/">Prettier</a> and{' '}
        <a href="https://codemirror.net/">CodeMirror</a>
        {' · '}
        <a href="https://jenkins.io/">Jenkins</a> logo under{' '}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>
      </div>
    </footer>
  )
}
