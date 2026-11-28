import OpenAI, { toFile } from "openai";
import type { PhotoFeatures } from "./prompt";

export const VISION_MODEL = process.env.OPENAI_VISION_MODEL || "gpt-5.4-mini";
export const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-sunburst";
const IMAGE_QUALITY = (process.env.OPENAI_IMAGE_QUALITY || "medium") as
  | "low"
  | "medium"
  | "high"
  | "xhigh"
  | "max";

/** 사용자에게 그대로 보여 줘도 되는 오류 */
export class UserFacingError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

let client: OpenAI | null = null;
function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY)
    throw new UserFacingError(
      "서버에 OPENAI_API_KEY 가 설정되지 않았어요. 로컬은 .env.local, Vercel은 Settings → Environment Variables를 확인해 주세요.",
      500,
    );
  client ??= new OpenAI();
  return client;
}

/** 1단계: 사진에서 안경 유무와 포인트 컬러를 뽑습니다. (사진은 저장하지 않아요) */
export async function analyzePhoto(photoDataUrl: string): Promise<PhotoFeatures> {
  const res = await getClient().responses.create({
    model: VISION_MODEL,
    instructions: [
      "You analyze one photo to design a cute cartoon mascot. Look only at visual features; never identify the person.",
      "- subject: 'person' if the main subject is a human, 'animal' if it is an animal, 'none' if neither is clearly visible.",
      "- animalType: for an animal photo, which of rabbit/cat/hamster/dog/fox it is; 'other' for any other species, and 'other' for person photos.",
      "- hasGlasses: true only if the main subject is clearly wearing glasses or sunglasses.",
      "- glassesColor: frame color in simple English (e.g. 'black', 'gold', 'clear pink'); empty string if no glasses.",
      "- pointColor: the single most distinctive color of the subject, as a hex value plus a short Korean and English color name.",
      "  For a person: use the hair color if it is dyed or otherwise distinctive (blonde, red, pink, ash, etc.) → source 'hair'.",
      "  If the hair is ordinary black/dark brown, use the most noticeable clothing color instead → source 'clothing'.",
      "  If the clothing is also plain black/white/gray, pick the most vivid color on the subject; fall back to the hair color.",
      "  For an animal: use the main fur/feather color → source 'fur'. Very dark fur may be expressed as a slightly lighter shade.",
      "  Prefer a clear, pleasant tone over muddy ones (e.g. a dull navy jacket → '#3B5BA5').",
    ].join("\n"),
    input: [
      {
        role: "user",
        content: [{ type: "input_image", image_url: photoDataUrl, detail: "low" }],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "photo_features",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            subject: { type: "string", enum: ["person", "animal", "none"] },
            animalType: { type: "string", enum: ["rabbit", "cat", "hamster", "dog", "fox", "other"] },
            hasGlasses: { type: "boolean" },
            glassesColor: { type: "string" },
            pointColor: {
              type: "object",
              additionalProperties: false,
              properties: {
                hex: { type: "string", description: "#RRGGBB" },
                nameKo: { type: "string" },
                nameEn: { type: "string" },
                source: { type: "string", enum: ["hair", "clothing", "fur"] },
              },
              required: ["hex", "nameKo", "nameEn", "source"],
            },
          },
          required: ["subject", "animalType", "hasGlasses", "glassesColor", "pointColor"],
        },
      },
    },
  });

  const features = JSON.parse(res.output_text) as PhotoFeatures;
  if (!/^#[0-9a-fA-F]{6}$/.test(features.pointColor.hex)) features.pointColor.hex = "#F4A7B9";
  return features;
}

/**
 * 2단계: 사용자 사진을 참고 이미지로 함께 넣어 캐릭터를 만들고 data URL 로 돌려줍니다.
 * (사진을 그대로 바꾸는 게 아니라, 머리 모양·색·안경 같은 특징만 참고하도록 프롬프트에서 지시)
 */
export async function generateCharacter(prompt: string, photoDataUrl: string): Promise<string> {
  try {
    const [, mime, b64Photo] = photoDataUrl.match(/^data:(image\/\w+);base64,(.+)$/) ?? [];
    const photo = await toFile(Buffer.from(b64Photo ?? "", "base64"), `photo.${mime?.split("/")[1] ?? "jpg"}`, {
      type: mime ?? "image/jpeg",
    });
    const res = await getClient().images.edit({
      model: IMAGE_MODEL,
      image: photo,
      prompt,
      size: "1024x1024",
      quality: IMAGE_QUALITY,
      background: "opaque",
      output_format: "jpeg",
      output_compression: 90,
      n: 1,
    });
    const b64 = res.data?.[0]?.b64_json;
    if (!b64) throw new Error("이미지 데이터가 비어 있어요.");
    return `data:image/jpeg;base64,${b64}`;
  } catch (err) {
    if (err instanceof OpenAI.APIError && err.code === "moderation_blocked")
      throw new UserFacingError("이미지 생성이 정책상 거절됐어요. 다른 사진으로 다시 시도해 주세요.");
    throw err;
  }
}
