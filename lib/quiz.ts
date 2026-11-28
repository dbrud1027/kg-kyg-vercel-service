/**
 * 문항 3개(2지선다) → 8가지 결과 유형.
 * 1번: 성격(에너지 방향)  A=밖으로 / B=안으로
 * 2번: 인간관계           A=이끌어 주기 / B=들어 주기
 * 3번: 위기 대처          A=일단 행동 / B=침착하게 조율
 */

export type Choice = "A" | "B";

export type Question = {
  id: string;
  topic: string;
  text: string;
  options: Record<Choice, string>;
};

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    topic: "성격",
    text: "갑자기 주말 하루가 통째로 비었다!",
    options: {
      A: "📱 단톡방에 \"오늘 놀 사람~?\" 바로 올린다",
      B: "🛌 이불 속 나만의 충전 시간, 아무도 못 말려",
    },
  },
  {
    id: "q2",
    topic: "인간관계",
    text: "친구가 한숨을 쉬며 \"나 요즘 좀 힘들어…\" 한다",
    options: {
      A: "🍰 \"일단 맛있는 거 먹으러 가자!\" 기분부터 풀어 준다",
      B: "🫂 조용히 옆에 앉아 끝까지 이야기를 들어 준다",
    },
  },
  {
    id: "q3",
    topic: "위기 대처",
    text: "약속 시간 5분 전, 나는 아직 집이다…",
    options: {
      A: "🏃 당장 뛰어나가며 사과 문자를 보낸다",
      B: "📞 솔직하게 연락해서 약속을 조금 미루자고 한다",
    },
  },
];

export type Animal = "rabbit" | "cat" | "hamster" | "dog" | "fox";

export const ANIMAL_KO: Record<Animal, string> = {
  rabbit: "토끼",
  cat: "고양이",
  hamster: "햄스터",
  dog: "강아지",
  fox: "여우",
};

export type ResultKey = `${Choice}${Choice}${Choice}`;

export type ResultType = {
  key: ResultKey;
  animal: Animal;
  emoji: string;
  title: string;
  /** 동물 이름 없는 성격 수식어 (사진 속 동물로 바뀔 때 사용) */
  persona: string;
  tagline: string;
  description: string[];
  tags: string[];
  /** 잘 맞는 유형 */
  match: ResultKey;
  /** 이미지 생성용 표정 묘사 (영어) */
  expression: string;
};

