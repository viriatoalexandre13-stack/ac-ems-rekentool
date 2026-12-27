import katex from 'katex'
import 'katex/dist/katex.min.css'

type FormulaProps = {
  latex: string
  display?: boolean
}

export function Formula({ latex, display = false }: FormulaProps) {
  const html = katex.renderToString(latex, {
    throwOnError: false,
    displayMode: display,
    strict: 'ignore',
  })
  return <span className={display ? 'formula formula-display' : 'formula'} dangerouslySetInnerHTML={{ __html: html }} />
}
