"use client";

import React, { useEffect, useState } from "react";

const STATUS_MESSAGES = [
    "얼굴 특징을 분석하고 있습니다...",
    "시술 결과를 시뮬레이션 중입니다...",
    "세부 디테일을 조정하고 있습니다...",
    "최종 이미지를 생성하고 있습니다...",
];

export default function LoadingOverlay() {
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setMessageIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
        }, 2500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="glass-card p-8 flex flex-col items-center gap-6 max-w-sm mx-4">
                {/* Spinner */}
                <div className="relative w-20 h-20">
                    {/* Outer ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-[var(--color-border-glass)]" />
                    {/* Spinning arc */}
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[var(--color-accent-primary)] border-r-[var(--color-accent-pink)] animate-spin-slow" />
                    {/* Inner glow */}
                    <div className="absolute inset-3 rounded-full bg-[var(--color-accent-primary)]/10 animate-pulse-glow" />
                    {/* Center dot */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full animate-gradient" />
                    </div>
                </div>

                {/* Status message */}
                <div className="text-center">
                    <p className="text-sm text-[var(--color-text-primary)] font-medium mb-1 transition-all duration-500">
                        {STATUS_MESSAGES[messageIndex]}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">잠시만 기다려주세요</p>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1 rounded-full bg-[var(--color-bg-card)] overflow-hidden">
                    <div className="h-full rounded-full animate-gradient animate-shimmer" style={{ width: "100%" }} />
                </div>
            </div>
        </div>
    );
}
