import { GoogleGenerativeAI } from "@google/generative-ai";
import type { GenerateResult } from "./providers";

/**
 * Gemini Imagen via Google Generative AI
 * 이미지 + 텍스트 멀티모달 프롬프트로 시술 시뮬레이션을 수행합니다.
 */
export async function generateWithGemini(
    imageBase64: string,
    prompt: string
): Promise<GenerateResult> {
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GOOGLE_GEMINI_API_KEY is not configured");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash-image",
        generationConfig: {
            // @ts-expect-error - responseModalities is supported for image generation
            responseModalities: ["image", "text"],
        },
    });

    // Strip data URL prefix to get raw base64
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const mimeType = imageBase64.match(/^data:(image\/\w+);base64,/)?.[1] || "image/jpeg";

    const editPrompt = `You are a medical-grade cosmetic procedure simulation tool. Your output is used in clinical consultations, so ACCURACY and FIDELITY to the original image are the top priority — more important than making the result look attractive.

TASK: Given this face photo, simulate ONLY the following procedure on the SPECIFIC target area: "${prompt}".

STRICT RULES — VIOLATION OF ANY RULE IS UNACCEPTABLE:
1. ONLY modify the specific area directly affected by the described procedure. Every other pixel must remain IDENTICAL to the original image.
2. DO NOT alter skin tone, brightness, texture, or glossiness of any area outside the procedure zone.
3. DO NOT whiten, brighten, smooth, or add shine/glow to the skin anywhere.
4. DO NOT reshape, slim, or enhance any facial features (jawline, nose, eyes, lips, etc.) unless the procedure explicitly targets them.
5. DO NOT apply any global color grading, contrast adjustment, or filter effect.
6. DO NOT make the person look more attractive, younger, or "better" in any general way.
7. Preserve the EXACT original lighting, shadows, background, hair, clothing, skin imperfections (pores, blemishes, scars outside the target area), and overall image quality.
8. The 'after' image must be indistinguishable from the 'before' image in all non-target areas — as if those regions were copied pixel-for-pixel.

Generate the result as a photorealistic image.`;

    const result = await model.generateContent([
        {
            inlineData: {
                mimeType,
                data: base64Data,
            },
        },
        { text: editPrompt },
    ]);

    const response = result.response;
    const parts = response.candidates?.[0]?.content?.parts;

    if (!parts) {
        throw new Error("Gemini did not return any content");
    }

    // Find the image part in the response
    for (const part of parts) {
        if (part.inlineData) {
            const generatedBase64 = part.inlineData.data;
            const generatedMime = part.inlineData.mimeType || "image/png";
            return {
                imageUrl: `data:${generatedMime};base64,${generatedBase64}`,
                provider: "Imagen (Google Gemini)",
            };
        }
    }

    throw new Error("Gemini response did not contain an image. The safety filter may have blocked the generation.");
}
