/** 화면 장식용 오리지널 마스코트 '몽글이' (간단한 SVG) */
export default function Mascot({ size = 120, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      aria-hidden
      fill="none"
      stroke="#2b2420"
      strokeWidth={4.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 몸통 */}
      <path
        d="M60 14c26 0 42 18 42 44 0 30-16 48-42 48S18 88 18 58c0-26 16-44 42-44z"
        fill="#fff"
      />
      {/* 잎사귀 */}
      <path d="M60 14c-2-6 1-11 7-12-1 6-3 10-7 12z" fill="#a8dba8" />
      {/* 팔 */}
      <path d="M19 70c-6 1-9 4-9 7" />
      <path d="M101 70c6 1 9 4 9 7" />
      {/* 눈 */}
      <ellipse cx="45" cy="62" rx="3.6" ry="4.6" fill="#2b2420" stroke="none" />
      <ellipse cx="75" cy="62" rx="3.6" ry="4.6" fill="#2b2420" stroke="none" />
      {/* 입 */}
      <path d="M55 70c2 3 4 3 5 0 1 3 3 3 5 0" strokeWidth={3.5} />
      {/* 볼터치 */}
      <ellipse cx="36" cy="72" rx="7" ry="4.5" fill="#ffc2cf" stroke="none" />
      <ellipse cx="84" cy="72" rx="7" ry="4.5" fill="#ffc2cf" stroke="none" />
    </svg>
  );
}
