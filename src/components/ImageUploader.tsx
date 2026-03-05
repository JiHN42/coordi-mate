"use client";

import React, { useCallback, useState, useRef } from "react";
import { HiOutlineCloudArrowUp, HiOutlinePhoto, HiXMark } from "react-icons/hi2";

interface ImageUploaderProps {
    image: string | null;
    onImageChange: (image: string | null) => void;
}

export default function ImageUploader({ image, onImageChange }: ImageUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const processFile = useCallback(
        (file: File) => {
            if (!file.type.startsWith("image/")) {
                alert("이미지 파일만 업로드할 수 있습니다.");
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                alert("파일 크기는 10MB를 초과할 수 없습니다.");
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                onImageChange(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        },
        [onImageChange]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) processFile(file);
        },
        [processFile]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleClick = () => fileInputRef.current?.click();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        onImageChange(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    if (image) {
        return (
            <div className="relative group">
                <div className="glass-card overflow-hidden gradient-border">
                    <div className="relative aspect-[4/5] max-h-[420px]">
                        <img
                            src={image}
                            alt="업로드된 Before 이미지"
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <button
                            onClick={handleRemove}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-white hover:bg-[var(--color-error)] transition-all duration-200 opacity-0 group-hover:opacity-100"
                            aria-label="이미지 제거"
                        >
                            <HiXMark className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm">
                            <span className="text-xs font-medium text-white/80">BEFORE</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            id="image-upload-area"
            onClick={handleClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`glass-card cursor-pointer transition-all duration-300 ${isDragging
                    ? "border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)]/5 scale-[1.02] glow"
                    : "hover:border-[var(--color-text-muted)] hover:bg-[var(--color-bg-card)]/50"
                }`}
        >
            <div className="flex flex-col items-center justify-center py-16 px-8">
                <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${isDragging
                            ? "bg-[var(--color-accent-primary)]/20 animate-float"
                            : "bg-[var(--color-bg-card)]"
                        }`}
                >
                    {isDragging ? (
                        <HiOutlineCloudArrowUp className="w-8 h-8 text-[var(--color-accent-primary)]" />
                    ) : (
                        <HiOutlinePhoto className="w-8 h-8 text-[var(--color-text-muted)]" />
                    )}
                </div>
                <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">
                    {isDragging ? "여기에 놓으세요!" : "얼굴 사진을 업로드하세요"}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] text-center">
                    드래그 & 드롭 또는 클릭하여 업로드
                    <br />
                    <span className="text-[10px]">JPG, PNG, WebP • 최대 10MB</span>
                </p>
            </div>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
            />
        </div>
    );
}
