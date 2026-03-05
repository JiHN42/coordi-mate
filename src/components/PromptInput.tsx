"use client";

import React from "react";
import { HiSparkles } from "react-icons/hi2";

interface PromptInputProps {
    prompt: string;
    onPromptChange: (prompt: string) => void;
    onGenerate: () => void;
    isLoading: boolean;
    canGenerate: boolean;
}

const QUICK_PROMPTS = [
    { label: "수염 제모", prompt: "턱과 윗입술 부위의 수염만 제거. 피부 톤과 질감은 그대로 유지" },
    { label: "턱선 리프팅", prompt: "턱선 부위만 소량 리프팅. 볼, 이마, 눈가 등 다른 부위는 변경하지 않음" },
    { label: "피부 톤 균일화", prompt: "볼과 이마의 붉은기와 색소 불균형만 보정. 전체적인 밝기나 피부 톤 변경 금지" },
    { label: "이마 주름 완화", prompt: "이마 주름만 자연스럽게 완화. 눈가, 볼, 입가 등 다른 부위는 절대 수정하지 않음" },
    { label: "코 모공 축소", prompt: "코 주변 모공만 축소. 볼이나 이마 등 다른 부위의 모공과 피부결은 유지" },
];

export default function PromptInput({
    prompt,
    onPromptChange,
    onGenerate,
    isLoading,
    canGenerate,
}: PromptInputProps) {
    return (
        <div className="space-y-4">
            {/* Text Input */}
            <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                    원하는 시술을 설명해주세요
                </label>
                <textarea
                    id="prompt-input"
                    value={prompt}
                    onChange={(e) => onPromptChange(e.target.value)}
                    placeholder="예: 수염을 깔끔하게 제모하고 피부를 매끄럽게 만들어줘"
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border-glass)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:shadow-[0_0_0_3px_var(--color-accent-glow)] transition-all duration-200 resize-none text-sm"
                />
            </div>

            {/* Quick Prompts */}
            <div>
                <p className="text-xs text-[var(--color-text-muted)] mb-2">빠른 선택</p>
                <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((qp) => (
                        <button
                            key={qp.label}
                            onClick={() => onPromptChange(qp.prompt)}
                            className={`px-3 py-1.5 rounded-lg text-xs transition-all duration-200 ${prompt === qp.prompt
                                ? "bg-[var(--color-accent-primary)]/20 text-[var(--color-accent-secondary)] border border-[var(--color-accent-primary)]/30"
                                : "bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] border border-[var(--color-border-glass)] hover:border-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                                }`}
                        >
                            {qp.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Generate Button */}
            <button
                id="generate-button"
                onClick={onGenerate}
                disabled={!canGenerate || isLoading}
                className={`w-full py-3.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${canGenerate && !isLoading
                    ? "animate-gradient text-white shadow-lg hover:shadow-[0_0_30px_var(--color-accent-glow)] hover:scale-[1.02] active:scale-[0.98]"
                    : "bg-[var(--color-bg-card)] text-[var(--color-text-muted)] cursor-not-allowed"
                    }`}
            >
                <HiSparkles className="w-4 h-4" />
                {isLoading ? "생성 중..." : "결과 생성하기"}
            </button>
        </div>
    );
}
