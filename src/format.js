import { format } from 'prettier/standalone'
import * as groovy from 'prettier-plugin-groovy'

export async function formatCode(code) {
  return format(code, { parser: 'groovy', plugins: [groovy] })
}

// The Groovy printer always emits two spaces. Skip quoted text and comments
// so switching widths doesn't change the contents of multiline shell scripts.
export function withIndent(code, width) {
  if (width === 2) return code
  return code.replace(
    /\/\/.*|\/\*[\s\S]*?\*\/|("""|'''|"|')(?:\\[\s\S]|(?!\1)[^\\])*\1|^ +/gm,
    (token) => (token.startsWith(' ') ? token.repeat(2) : token),
  )
}
