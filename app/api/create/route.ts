import { analyzePhoto, generateCharacter, UserFacingError } from "@/lib/openai";
import { buildImagePrompt, pickAnimal } from "@/lib/prompt";
import { RESULTS, resultKeyOf, type Choice } from "@/lib/quiz";
import { checkRateLimit } from "@/lib/rateLimit";

// 이미지 생성은 30~90초 걸릴 수 있어요.
export const maxDuration = 180;

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkRateLimit(ip))
      throw new UserFacingError("잠깐! 너무 많이 만들었어요. 조금 쉬었다가 다시 해 주세요 🐾", 429);

    const body = (await req.json().catch(() => null)) as {
      photo?: unknown;
      answers?: unknown;
    } | null;
    const photo = typeof body?.photo === "string" ? body.photo : "";
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(photo))
      throw new UserFacingError("사진을 다시 올려 주세요.");
    if (photo.length * 0.75 > MAX_PHOTO_BYTES)
      throw new UserFacingError("사진 용량이 너무 커요. 다른 사진으로 시도해 주세요.");

    const result = RESULTS[resultKeyOf(Array.isArray(body?.answers) ? (body.answers as Choice[]) : [])];

    const features = await analyzePhoto(photo);
    if (features.subject === "none")
      throw new UserFacingError("사진에서 사람이나 동물을 찾지 못했어요. 얼굴이 잘 보이는 사진으로 다시 올려 주세요!");

    const animal = pickAnimal(result, features);
    const image = await generateCharacter(buildImagePrompt(result, features, animal), photo);

    return Response.json({ resultKey: result.key, animal, features, image });
  } catch (err) {
    if (err instanceof UserFacingError)
      return Response.json({ error: err.message }, { status: err.status });
    if (err instanceof Error && err.message === "답변 형식이 올바르지 않아요.")
      return Response.json({ error: err.message }, { status: 400 });
    console.error("[create]", err);
    return Response.json(
      { error: "캐릭터를 만드는 중에 문제가 생겼어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
