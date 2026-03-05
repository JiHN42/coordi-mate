export type ProviderType = "replicate-flux" | "gemini-imagen" | "mock";

export interface GenerateResult {
    imageUrl: string;
    provider: string;
}

export interface GenerateRequest {
    image: string;       // base64 data URL
    prompt: string;
    provider: ProviderType;
}
