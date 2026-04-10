import { useState } from 'react'

const EXAMPLES = [
  {
    label: '소프트웨어 개발 제안',
    value: `회사명: (주)테크솔루션
프로젝트명: 기업 ERP 시스템 구축
클라이언트: ABC 제조회사
프로젝트 기간: 2024년 6월 ~ 2024년 12월 (7개월)
예산 범위: 2억원
주요 내용: 재고 관리, 생산 계획, 인사/급여, 회계 통합 시스템 개발
특이사항: 클라우드 기반(AWS), 모바일 앱 연동 필요`
  },
  {
    label: '마케팅 캠페인 제안',
    value: `에이전시명: 브랜드임팩트
캠페인명: 2024 여름 시즌 디지털 마케팅
클라이언트: 신선식품 브랜드 (프레시팜)
기간: 2024년 7월 ~ 8월 (2개월)
예산: 5,000만원
목표: SNS 팔로워 30% 증가, 온라인 매출 20% 상승
채널: 인스타그램, 유튜브, 네이버 블로그, 카카오톡 채널`
  },
  {
    label: '컨설팅 서비스 제안',
    value: `컨설팅 회사: 스트래티지 파트너스
서비스: 디지털 전환(DX) 전략 수립 컨설팅
고객사: 중견 유통기업 (연매출 500억)
기간: 3개월
범위: 현황 진단, 전략 로드맵 수립, 파일럿 프로젝트 운영
기대효과: 업무 효율 30% 개선, 비용 절감 15%`
  }
]

export default function RequirementsForm({ value, onChange }) {
  const [showExamples, setShowExamples] = useState(false)

  return (
    <div className="card">
      <h2 className="section-title mb-4">
        <span className="step-badge">3</span>
        새 제안서 요구사항
      </h2>

      <p className="text-sm text-gray-500 mb-3">
        생성할 제안서의 내용을 자세히 작성할수록 더 좋은 결과를 얻을 수 있습니다.
      </p>

      {/* Example buttons */}
      <div className="mb-3">
        <button
          type="button"
          onClick={() => setShowExamples(v => !v)}
          className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
        >
          <svg className={`w-3.5 h-3.5 transition-transform ${showExamples ? 'rotate-90' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
          </svg>
          예시 불러오기
        </button>

        {showExamples && (
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLES.map(ex => (
              <button
                key={ex.label}
                type="button"
                onClick={() => { onChange(ex.value); setShowExamples(false) }}
                className="text-xs px-3 py-1.5 bg-brand-50 text-brand-700 rounded-lg hover:bg-brand-100 transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <label className="label">요구사항 상세</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={`예시:
회사명: (주)OO솔루션
프로젝트명: 웹사이트 리뉴얼
클라이언트: XYZ 기업
예산: 3,000만원
기간: 3개월
주요 내용: 반응형 디자인, CMS 구축, SEO 최적화...`}
        rows={8}
        className="input-base resize-y min-h-[160px]"
      />
      <p className="text-xs text-gray-400 mt-1 text-right">{value.length.toLocaleString()}자</p>
    </div>
  )
}
