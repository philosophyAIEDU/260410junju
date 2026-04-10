/**
 * Extract text from a PDF file using PDF.js.
 * Loads PDF.js dynamically to avoid bundle issues.
 */
export async function extractTextFromPDF(file) {
  // Dynamic import to avoid Vite worker issues at build time
  const pdfjs = await import('pdfjs-dist')

  // Use the CDN worker to avoid worker bundling complications
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise

  const pages = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items.map(item => item.str).join(' ')
    pages.push(pageText)
  }

  return pages.join('\n\n')
}

/**
 * Read a plain text file.
 */
export function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'))
    reader.readAsText(file, 'UTF-8')
  })
}
