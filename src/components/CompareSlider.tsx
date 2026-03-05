"use client";

import React, { useCallback, useRef, useState, useEffect } from "react";

interface CompareSliderProps {
    beforeImage: string;
    afterImage: string;
}

export default function CompareSlider({ beforeImage, afterImage }: CompareSliderProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);

    const updatePosition = useCallback((clientX: number) => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
        setSliderPosition(percentage);
    }, []);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
        updatePosition(e.clientX);
    }, [updatePosition]);

    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        setIsDragging(true);
        updatePosition(e.touches[0].clientX);
    }, [updatePosition]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            updatePosition(e.clientX);
        };
        const handleTouchMove = (e: TouchEvent) => {
            if (!isDragging) return;
            updatePosition(e.touches[0].clientX);
        };
        const handleEnd = () => setIsDragging(false);

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleEnd);
        window.addEventListener("touchmove", handleTouchMove);
        window.addEventListener("touchend", handleEnd);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleEnd);
            window.removeEventListener("touchmove", handleTouchMove);
            window.removeEventListener("touchend", handleEnd);
        };
    }, [isDragging, updatePosition]);

    return (
        <div className="space-y-3">
            <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">시술 전후 비교</h3>
            <div
                ref={containerRef}
                className="relative overflow-hidden rounded-xl cursor-col-resize select-none aspect-[4/5] max-h-[500px] gradient-border"
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
            >
                {/* After image (background) */}
                <img
                    src={afterImage}
                    alt="After 이미지"
                    className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Before image (clipped) */}
                <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                    <img
                        src={beforeImage}
                        alt="Before 이미지"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                </div>

                {/* Divider line */}
                <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                    style={{ left: `${sliderPosition}%`, transform: "translateX(-50%)" }}
                >
                    {/* Handle */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center">
                        <div className="flex items-center gap-0.5">
                            <svg width="6" height="12" viewBox="0 0 6 12" fill="none">
                                <path d="M5 1L1 6L5 11" stroke="#333" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <svg width="6" height="12" viewBox="0 0 6 12" fill="none">
                                <path d="M1 1L5 6L1 11" stroke="#333" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Labels */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm">
                    <span className="text-[10px] font-semibold text-white/90 tracking-wider">BEFORE</span>
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm">
                    <span className="text-[10px] font-semibold text-white/90 tracking-wider">AFTER</span>
                </div>
            </div>
        </div>
    );
}
