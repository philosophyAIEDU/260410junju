import { useState, useRef } from 'react'
import { extractTextFromPDF, readTextFile } from '../utils/pdfExtract'

const ACCEPTED = '.txt,.md,.pdf'
const MAX_SIZE_MB = 10

export default function TemplateUpload({ templateText, onTextChange }) {
  const [mode, setMode] = useState('upload') // 'upload' | 'paste'
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  async function processFile(file) {
    setError('')
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`파일 크기가 ${MAX_SIZE_MB}MB를 초과합니다.`)
      return
    }

    setLoading(true)
    try {
      let text = ''
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        text = await extractTextFromPDF(file)
      } else {
        text = await readTextFile(file)
      }
      setFileName(file.name)
      onTextChange(text)
    } catch (e) {
      setError(e.message || '파일 읽기 실패')
    } finally {
      setLoading(false)
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div className="card">
      <h2 className="section-title mb-4">
        <span className="step-badge">2</span>
        참고 제안서 양식
      </h2>

      {/* Tab toggle */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-4 w-fit">
        {[
          { key: 'upload', label: '파일 업로드' },
          { key: 'paste', label: '직접 입력' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setMode(tab.key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              mode === tab.key
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === 'upload' ? (
        <div>
          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              dragging
                ? 'border-brand-400 bg-brand-50'
                : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED}
              onChange={handleFileChange}
              className="hidden"
            />

            {loading ? (
              <div className="flex flex-col items-center gap-2">
                <svg className="animate-spin w-8 h-8 text-brand-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                <p className="text-sm text-gray-500">파일 읽는 중...</p>
              </div>
            ) : fileName && templateText ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-700">{fileName}</p>
                <p className="text-xs text-gray-400">{templateText.length.toLocaleString()}자 추출됨 · 클릭하여 변경</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1
                       0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                <p className="text-sm text-gray-600 font-medium">파일을 드래그하거나 클릭하여 선택</p>
                <p className="text-xs text-gray-400">PDF, TXT, MD 지원 · 최대 {MAX_SIZE_MB}MB</p>
              </div>
            )}
          </div>

          {error && (
            <p className="mt-2 text-sm text-red-500">{error}</p>
          )}

          {templateText && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-1">미리보기</p>
              <p className="text-xs text-gray-600 line-clamp-3 whitespace-pre-wrap">
                {templateText.slice(0, 300)}
                {templateText.length > 300 ? '...' : ''}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div>
          <label className="label">양식 내용 붙여넣기</label>
          <textarea
            value={templateText}
            onChange={e => onTextChange(e.target.value)}
            placeholder="제안서 양식 내용을 여기에 붙여넣으세요..."
            rows={10}
            className="input-base resize-y min-h-[200px] font-mono text-xs"
          />
          <p className="text-xs text-gray-400 mt-1 text-right">
            {templateText.length.toLocaleString()}자
          </p>
        </div>
      )}
    </div>
  )
}
