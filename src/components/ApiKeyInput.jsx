import { useState, useEffect } from 'react'

export default function ApiKeyInput({ apiKey, onChange }) {
  const [visible, setVisible] = useState(false)
  const [saved, setSaved] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('gemini_api_key')
    if (stored && !apiKey) {
      onChange(stored)
    }
  }, [])

  function handleSave() {
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey.trim())
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  function handleClear() {
    localStorage.removeItem('gemini_api_key')
    onChange('')
  }

  return (
    <div className="card">
      <h2 className="section-title mb-4">
        <span className="step-badge">1</span>
        API 키 설정
      </h2>

      <p className="text-sm text-gray-500 mb-3">
        Google AI Studio에서 발급받은 Gemini API 키를 입력하세요.
        키는 브라우저 로컬에만 저장됩니다.
      </p>

      <label className="label">Gemini API Key</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={visible ? 'text' : 'password'}
            value={apiKey}
            onChange={e => onChange(e.target.value)}
            placeholder="AIza..."
            className="input-base pr-10"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() => setVisible(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            title={visible ? '숨기기' : '보기'}
          >
            {visible ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7
                     a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878
                     9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3
                     3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943
                     9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943
                     9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!apiKey.trim()}
          className="btn-secondary text-sm"
        >
          {saved ? (
            <span className="text-green-600 font-semibold">저장됨</span>
          ) : '저장'}
        </button>

        {localStorage.getItem('gemini_api_key') && (
          <button
            type="button"
            onClick={handleClear}
            className="btn-secondary text-sm text-red-500 hover:text-red-600"
          >
            삭제
          </button>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-2">
        API 키가 없으신가요?{' '}
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-600 hover:underline"
        >
          Google AI Studio
        </a>
        에서 무료로 발급받으세요.
      </p>
    </div>
  )
}
