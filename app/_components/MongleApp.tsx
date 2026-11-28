"use client";

import { useEffect, useRef, useState } from "react";
import type { PhotoFeatures } from "@/lib/prompt";
import {
  ANIMAL_KO,
  QUESTIONS,
  RESULTS,
  displayTitle,
  type Animal,
  type Choice,
  type ResultKey,
} from "@/lib/quiz";
import Mascot from "./Mascot";

type Stage = "intro" | "quiz" | "photo" | "loading" | "result";

type Created = { resultKey: ResultKey; animal: Animal; features: PhotoFeatures; image: string };

const LOADING_MESSAGES = [
  "사진 속 포인트 컬러를 찾는 중…",
  "안경을 썼는지 살펴보는 중…",
  "말랑한 반죽을 동글동글 빚는 중…",
  "귀를 붙이고 있어요…",
  "볼터치를 톡톡 찍는 중…",
  "표정을 고르고 있어요…",
  "거의 다 됐어요! 몽글몽글…",
];

/** 업로드 사진을 최대 768px JPEG로 줄여서 보냅니다. (서버 용량 제한 + 속도) */
async function shrinkPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 768 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={`animate-pop w-full rounded-[28px] border-[3px] border-ink bg-white px-6 py-8 shadow-[6px_6px_0_#3a2e2a] ${className}`}
    >
      {children}
    </section>
  );
}

