# 🌱 몽글몽글 친구 탄생소

질문 3개(2지선다)에 답하고 사진 한 장을 올리면, 나를 닮은 몽글이 캐릭터가 태어나는 마이크로 서비스입니다.

- **동물 + 성격(표정)**: 답변 조합(2×2×2 = 8가지)에 따라 토끼·고양이·햄스터·강아지·여우 중 하나와 표정이 정해져요.
- **외형**: 사진에서 안경 유무와 포인트 컬러(머리색 → 옷 색, 동물은 털 색)를 뽑아 캐릭터에 반영해요.
- **화풍**: 굵은 손그림 외곽선, 머리와 몸이 붙은 동글동글한 몸, 점 눈, 빗금 볼터치, 완전 정면.

## 동작 방식

```
[질문 3개] ─→ 결과 유형 (lib/quiz.ts)
[사진]    ─→ ① GPT 비전: 안경·포인트 컬러 추출 (lib/openai.ts → analyzePhoto)
                 ↓
            ② 프롬프트 조립: 화풍 + 동물 + 표정 + 색 + 안경 (lib/prompt.ts)
                 ↓
            ③ GPT Image 2.5 sunburst: 사진을 참고 이미지로 넣어 1024×1024 캐릭터 생성 (generateCharacter)
```

- 사진은 ①과 ③에서 참고용으로만 쓰고 저장하지 않습니다. ③에서는 머리 모양·머리색·옷 색·안경(동물은 털 색·무늬)만 닮게 하고 화풍은 고정합니다.
- 브라우저에서 사진을 768px로 줄여 보냅니다.

## 수정하기 좋은 곳

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 질문·선택지, 결과 유형 8개(제목·설명·표정·찰떡 친구) | `lib/quiz.ts` |
| 화풍, 동물별 귀·꼬리, 포인트 컬러를 쓰는 방식 | `lib/prompt.ts` |
| 사진 분석 규칙, 모델 | `lib/openai.ts` |
| 화면 | `app/_components/MongleApp.tsx` |

## 환경 변수

| 이름 | 필수 | 기본값 |
| --- | --- | --- |
| `OPENAI_API_KEY` | ✅ | |
| `OPENAI_IMAGE_MODEL` | | `gpt-image-2.5-sunburst` |
| `OPENAI_IMAGE_QUALITY` | | `medium` (`low`~`max`) |
| `OPENAI_VISION_MODEL` | | `gpt-5.4-mini` |
| `RATE_LIMIT_PER_HOUR` | | `5` (IP당, 서버 인스턴스별) |

## 로컬 실행

1. `.env.local` 파일에 `OPENAI_API_KEY=` 값을 넣습니다.
2. `npm install` → `npm run dev` → http://localhost:3000

## 배포 (GitHub + Vercel)

1. GitHub 저장소에 push 합니다. (`.env.local`은 자동으로 제외됩니다)
2. https://vercel.com/new 에서 저장소를 Import 합니다.
3. **Environment Variables**에 `OPENAI_API_KEY`를 넣고 Deploy 합니다.
4. 비용 폭주를 막으려면 OpenAI 대시보드 → Limits에서 월 사용 한도를 꼭 걸어 두세요.

## 기술 스택

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · OpenAI Responses API + Images API
