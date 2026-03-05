"use client";

import React from "react";
import { SiReplicate } from "react-icons/si";
import { SiGoogle } from "react-icons/si";

export type ProviderType = "replicate-flux" | "gemini-imagen";

interface ProviderSelectorProps {
    provider: ProviderType;
    onProviderChange: (provider: ProviderType) => void;
}

const PROVIDERS = [
    {
        id: "replicate-flux" as ProviderType,
        name: "FLUX.2",
        platform: "Replicate",
        description: "자연어 이미지 편집, 해부학 정확도 우수",
        icon: SiReplicate,
        badge: "추천",
        badgeColor: "bg-[var(--color-accent-primary)]/20 text-[var(--color-accent-secondary)]",
    },
    {
        id: "gemini-imagen" as ProviderType,
        name: "Imagen",
        platform: "Google Gemini",
        description: "최고 수준 얼굴 보존, 안전 정책 유의",
        icon: SiGoogle,
        badge: null,
        badgeColor: "",
    },
];

export default function ProviderSelector({
    provider,
    onProviderChange,
}: ProviderSelectorProps) {
    return (
        <div>
            <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">
                AI 프로바이더 선택
            </p>
            <div className="grid grid-cols-2 gap-3">
                {PROVIDERS.map((p) => {
                    const isSelected = provider === p.id;
                    const Icon = p.icon;
                    return (
                        <button
                            key={p.id}
                            onClick={() => onProviderChange(p.id)}
                            className={`relative p-3 rounded-xl text-left transition-all duration-200 ${isSelected
                                    ? "bg-[var(--color-accent-primary)]/10 border border-[var(--color-accent-primary)]/40 shadow-[0_0_15px_var(--color-accent-glow)]"
                                    : "bg-[var(--color-bg-card)] border border-[var(--color-border-glass)] hover:border-[var(--color-text-muted)]"
                                }`}
                        >
                            <div className="flex items-center gap-2 mb-1.5">
                                <Icon
                                    className={`w-4 h-4 ${isSelected ? "text-[var(--color-accent-secondary)]" : "text-[var(--color-text-muted)]"
                                        }`}
                                />
                                <span
                                    className={`text-sm font-semibold ${isSelected ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-secondary)]"
                                        }`}
                                >
                                    {p.name}
                                </span>
                                {p.badge && (
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${p.badgeColor}`}>
                                        {p.badge}
                                    </span>
                                )}
                            </div>
                            <p className="text-[10px] text-[var(--color-text-muted)] leading-tight">
                                {p.platform} • {p.description}
                            </p>
                            {/* Radio indicator */}
                            <div
                                className={`absolute top-3 right-3 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${isSelected
                                        ? "border-[var(--color-accent-primary)]"
                                        : "border-[var(--color-text-muted)]"
                                    }`}
                            >
                                {isSelected && (
                                    <div className="w-2 h-2 rounded-full bg-[var(--color-accent-primary)]" />
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
