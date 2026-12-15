import { formatCode, withIndent } from './format'

self.onmessage = async ({ data: { code, id } }) => {
  try {
    const result = await formatCode(code)
    self.postMessage({ id, 2: result, 4: withIndent(result, 4) })
  } catch (error) {
    self.postMessage({ id, error: error.message })
  }
}
