const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'
const TEXT_MODEL = 'gemini-3.1-flash-lite-preview'
const IMAGE_MODEL = 'gemini-3.1-flash-image-preview'

async function callGemini(model, apiKey, body) {
  const url = `${GEMINI_BASE}/${model}:generateContent?key=${apiKey}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    const msg = errData?.error?.message || `HTTP ${res.status}`
    throw new Error(`Gemini API 오류 (${model}): ${msg}`)
  }

  return res.json()
}

/**
 * Generate proposal text using gemini-3.1-flash-lite-preview
 */
export async function generateProposalText(apiKey, templateText, requirements) {
  const prompt = `당신은 전문 제안서 작성 전문가입니다. 아래 참고 제안서 양식을 분석하고, 주어진 요구사항에 맞는 새로운 제안서를 작성해주세요.

## 참고 제안서 양식:
${templateText}

## 새 제안서 요구사항:
${requirements}

## 작성 지침:
1. 참고 양식의 전체적인 구조, 목차, 섹션 순서를 그대로 따라주세요.
2. 내용은 요구사항에 맞게 완전히 새롭게 작성해주세요.
3. 전문적이고 설득력 있는 문체로 작성해주세요.
4. 이미지나 다이어그램이 들어가면 좋을 위치에는 반드시 아래 형식의 플레이스홀더를 삽입해주세요:
   [IMAGE_PLACEHOLDER: 해당 이미지에 대한 구체적이고 상세한 설명 (예: 회사 로고와 슬로건이 있는 표지 이미지, 파란색과 흰색 톤)]
5. Markdown 형식으로 작성해주세요.
6. 이미지 플레이스홀더는 각 주요 섹션에 최소 1개씩, 전체 2~5개 정도 삽입해주세요.

지금 바로 새로운 제안서를 작성해주세요:`

  const data = await callGemini(TEXT_MODEL, apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192
    }
  })

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('텍스트 생성 결과가 비어있습니다.')
  return text
}

/**
 * Generate a single image using gemini-3.1-flash-image-preview
 * Returns a data URL string or null on failure.
 */
export async function generateImage(apiKey, description) {
  const prompt = `Professional business proposal image: ${description}.
Clean, modern, corporate style. High quality, photorealistic or polished illustration.`

  const data = await callGemini(IMAGE_MODEL, apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ['IMAGE', 'TEXT']
    }
  })

  const parts = data?.candidates?.[0]?.content?.parts ?? []
  for (const part of parts) {
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType || 'image/png'
      return `data:${mime};base64,${part.inlineData.data}`
    }
  }
  return null
}

/**
 * Extract all image placeholders from generated text.
 * Returns array of { placeholder, description }
 */
export function extractImagePlaceholders(text) {
  const regex = /\[IMAGE_PLACEHOLDER:\s*(.*?)\]/g
  const results = []
  let match
  while ((match = regex.exec(text)) !== null) {
    results.push({
      placeholder: match[0],
      description: match[1].trim()
    })
  }
  // Deduplicate by placeholder string
  const seen = new Set()
  return results.filter(item => {
    if (seen.has(item.placeholder)) return false
    seen.add(item.placeholder)
    return true
  })
}
