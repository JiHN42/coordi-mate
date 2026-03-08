import { NextRequest, NextResponse } from "next/server";
import type { GenerateRequest, GenerateResult } from "@/lib/providers";
import { generateWithFlux } from "@/lib/replicate";
import { generateWithGemini } from "@/lib/gemini";
import { uploadImageToStorage, saveArchiveEntry } from "@/lib/supabase";

async function archiveResult(
    originalImage: string,
    generatedImageUrl: string,
    prompt: string,
    provider: string
) {
    try {
        if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
            return;
        }

        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        const originalPath = `originals/${timestamp}_${randomSuffix}.jpg`;
        const generatedPath = `generated/${timestamp}_${randomSuffix}.jpg`;

        const [originalUrl, generatedUrl] = await Promise.all([
            uploadImageToStorage(originalImage, originalPath),
            uploadImageToStorage(generatedImageUrl, generatedPath),
        ]);

        await saveArchiveEntry(originalUrl, generatedUrl, prompt, provider);
    } catch (error) {
        console.error("Archive error (non-fatal):", error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: GenerateRequest = await request.json();
        const { image, prompt, provider } = body;

        if (!image || !prompt) {
            return NextResponse.json(
                { error: "이미지와 프롬프트가 필요합니다." },
                { status: 400 }
            );
        }

        // ==================== Mock Mode ====================
        if (provider === "mock") {
            await new Promise((resolve) => setTimeout(resolve, 3000));
            return NextResponse.json({
                imageUrl: image,
                provider: "Mock Mode",
            });
        }

        let result: GenerateResult;

        // ==================== FLUX.2 (Replicate) ====================
        if (provider === "replicate-flux") {
            if (!process.env.REPLICATE_API_TOKEN) {
                return NextResponse.json(
                    { error: "REPLICATE_API_TOKEN이 설정되지 않았습니다. .env.local 파일에 API 키를 추가해주세요." },
                    { status: 500 }
                );
            }
            result = await generateWithFlux(image, prompt);
        }
        // ==================== Gemini Imagen ====================
        else if (provider === "gemini-imagen") {
            if (!process.env.GOOGLE_GEMINI_API_KEY) {
                return NextResponse.json(
                    { error: "GOOGLE_GEMINI_API_KEY가 설정되지 않았습니다. .env.local 파일에 API 키를 추가해주세요." },
                    { status: 500 }
                );
            }
            result = await generateWithGemini(image, prompt);
        } else {
            return NextResponse.json(
                { error: `알 수 없는 프로바이더: ${provider}` },
                { status: 400 }
            );
        }

        await archiveResult(image, result.imageUrl, prompt, result.provider);

        return NextResponse.json(result);
    } catch (error: unknown) {
        console.error("Generate API error:", error);
        const message = error instanceof Error ? error.message : "이미지 생성 중 오류가 발생했습니다.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
