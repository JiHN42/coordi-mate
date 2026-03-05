"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import ImageUploader from "@/components/ImageUploader";
import PromptInput from "@/components/PromptInput";
import ProviderSelector from "@/components/ProviderSelector";
import LoadingOverlay from "@/components/LoadingOverlay";
import CompareSlider from "@/components/CompareSlider";
import type { ProviderType as SelectableProvider } from "@/components/ProviderSelector";

export default function Home() {
  const [isMockMode, setIsMockMode] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<SelectableProvider>("replicate-flux");
  const [isLoading, setIsLoading] = useState(false);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [usedProvider, setUsedProvider] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canGenerate = !!image && prompt.trim().length > 0 && !isLoading;

  const handleGenerate = async () => {
    if (!canGenerate) return;

    setIsLoading(true);
    setError(null);
    setAfterImage(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image,
          prompt,
          provider: isMockMode ? "mock" : provider,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "이미지 생성에 실패했습니다.");
      }

      setAfterImage(data.imageUrl);
      setUsedProvider(data.provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAfterImage(null);
    setUsedProvider(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header isMockMode={isMockMode} onMockModeToggle={setIsMockMode} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        {/* Result View */}
        {afterImage && image ? (
          <div className="space-y-6">
            {/* Result Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold gradient-text">시술 시뮬레이션 결과</h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">
                  by {usedProvider} • &quot;{prompt}&quot;
                </p>
              </div>
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border-glass)] text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-text-muted)] transition-all duration-200"
              >
                새로운 시뮬레이션
              </button>
            </div>

            {/* Compare Slider */}
            <div className="max-w-lg mx-auto">
              <CompareSlider beforeImage={image} afterImage={afterImage} />
            </div>

            {/* Side by Side */}
            <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div className="glass-card overflow-hidden">
                <div className="aspect-[4/5] max-h-[300px]">
                  <img src={image} alt="Before" className="w-full h-full object-cover" />
                </div>
                <div className="px-3 py-2 text-center border-t border-[var(--color-border-glass)]">
                  <span className="text-xs font-medium text-[var(--color-text-muted)]">BEFORE</span>
                </div>
              </div>
              <div className="glass-card overflow-hidden">
                <div className="aspect-[4/5] max-h-[300px]">
                  <img src={afterImage} alt="After" className="w-full h-full object-cover" />
                </div>
                <div className="px-3 py-2 text-center border-t border-[var(--color-border-glass)]">
                  <span className="text-xs font-medium text-[var(--color-accent-secondary)]">AFTER</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Input View */
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* Left: Image Upload */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold gradient-text mb-1">Before 사진 업로드</h2>
                <p className="text-sm text-[var(--color-text-muted)]">
                  시술 전 얼굴 사진을 업로드해주세요
                </p>
              </div>
              <ImageUploader image={image} onImageChange={setImage} />
            </div>

            {/* Right: Prompt & Settings */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold gradient-text mb-1">시술 설정</h2>
                <p className="text-sm text-[var(--color-text-muted)]">
                  원하는 시술 내용을 입력하세요
                </p>
              </div>

              <div className="glass-card p-6 space-y-6">
                <PromptInput
                  prompt={prompt}
                  onPromptChange={setPrompt}
                  onGenerate={handleGenerate}
                  isLoading={isLoading}
                  canGenerate={canGenerate}
                />

                {/* Provider Selector (only when mock mode is off) */}
                {!isMockMode && (
                  <div className="pt-4 border-t border-[var(--color-border-glass)]">
                    <ProviderSelector
                      provider={provider}
                      onProviderChange={setProvider}
                    />
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="glass-card p-4 border border-[var(--color-error)]/30 bg-[var(--color-error)]/5">
                  <p className="text-sm text-[var(--color-error)]">{error}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border-glass)] py-4">
        <p className="text-center text-xs text-[var(--color-text-muted)]">
          CoordiMate AI — 시술 시뮬레이션 결과는 참고용이며, 실제 시술 결과와 다를 수 있습니다.
        </p>
      </footer>

      {/* Loading Overlay */}
      {isLoading && <LoadingOverlay />}
    </div>
  );
}
