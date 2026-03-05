"use client";

import React from "react";
import { HiSparkles } from "react-icons/hi2";

interface HeaderProps {
    isMockMode: boolean;
    onMockModeToggle: (value: boolean) => void;
}

export default function Header({ isMockMode, onMockModeToggle }: HeaderProps) {
    return (
        <header className="w-full border-b border-[var(--color-border-glass)] bg-[var(--color-bg-glass)] backdrop-blur-xl">
            <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center animate-gradient">
                        <HiSparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight">
                            <span className="gradient-text">CoordiMate</span>{" "}
                            <span className="text-[var(--color-text-secondary)] font-normal text-sm">AI</span>
                        </h1>
                        <p className="text-xs text-[var(--color-text-muted)]">시술 시뮬레이터</p>
                    </div>
                </div>

                {/* Mock Mode Toggle */}
                <div className="flex items-center gap-3">
                    <span className="text-xs text-[var(--color-text-muted)]">Mock Mode</span>
                    <button
                        id="mock-mode-toggle"
                        onClick={() => onMockModeToggle(!isMockMode)}
                        className={`relative w-12 h-6 rounded-full transition-all duration-300 ${isMockMode
                                ? "bg-[var(--color-accent-primary)] shadow-[0_0_12px_var(--color-accent-glow)]"
                                : "bg-[var(--color-bg-card)]"
                            }`}
                        aria-label="Mock Mode 토글"
                    >
                        <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-300 ${isMockMode ? "translate-x-6" : "translate-x-0"
                                }`}
                        />
                    </button>
                    <span
                        className={`text-xs font-medium ${isMockMode ? "text-[var(--color-accent-secondary)]" : "text-[var(--color-text-muted)]"
                            }`}
                    >
                        {isMockMode ? "ON" : "OFF"}
                    </span>
                </div>
            </div>
        </header>
    );
}
