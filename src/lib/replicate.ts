import Replicate from "replicate";
import type { GenerateResult } from "./providers";

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

/**
 * FLUX.2 Pro Edit via Replicate
 * 자연어 프롬프트로 이미지를 편집합니다.
 */
export async function generateWithFlux(
    imageBase64: string,
    prompt: string
): Promise<GenerateResult> {
    // Construct editing prompt in English for better model performance
    const editPrompt = `Medical-grade cosmetic procedure simulation. Apply ONLY the following procedure to its specific target area: ${prompt}. CRITICAL CONSTRAINTS: Do NOT modify ANY area outside the procedure zone. Do NOT change skin tone, brightness, texture, or glossiness anywhere. Do NOT whiten, smooth, or add glow to skin. Do NOT reshape or enhance facial features unless explicitly targeted. Do NOT apply any global color grading or beautification. Preserve exact original lighting, shadows, background, hair, skin imperfections, and all non-target details pixel-for-pixel. Photorealistic, clinically accurate result only.`;

    const output = await replicate.run(
        "black-forest-labs/flux-2-pro",
        {
            input: {
                input_images: [imageBase64],
                prompt: editPrompt,
                guidance: 30,
                output_format: "jpg",
                output_quality: 90,
                safety_tolerance: 2,
            },
        }
    );

    // Replicate returns a URL or FileOutput
    const imageUrl = typeof output === "string" ? output : String(output);

    return {
        imageUrl,
        provider: "FLUX.2 (Replicate)",
    };
}
