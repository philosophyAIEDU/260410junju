import { useState, useCallback } from 'react'
import ApiKeyInput from './components/ApiKeyInput'
import TemplateUpload from './components/TemplateUpload'
import RequirementsForm from './components/RequirementsForm'
import ProposalOutput from './components/ProposalOutput'
import {
  generateProposalText,
  generateImage,
  extractImagePlaceholders
} from './utils/geminiApi'

export default function App() {
  const [apiKey, setApiKey] = useState('')
  const [templateText, setTemplateText] = useState('')
  const [requirements, setRequirements] = useState('')
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState('')
  const [proposalMarkdown, setProposalMarkdown] = useState('')
  const [imageMap, setImageMap] = useState({}) // { placeholder: dataUrl }
  const [error, setError] = useState('')

  async function handleGenerate() {
    setError('')
    if (!apiKey.trim()) { setError('API 키를 입력해주세요.'); return }
    if (!templateText.trim()) { setError('참고 제안서 양식을 업로드하거나 입력해주세요.'); return }
    if (!requirements.trim()) { setError('새 제안서 요구사항을 입력해주세요.'); return }

    setGenerating(true)
    setProposalMarkdown('')
    setImageMap({})

    try {
      // Step 1: Generate proposal text
      setProgress('제안서 텍스트 생성 중...')
      const text = await generateProposalText(apiKey, templateText, requirements)
      setProposalMarkdown(text)

      // Step 2: Extract image placeholders
      const placeholders = extractImagePlaceholders(text)
      if (placeholders.length === 0) {
        setProgress('')
        return
      }

      // Initialize imageMap with null values (shows skeleton)
      const initialMap = {}
      for (const item of placeholders) {
        initialMap[item.placeholder] = null
      }
      setImageMap({ ...initialMap })

      // Step 3: Generate images sequentially
      for (let i = 0; i < placeholders.length; i++) {
        const { placeholder, description } = placeholders[i]
        setProgress(`이미지 생성 중... (${i + 1}/${placeholders.length})`)
        try {
          const dataUrl = await generateImage(apiKey, description)
          setImageMap(prev => ({ ...prev, [placeholder]: dataUrl }))
        } catch (imgErr) {
          console.warn(`이미지 생성 실패 (${i + 1}): ${imgErr.message}`)
          // Mark as failed (keeps skeleton without crashing)
          setImageMap(prev => ({ ...prev, [placeholder]: '' }))
        }
      }

      setProgress('')
    } catch (e) {
      setError(e.message || '제안서 생성 중 오류가 발생했습니다.')
    } finally {
      setGenerating(false)
      setProgress('')
    }
  }

  function handleReset() {
    setProposalMarkdown('')
    setImageMap({})
    setError('')
    setProgress('')
  }

  const canGenerate = apiKey.trim() && templateText.trim() && requirements.trim() && !generating

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1
                     0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">AI 제안서 생성기</h1>
              <p className="text-xs text-gray-400">Powered by Google Gemini</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="hidden sm:block px-2 py-1 bg-gray-100 rounded-md font-mono">
              gemini-2.0-flash-lite
            </span>
            <span className="hidden sm:block">+</span>
            <span className="hidden sm:block px-2 py-1 bg-purple-50 text-purple-600 rounded-md font-mono">
              image-generation
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Left panel – inputs */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <ApiKeyInput apiKey={apiKey} onChange={setApiKey} />
            <TemplateUpload templateText={templateText} onTextChange={setTemplateText} />
            <RequirementsForm value={requirements} onChange={setRequirements} />

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
                <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="btn-primary w-full py-3.5 text-base"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10"
                        stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    생성 중...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"/>
                    </svg>
                    제안서 생성하기
                  </>
                )}
              </button>

              {proposalMarkdown && !generating && (
                <button onClick={handleReset} className="btn-secondary w-full text-sm">
                  초기화
                </button>
              )}
            </div>

            {/* Info */}
            <div className="text-xs text-gray-400 space-y-1 p-3 bg-gray-50 rounded-xl">
              <p className="font-semibold text-gray-500">참고사항</p>
              <p>API 요청은 브라우저에서 직접 처리되며, 서버에 저장되지 않습니다.</p>
              <p>이미지 생성은 Gemini Image Generation 모델을 사용합니다.</p>
              <p>제안서 길이에 따라 30초~2분이 소요될 수 있습니다.</p>
            </div>
          </div>

          {/* Right panel – output */}
          <div className="lg:col-span-3">
            {!proposalMarkdown && !generating ? (
              <div className="card h-full min-h-[400px] flex flex-col items-center justify-center text-center gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1
                         0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">아직 생성된 제안서가 없습니다</p>
                  <p className="text-sm text-gray-400 mt-1">
                    왼쪽에서 양식을 업로드하고 요구사항을 입력한 후<br/>
                    <span className="text-brand-600 font-medium">제안서 생성하기</span> 버튼을 클릭하세요.
                  </p>
                </div>

                {/* How it works */}
                <div className="mt-4 w-full max-w-sm text-left">
                  <p className="text-xs font-semibold text-gray-400 mb-3 text-center">작동 방식</p>
                  <div className="space-y-2">
                    {[
                      { step: '1', label: 'API 키 입력', desc: 'Google Gemini API 키 설정' },
                      { step: '2', label: '양식 업로드', desc: '참고할 제안서 파일 또는 텍스트' },
                      { step: '3', label: '요구사항 작성', desc: '새 제안서의 내용과 목적' },
                      { step: '4', label: 'AI 생성', desc: '텍스트 + 이미지 자동 생성' },
                    ].map(item => (
                      <div key={item.step} className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold
                          flex items-center justify-center shrink-0">
                          {item.step}
                        </span>
                        <div>
                          <span className="text-xs font-semibold text-gray-700">{item.label}</span>
                          <span className="text-xs text-gray-400"> — {item.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <ProposalOutput
                markdown={proposalMarkdown}
                imageMap={imageMap}
                loading={generating}
                progress={progress}
              />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-4 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-xs text-gray-400">
          AI 제안서 생성기 · Google Gemini API 사용 · API 키는 로컬에만 저장됩니다
        </div>
      </footer>
    </div>
  )
}
