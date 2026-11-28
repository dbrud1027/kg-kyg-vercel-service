import type { Animal, ResultType } from "./quiz";

/** 사진 분석 결과 */
export type PhotoFeatures = {
  subject: "person" | "animal" | "none";
  /** 동물 사진일 때 종류 (5종 밖이면 other) */
  animalType: Animal | "other";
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

BODY: a tiny chubby creature whose head and body are one soft, rounded mochi/bean shape — the head is very large and round, the body is short (about 1:1 head to body). The body is NOT wide or flat: below the arms, the sides of the body curve gently INWARD and taper down toward the tiny feet, so the lower body is a bit narrower than the head (a slim, rounded egg/teardrop-like lower half rather than a wide, squat blob).
ARMS: two THIN, SMALL, short little arms — slim and tiny compared with the body, held slightly away from the sides. No fingers.
FEET: two VERY SMALL short nub feet placed close together right under the CENTER of the round body, so the body's weight visibly rests on the middle (like a round ball balanced on two tiny feet). The feet are much narrower than the body. No toes. No neck.
POSE: standing still, PERFECTLY FRONT-FACING, symmetrical, full body visible from head to feet, centered in the frame. No action pose, no tilt, no props in hands.
LINE: thick, CONTINUOUS black hand-drawn outline with a loose sketch/drawing feel — like a confident pencil-or-brush-pen drawing: slightly wobbly, gently uneven thickness, a few strokes that overlap or don't perfectly meet at the ends. The outline is a SOLID line, NOT a dashed or dotted line, and not broken into small segments. Not vector-clean. Minimal interior lines.
COLOR: flat fills only, all in SOFT PASTEL tones (light, milky, low saturation). No shading, no gradients on the body, no texture, no 3D, no drop shadow.
HEAD: a clean round animal head with NO hair, bangs or hair strands of any kind.
EYEBROWS (required on EVERY animal): two short, small curved eyebrow strokes above the eyes, drawn in the same hand-drawn black line. Never omit them. Their angle follows the expression (raised = happy/surprised, lowered = cool/serious, slanted up in the middle = worried/shy).
FACE: placed in the lower-middle part of the head. NO NOSE — never draw a nose or nose dot on any animal. Very small simple mouth, with one short, small curved line just below the mouth like a tiny lower-lip/chin shadow. Soft pastel pink oval blush on each cheek with three short diagonal hatch lines inside.
EYES (most important): SMALL-TO-MEDIUM, round, glossy eyes set CLOSE TOGETHER near the center of the face (only about one eye-width or a little more apart). Each eye's width is only about 1/9 of the head's width, with plenty of white face around them. Each eye is a PERFECT CIRCLE (exactly as wide as it is tall — not oval, not vertically elongated), solid black, with EXACTLY TWO highlights: one LARGER white highlight at the TOP of the eye and one SMALLER highlight at the BOTTOM of the eye (a small light sky-blue/white crescent). Keep the eye outline perfectly round. No other highlights or sparkles inside the eye. Small eyes, NOT big bulging eyes.
BACKGROUND: plain pure white. No text, no letters, no logo, no border, no frame, no ground line.
`.trim();

const ANIMAL_TRAITS: Record<Animal, string> = {
  rabbit:
    "It is a little RABBIT: two long upright rabbit ears on top of the head with pale pink inner ears.",
  cat: "It is a little CAT: two small triangular cat ears on top of the head, and a thin tail curling up from behind one side.",
  hamster:
    "It is a little HAMSTER: two tiny round half-circle ears on top of the head. The head outline stays a clean, PERFECTLY ROUND circle — no puffed-out cheek bulges or wide jowls changing the silhouette.",
  dog: "It is a little PUPPY: two soft floppy ears hanging down on both sides of the head. No nose.",
  fox: "It is a little FOX: two large pointed fox ears on top of the head with darker tips, and a big fluffy fox tail with a white tip peeking out from behind one side.",
};

function colorDetail(f: PhotoFeatures): string {
  const c = `a soft pastel version of ${f.pointColor.nameEn} (based on ${f.pointColor.hex})`;
  switch (f.pointColor.source) {
    case "hair":
      return `POINT COLOR ${c}: the inner part of the ears is filled with ${c}. Keep the body white. Do not draw any hair.`;
    case "clothing":
      return `POINT COLOR ${c}: a tiny neckerchief tied around the neck, colored ${c}. Keep the body white.`;
    case "fur":
      return `POINT COLOR ${c}: the body fill is a very light tint of ${c}, and the inner ears use a slightly deeper (still pastel) shade of the same color.`;
  }
}

const REFERENCE = `
REFERENCE PHOTO: the attached image is a photo of the user (a person or their pet). Do NOT copy the photo, its pose, its background or its realism — redraw everything as the flat doodle mascot described above.
Use the photo only so the mascot clearly resembles the subject:
- Person: reflect the subject mainly through the FACE — the glasses and the overall mood of the face — plus the point color described below. NEVER draw human hair, bangs, fringe or hair strands; the head always stays a clean round animal head.
- Animal: copy the fur color and simplified markings (patches, stripes, socks, mask pattern) onto the mascot body.
The mascot's body shape, eyes, line style, pastel colors and front-facing pose always follow the style rules above, not the photo. Colors taken from the photo are always softened into pastel tones.
`.trim();

/** 동물 사진이 5종 중 하나면 사진 속 동물, 아니면 답변으로 정해진 동물 */
export function pickAnimal(result: ResultType, f: PhotoFeatures): Animal {
  return f.subject === "animal" && f.animalType !== "other" ? f.animalType : result.animal;
}

export function buildImagePrompt(result: ResultType, f: PhotoFeatures, animal: Animal): string {
  const parts = [
    STYLE,
    "",
    REFERENCE,
    "",
    "CHARACTER DETAILS:",
    `- ${ANIMAL_TRAITS[animal]} The animal parts are drawn in the same simple doodle style; the overall silhouette stays round and chubby.`,
    `- EXPRESSION: ${result.expression}.`,
    `- ${colorDetail(f)}`,
    f.hasGlasses
      ? `- GLASSES: simple doodle glasses drawn in the SAME hand-drawn line style as the character — just two round circles around the eyes joined by a short bridge line, in ${f.glassesColor || "black"} line color. Flat line drawing only: no lens glare or reflections, no glass shine, no realistic frames, hinges, nose pads or shading. The eyes are clearly visible inside the circles.`
      : "- No glasses.",
    "- No other accessories, no clothes besides what is described above.",
  ];
  return parts.join("\n");
}
