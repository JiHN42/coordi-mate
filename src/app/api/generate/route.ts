import { NextRequest, NextResponse } from "next/server";
import type { GenerateRequest } from "@/lib/providers";
import { generateWithFlux } from "@/lib/replicate";
import { generateWithGemini } from "@/lib/gemini";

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
            // 3초 딜레이 후 원본 이미지에 세피아 필터 적용하여 반환
            await new Promise((resolve) => setTimeout(resolve, 3000));
            return NextResponse.json({
                imageUrl: image, // Mock: 원본 이미지 그대로 반환 (프론트에서 구분 가능)
                provider: "Mock Mode",
            });
        }

        // ==================== FLUX.2 (Replicate) ====================
        if (provider === "replicate-flux") {
            if (!process.env.REPLICATE_API_TOKEN) {
                return NextResponse.json(
                    { error: "REPLICATE_API_TOKEN이 설정되지 않았습니다. .env.local 파일에 API 키를 추가해주세요." },
                    { status: 500 }
                );
            }
            const result = await generateWithFlux(image, prompt);
            return NextResponse.json(result);
        }

        // ==================== Gemini Imagen ====================
        if (provider === "gemini-imagen") {
            if (!process.env.GOOGLE_GEMINI_API_KEY) {
                return NextResponse.json(
                    { error: "GOOGLE_GEMINI_API_KEY가 설정되지 않았습니다. .env.local 파일에 API 키를 추가해주세요." },
                    { status: 500 }
                );
            }
            const result = await generateWithGemini(image, prompt);
            return NextResponse.json(result);
        }

        return NextResponse.json(
            { error: `알 수 없는 프로바이더: ${provider}` },
            { status: 400 }
        );
    } catch (error: unknown) {
        console.error("Generate API error:", error);
        const message = error instanceof Error ? error.message : "이미지 생성 중 오류가 발생했습니다.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
