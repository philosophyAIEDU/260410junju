import { useEffect, useRef, useState } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.use({
  gfm: true,
  breaks: true
})

export default function ProposalOutput({ markdown, imageMap, loading, progress }) {
  const containerRef = useRef()
  const [copied, setCopied] = useState(false)

  // Build final HTML: replace placeholders with <img> or skeleton
  const html = useRef('')

  useEffect(() => {
    if (!markdown) return
    let processed = markdown

    // Replace each placeholder with img tag or skeleton
    for (const [placeholder, dataUrl] of Object.entries(imageMap)) {
      const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const tag = dataUrl
        ? `<img src="${dataUrl}" alt="${placeholder}" class="proposal-img" />`
        : `<div class="proposal-image-placeholder"><span class="text-gray-400 text-sm">이미지 생성 중...</span></div>`
      processed = processed.replace(new RegExp(escapedPlaceholder, 'g'), tag)
    }

    // Any remaining placeholders → skeleton
    processed = processed.replace(
      /\[IMAGE_PLACEHOLDER:\s*(.*?)\]/g,
      (_, desc) =>
        `<div class="proposal-image-placeholder"><span class="text-gray-400 text-sm">이미지: ${desc}</span></div>`
    )

    html.current = DOMPurify.sanitize(marked.parse(processed), {
      ADD_ATTR: ['class', 'src', 'alt'],
      ADD_TAGS: ['img']
    })
  }, [markdown, imageMap])

  function handleCopy() {
    navigator.clipboard.writeText(markdown).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleDownload() {
    const blob = new Blob([html.current], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'proposal.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handlePrint() {
    const win = window.open('', '_blank')
    win.document.write(`<!DOCTYPE html><html><head>
      <title>제안서</title>
      <meta charset="UTF-8"/>
      <style>
        body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #111; line-height: 1.8; }
        h1 { font-size: 2em; border-bottom: 3px solid #4f46e5; padding-bottom: .3em; }
        h2 { font-size: 1.5em; margin-top: 2em; }
        h3 { font-size: 1.2em; margin-top: 1.5em; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 1em; }
        th { background: #4f46e5; color: white; padding: 8px 12px; text-align: left; }
        td { border: 1px solid #ddd; padding: 8px 12px; }
        tr:nth-child(even) td { background: #f8f8f8; }
        img { max-width: 100%; border-radius: 8px; margin: 1em 0; }
        blockquote { border-left: 4px solid #818cf8; padding-left: 1em; color: #555; font-style: italic; }
      </style>
    </head><body>${html.current}</body></html>`)
    win.document.close()
    win.print()
  }

  if (!markdown && !loading) return null

  return (
    <div className="card mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="section-title">
          <svg className="w-5 h-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1
                 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          생성된 제안서
        </h2>

        {markdown && !loading && (
          <div className="flex gap-2">
            <button onClick={handleCopy} className="btn-secondary text-xs">
              {copied ? (
                <span className="text-green-600">복사됨!</span>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6
                         8h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                  </svg>
                  복사
                </>
              )}
            </button>
            <button onClick={handleDownload} className="btn-secondary text-xs">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              HTML 저장
            </button>
            <button onClick={handlePrint} className="btn-secondary text-xs">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2
                     2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0
                     00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
              </svg>
              인쇄
            </button>
          </div>
        )}
      </div>

      {/* Progress */}
      {loading && progress && (
        <div className="mb-6 p-4 bg-brand-50 rounded-xl border border-brand-100">
          <div className="flex items-center gap-3">
            <svg className="animate-spin w-5 h-5 text-brand-600 shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <p className="text-sm text-brand-700 font-medium">{progress}</p>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && !markdown && (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div key={i}
              className={`shimmer rounded-lg h-4 ${
                i === 0 ? 'w-1/2 h-8' :
                i === 3 ? 'w-3/4' :
                i === 6 ? 'w-2/3' : 'w-full'
              }`}
            />
          ))}
          <div className="shimmer rounded-xl h-48 w-full mt-6"/>
          {[...Array(5)].map((_, i) => (
            <div key={i + 10} className={`shimmer rounded-lg h-4 ${i % 3 === 0 ? 'w-4/5' : 'w-full'}`}/>
          ))}
        </div>
      )}

      {/* Rendered proposal */}
      {markdown && (
        <div
          ref={containerRef}
          className="proposal-content"
          dangerouslySetInnerHTML={{ __html: html.current }}
        />
      )}
    </div>
  )
}
