import type { Animal, ResultType } from "./quiz";

/** 사진 분석 결과 */
export type PhotoFeatures = {
  subject: "person" | "animal" | "none";
  hasGlasses: boolean;
  glassesColor: string;
  pointColor: {
    hex: string;
    nameKo: string;
    nameEn: string;
    source: "hair" | "clothing" | "fur";
  };
};

/**
 * 오리지널 '몽글이' 화풍.
 * 특정 작품의 캐릭터를 따라 그리지 않도록, 일반적인 ゆるかわ 낙서풍 특징만 묘사합니다.
 */
const STYLE = `
Original mascot character illustration in a simple hand-drawn "yurukawa" doodle style, like a cute sticker drawn with a felt-tip brush pen.

BODY: a tiny chubby creature whose head and body are one soft, rounded mochi/bean shape — the head is very large and round, the body is short and slightly wider at the bottom (about 1:1 head to body). Two short stubby nub arms held slightly away from the sides, two short stubby nub feet. No neck, no fingers, no toes.
POSE: standing still, PERFECTLY FRONT-FACING, symmetrical, full body visible from head to feet, centered in the frame. No action pose, no tilt, no props in hands.
LINE: thick black outline of uniform weight, slightly wobbly and hand-made, with tiny gaps where strokes don't fully close. Minimal interior lines.
COLOR: flat fills only. No shading, no gradients, no texture, no highlights, no 3D, no drop shadow.
FACE: placed in the lower-middle part of the head. Two small solid black oval eyes set far apart, each with one tiny white highlight dot. Very small simple mouth. Soft pink oval blush on each cheek with three short diagonal hatch lines inside.
BACKGROUND: plain pure white. No text, no letters, no logo, no border, no frame, no ground line.
`.trim();

const ANIMAL_TRAITS: Record<Animal, string> = {
  rabbit:
    "It is a little RABBIT: two long upright rabbit ears on top of the head with pale pink inner ears.",
  cat: "It is a little CAT: two small triangular cat ears on top of the head, and a thin tail curling up from behind one side.",
  hamster:
    "It is a little HAMSTER: two tiny round half-circle ears on top of the head, and extra-puffy round cheeks.",
  dog: "It is a little PUPPY: two soft floppy ears hanging down on both sides of the head, and a tiny round black nose above the mouth.",
  fox: "It is a little FOX: two large pointed fox ears on top of the head with darker tips, and a big fluffy fox tail with a white tip peeking out from behind one side.",
};

function colorDetail(f: PhotoFeatures): string {
  const c = `${f.pointColor.nameEn} (${f.pointColor.hex})`;
  switch (f.pointColor.source) {
    case "hair":
      return `POINT COLOR ${c}: a small tuft of hair sprouting from the top of the head, colored ${c}. Keep the body white.`;
    case "clothing":
      return `POINT COLOR ${c}: a tiny neckerchief tied around the neck, colored ${c}. Keep the body white.`;
    case "fur":
      return `POINT COLOR ${c}: the body fill is a soft, light pastel tint of ${c}, and the inner ears use a slightly deeper shade of the same color.`;
  }
}

export function buildImagePrompt(result: ResultType, f: PhotoFeatures): string {
  const parts = [
    STYLE,
    "",
    "CHARACTER DETAILS:",
    `- ${ANIMAL_TRAITS[result.animal]} The animal parts are drawn in the same simple doodle style; the overall silhouette stays round and chubby.`,
    `- EXPRESSION: ${result.expression}.`,
    `- ${colorDetail(f)}`,
    f.hasGlasses
      ? `- GLASSES: wearing simple round glasses with thin ${f.glassesColor || "black"} frames over the eyes; the eyes are still visible through the lenses.`
      : "- No glasses.",
    "- No other accessories, no clothes besides what is described above.",
  ];
  return parts.join("\n");
}