export const RESULTS: Record<ResultKey, ResultType> = {
  AAA: {
    key: "AAA",
    animal: "dog",
    emoji: "🐶",
    title: "직진 돌격대장 댕댕이",
    persona: "직진 돌격대장",
    tagline: "생각보다 몸이 먼저 출발하는 타입",
    description: [
      "재밌어 보이면 일단 뛰어들고 보는 에너지 부자예요.",
      "친구가 처지면 손을 잡고 밖으로 끌고 나가 기분을 바꿔 줘요.",
      "실수해도 \"미안! 다음엔 더 잘할게!\" 하고 금방 털고 일어나요.",
    ],
    tags: ["#행동력만렙", "#분위기담당", "#회복탄력성"],
    match: "BBB",
    expression:
      "a big happy open-mouth grin, bright sparkling eyes, eyebrows raised with excitement — full of energy",
  },
  AAB: {
    key: "AAB",
    animal: "fox",
    emoji: "🦊",
    title: "센스 만점 분위기 메이커 여우",
    persona: "센스 만점 분위기 메이커",
    tagline: "판을 읽고 모두를 즐겁게 만드는 타입",
    description: [
      "사람 많은 곳에서 빛나지만, 머릿속은 늘 한 수 앞을 계산 중이에요.",
      "친구의 기분을 재빨리 알아채고 딱 맞는 방법으로 챙겨 줘요.",
      "곤란한 상황도 말 한마디로 부드럽게 정리하는 협상가예요.",
    ],
    tags: ["#눈치백단", "#말센스", "#플랜B장인"],
    match: "BBA",
    expression:
      "a confident little smile with the corners of the mouth curled up, eyes slightly narrowed in a clever, playful way",
  },
  ABA: {
    key: "ABA",
    animal: "rabbit",
    emoji: "🐰",
    title: "깡총깡총 해피 바이러스 토끼",
    persona: "해피 바이러스",
    tagline: "같이 있으면 괜히 웃음이 나는 타입",
    description: [
      "밝고 다정해서 어디서든 금방 친구가 생겨요.",
      "고민 상담을 들으면 같이 울고 같이 웃어 주는 공감 요정이에요.",
      "급할 땐 바로 뛰어나가는 행동파! 진심이 늘 먼저 도착해요.",
    ],
    tags: ["#공감요정", "#웃음보", "#인싸력"],
    match: "BAB",
    expression:
      "bright happy eyes with a few little star sparkles floating around the head, a wide cheerful open smile, extra rosy cheeks — overflowing with joy",
  },
  ABB: {
    key: "ABB",
    animal: "dog",
    emoji: "🐕",
    title: "다정다감 순둥 댕댕이",
    persona: "다정다감 순둥이",
    tagline: "곁에 있으면 마음이 놓이는 타입",
    description: [
      "사람을 좋아하지만 무리하지 않는, 따뜻하고 한결같은 친구예요.",
      "친구 이야기를 끝까지 들어 주고 조용히 편을 들어 줘요.",
      "문제가 생겨도 솔직하게 말하고 차근차근 함께 풀어 가요.",
    ],
    tags: ["#다정함", "#믿음직", "#한결같음"],
    match: "BAA",
    expression:
      "a gentle soft closed-mouth smile, calm round friendly eyes, relaxed and warm",
  },
  BAA: {
    key: "BAA",
    animal: "cat",
    emoji: "🐱",
    title: "겉차속따 츤데레 고양이",
    persona: "겉차속따 츤데레",
    tagline: "관심 없는 척, 사실 제일 먼저 챙기는 타입",
    description: [
      "혼자만의 시간이 소중하지만, 내 사람에게는 누구보다 진심이에요.",
      "\"별거 아냐\" 하면서 친구 손에 간식을 쥐여 주는 스타일!",
      "위기 앞에서는 말없이 빠르게 움직여 해결해 버려요.",
    ],
    tags: ["#츤데레", "#조용한실행력", "#내사람챙김"],
    match: "ABB",
    expression:
      "half-lidded unimpressed eyes, a tiny pouty mouth, cheeks blushing slightly — acting cool but secretly pleased",
  },
  BAB: {
    key: "BAB",
    animal: "fox",
    emoji: "🦊",
    title: "치밀한 꾀돌이 여우",
    persona: "치밀한 꾀돌이",
    tagline: "조용히, 하지만 완벽하게 계획하는 타입",
    description: [
      "말수는 적어도 머릿속엔 언제나 플랜이 A부터 Z까지 있어요.",
      "친구 고민엔 감정보다 현실적인 해결책을 먼저 건네요.",
      "급한 상황일수록 침착하게 일정을 다시 짜는 전략가예요.",
    ],
    tags: ["#계획형", "#침착함", "#해결사"],
    match: "ABA",
    expression:
      "calm half-closed eyes and a small knowing smile, composed and quietly clever",
  },
  BBA: {
    key: "BBA",
    animal: "hamster",
    emoji: "🐹",
    title: "허둥지둥 볼빵빵 햄스터",
    persona: "허둥지둥 노력파",
    tagline: "마음이 급해서 발이 먼저 동동거리는 타입",
    description: [
      "조용하고 여리지만 책임감은 누구보다 커요.",
      "친구 이야기를 들으면 내 일처럼 걱정하고 오래 기억해 줘요.",
      "위기가 오면 허둥지둥… 그래도 끝까지 해내는 노력파예요.",
    ],
    tags: ["#책임감", "#걱정인형", "#노력파"],
    match: "AAB",
    expression:
      "surprised wide round eyes, a small round 'o' mouth, a single sweat drop beside the head — flustered but trying hard",
  },
  BBB: {
    key: "BBB",
    animal: "hamster",
    emoji: "🐹",
    title: "수줍은 몽글몽글 햄스터",
    persona: "수줍은 몽글몽글",
    tagline: "느리지만 깊게 마음을 여는 타입",
    description: [
      "낯가림이 있지만, 한번 친해지면 세상에서 제일 포근한 친구예요.",
      "말보다 귀를 먼저 여는 최고의 리스너예요.",
      "서두르기보다 상황을 정리하고 차분하게 해결하는 편이에요.",
    ],
    tags: ["#수줍음", "#리스너", "#포근함"],
    match: "AAA",
    expression:
      "a shy wobbly little smile, eyes gently looking down, extra big pink blush — bashful and sweet",
  },
};

export const ANIMAL_EMOJI: Record<Animal, string> = {
  rabbit: "🐰",
  cat: "🐱",
  hamster: "🐹",
  dog: "🐶",
  fox: "🦊",
};

/** 결과 이름: 답변대로의 동물이면 원래 이름, 사진 속 동물로 바뀌었으면 '성격 + 동물' */
export function displayTitle(r: ResultType, animal: Animal): { emoji: string; title: string } {
  if (animal === r.animal) return { emoji: r.emoji, title: r.title };
  return { emoji: ANIMAL_EMOJI[animal], title: `${r.persona} ${ANIMAL_KO[animal]}` };
}

export function resultKeyOf(answers: Choice[]): ResultKey {
  if (answers.length !== QUESTIONS.length || answers.some((a) => a !== "A" && a !== "B"))
    throw new Error("답변 형식이 올바르지 않아요.");
  return answers.join("") as ResultKey;
}