function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = "", ...rest } = props;
  return (
    <button
      {...rest}
      className={`w-full rounded-full border-[3px] border-ink bg-pink px-6 py-4 font-display text-xl text-white shadow-[3px_3px_0_#3a2e2a] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    />
  );
}

export default function MongleApp() {
  const [stage, setStage] = useState<Stage>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Choice[]>([]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msgIdx, setMsgIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stage !== "loading") return;
    const t = setInterval(() => setMsgIdx((i) => (i + 1) % LOADING_MESSAGES.length), 3500);
    return () => clearInterval(t);
  }, [stage]);

  function restart() {
    setStage("intro");
    setStep(0);
    setAnswers([]);
    setPhoto(null);
    setCreated(null);
    setError(null);
  }

  function choose(c: Choice) {
    const next = [...answers.slice(0, step), c];
    setAnswers(next);
    if (step + 1 < QUESTIONS.length) setStep(step + 1);
    else setStage("photo");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    try {
      setPhoto(await shrinkPhoto(file));
    } catch {
      setError("이 사진은 읽을 수 없어요. JPG나 PNG 사진으로 다시 올려 주세요.");
    }
  }

  async function create() {
    if (!photo) return;
    setStage("loading");
    setMsgIdx(0);
    setError(null);
    try {
      const res = await fetch("/api/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo, answers }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "캐릭터를 만들지 못했어요. 다시 시도해 주세요.");
      setCreated(data as Created);
      setStage("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStage("photo");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* 클립보드 권한이 없으면 무시 */
    }
  }

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-6">
      {stage === "intro" && (
        <Card className="text-center">
          <p className="font-display text-lg text-pink">몽글몽글 마을 주민 등록</p>
          <h1 className="mt-2 font-display text-[34px] leading-tight">
            나는 어떤
            <br />
            몽글이로 태어날까?
          </h1>
          <Mascot size={150} className="animate-wobble mx-auto my-6" />
          <p className="leading-relaxed text-ink/80">
            질문 3개에 답하고 사진 한 장을 올리면
            <br />
            나를 닮은 몽글이가 태어나요!
          </p>
          <ul className="mt-4 space-y-1 text-sm text-ink/60">
            <li>🐰 🐱 🐹 🐶 🦊 다섯 동물 중 나는?</li>
            <li>👓 안경 · 🎨 포인트 컬러까지 쏙 닮게</li>
          </ul>
          <PrimaryButton className="mt-8" onClick={() => setStage("quiz")}>
            시작하기
          </PrimaryButton>
        </Card>
      )}

      {stage === "quiz" && (
        <Card key={step}>
          <div className="mb-6 flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white">
              <div
                className="h-full bg-pink transition-all"
                style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <span className="font-display">
              {step + 1}/{QUESTIONS.length}
            </span>
          </div>
          <p className="font-display text-pink">Q{step + 1}. {QUESTIONS[step].topic}</p>
          <h2 className="mt-2 font-display text-2xl leading-snug">{QUESTIONS[step].text}</h2>
          <div className="mt-8 flex flex-col gap-4">
            {(["A", "B"] as Choice[]).map((c) => (
              <button
                key={c}
                onClick={() => choose(c)}
                className={`rounded-2xl border-[3px] border-ink px-5 py-5 text-left text-[17px] leading-snug transition hover:-translate-y-0.5 active:translate-y-0.5 ${
                  answers[step] === c ? "bg-pink-soft" : "bg-cream"
                }`}
              >
                {QUESTIONS[step].options[c]}
              </button>
            ))}
          </div>
          {step > 0 && (
            <button className="mt-6 text-sm text-ink/50 underline" onClick={() => setStep(step - 1)}>
              ← 이전 질문
            </button>
          )}
        </Card>
      )}

      {stage === "photo" && (
        <Card className="text-center">
          <p className="font-display text-pink">마지막 단계!</p>
          <h2 className="mt-2 font-display text-2xl">나(또는 우리 집 동물)의 사진을 올려 주세요</h2>
          <p className="mt-2 text-sm text-ink/60">안경 · 머리색 · 옷 색 · 털 색을 참고해요</p>

          <button
            onClick={() => fileRef.current?.click()}
            className="mx-auto mt-6 flex aspect-square w-56 items-center justify-center overflow-hidden rounded-[28px] border-[3px] border-dashed border-ink bg-cream"
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="올린 사진" className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-lg text-ink/60">
                📷
                <br />
                눌러서 사진 고르기
              </span>
            )}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

          {error && (
            <p className="mt-4 rounded-xl bg-pink-soft px-4 py-3 text-sm text-ink">{error}</p>
          )}

          <PrimaryButton className="mt-6" disabled={!photo} onClick={create}>
            몽글이 탄생시키기 ✨
          </PrimaryButton>
          {photo && (
            <button className="mt-3 text-sm text-ink/50 underline" onClick={() => fileRef.current?.click()}>
              다른 사진 고르기
            </button>
          )}
          <p className="mt-6 text-xs leading-relaxed text-ink/40">
            사진은 캐릭터를 만드는 데에만 쓰이고 저장하지 않아요.
            <br />
            사진 분석과 이미지 생성에 OpenAI API를 사용해요.
          </p>
        </Card>
      )}

      {stage === "loading" && (
        <Card className="text-center">
          <Mascot size={140} className="animate-wobble mx-auto" />
          <h2 className="mt-6 font-display text-2xl">몽글이가 태어나는 중…</h2>
          <p className="mt-3 min-h-6 text-ink/70">{LOADING_MESSAGES[msgIdx]}</p>
          <p className="mt-6 text-xs text-ink/40">보통 30초~1분 정도 걸려요. 창을 닫지 말아 주세요!</p>
        </Card>
      )}

      {stage === "result" && created && (
        <ResultView created={created} onRestart={restart} onCopy={copyLink} copied={copied} />
      )}
    </div>
  );
}

function ResultView({
  created,
  onRestart,
  onCopy,
  copied,
}: {
  created: Created;
  onRestart: () => void;
  onCopy: () => void;
  copied: boolean;
}) {
  const r = RESULTS[created.resultKey];
  const match = RESULTS[r.match];
  const f = created.features;
  const animal = created.animal ?? r.animal;
  const { emoji, title } = displayTitle(r, animal);

  return (
    <Card className="text-center">
      <p className="font-display text-pink">몽글몽글 마을에 새 주민이 태어났어요!</p>
      <div className="mx-auto mt-4 overflow-hidden rounded-[24px] border-[3px] border-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={created.image} alt={`${title} 캐릭터`} className="block w-full" />
      </div>

      <p className="mt-6 text-ink/60">{r.tagline}</p>
      <h2 className="mt-1 font-display text-[28px] leading-tight">
        {emoji} {title}
      </h2>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {r.tags.map((t) => (
          <span key={t} className="rounded-full bg-pink-soft px-3 py-1 text-sm">
            {t}
          </span>
        ))}
      </div>

      <ul className="mt-6 space-y-2 rounded-2xl bg-cream px-5 py-4 text-left text-[15px] leading-relaxed">
        {r.description.map((d) => (
          <li key={d}>· {d}</li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <div className="rounded-2xl border-2 border-ink px-2 py-3">
          <p className="text-ink/50">동물</p>
          <p className="mt-1 font-display text-base">{ANIMAL_KO[animal]}</p>
        </div>
        <div className="rounded-2xl border-2 border-ink px-2 py-3">
          <p className="text-ink/50">포인트 컬러</p>
          <p className="mt-1 flex items-center justify-center gap-1 font-display text-base">
            <span
              className="inline-block h-4 w-4 rounded-full border-2 border-ink"
              style={{ background: f.pointColor.hex }}
            />
            {f.pointColor.nameKo}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-ink px-2 py-3">
          <p className="text-ink/50">안경</p>
          <p className="mt-1 font-display text-base">{f.hasGlasses ? "👓 착용" : "없음"}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/40 px-4 py-3 text-sm">
        💞 찰떡 친구: <b>{match.emoji} {match.title}</b>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <a
          href={created.image}
          download={`mongle-${animal}.jpg`}
          className="block w-full rounded-full border-[3px] border-ink bg-pink px-6 py-4 font-display text-xl text-white shadow-[3px_3px_0_#3a2e2a]"
        >
          이미지 저장하기
        </a>
        <div className="flex gap-3">
          <button
            onClick={onCopy}
            className="flex-1 rounded-full border-[3px] border-ink bg-white px-4 py-3 font-display"
          >
            {copied ? "복사 완료!" : "🔗 링크 복사"}
          </button>
          <button
            onClick={onRestart}
            className="flex-1 rounded-full border-[3px] border-ink bg-white px-4 py-3 font-display"
          >
            ↺ 다시 하기
          </button>
        </div>
      </div>
    </Card>
  );
}
