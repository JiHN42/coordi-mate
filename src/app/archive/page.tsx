"use client";

import React, { useState, useCallback, useEffect } from "react";
import { HiLockClosed, HiArrowLeft, HiTrash, HiXMark } from "react-icons/hi2";
import type { ArchiveEntry } from "@/lib/supabase";

interface ArchiveResponse {
    data: ArchiveEntry[];
    count: number;
    page: number;
    limit: number;
}

function LoginGate({ onSuccess }: { onSuccess: () => void }) {
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/archive/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "인증에 실패했습니다.");
                return;
            }

            onSuccess();
        } catch {
            setError("네트워크 오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-6">
            <div className="glass-card p-8 w-full max-w-sm space-y-6">
                <div className="text-center space-y-2">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center animate-gradient mx-auto">
                        <HiLockClosed className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-xl font-bold gradient-text">
                        Archive Access
                    </h1>
                    <p className="text-sm text-[var(--color-text-muted)]">
                        관리자 비밀번호를 입력해주세요
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="비밀번호"
                        className="w-full px-4 py-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-glass)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] transition-colors"
                        autoFocus
                    />

                    {error && (
                        <p className="text-sm text-[var(--color-error)] text-center">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={!password || loading}
                        className="w-full py-3 rounded-xl font-medium text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed animate-gradient glow"
                    >
                        {loading ? "확인 중..." : "접속하기"}
                    </button>
                </form>

                <a
                    href="/"
                    className="block text-center text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
                >
                    메인으로 돌아가기
                </a>
            </div>
        </div>
    );
}

function DetailModal({
    entry,
    onClose,
    onDelete,
}: {
    entry: ArchiveEntry;
    onClose: () => void;
    onDelete: (id: string) => Promise<void>;
}) {
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm("이 항목을 삭제하시겠습니까?")) return;
        setDeleting(true);
        try {
            await onDelete(entry.id);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--color-accent-secondary)]">
                            {entry.provider}
                        </p>
                        <p className="text-[var(--color-text-primary)] break-words">
                            &quot;{entry.prompt}&quot;
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                            {new Date(entry.created_at).toLocaleString("ko-KR")}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 ml-4 shrink-0">
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="p-2 rounded-lg text-[var(--color-error)] hover:bg-[var(--color-error)]/10 transition-colors"
                            title="삭제"
                        >
                            <HiTrash className="w-5 h-5" />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/5 transition-colors"
                        >
                            <HiXMark className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <span className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">
                            Before
                        </span>
                        <div className="rounded-xl overflow-hidden border border-[var(--color-border-glass)]">
                            <img
                                src={entry.original_image_url}
                                alt="Before"
                                className="w-full object-contain max-h-[60vh]"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <span className="text-xs font-medium text-[var(--color-accent-secondary)] uppercase tracking-wider">
                            After
                        </span>
                        <div className="rounded-xl overflow-hidden border border-[var(--color-border-glass)]">
                            <img
                                src={entry.generated_image_url}
                                alt="After"
                                className="w-full object-contain max-h-[60vh]"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ArchiveCard({
    entry,
    onClick,
}: {
    entry: ArchiveEntry;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className="glass-card overflow-hidden text-left hover:border-[var(--color-accent-primary)]/30 transition-all duration-300 group w-full"
        >
            <div className="grid grid-cols-2 aspect-square">
                <div className="overflow-hidden border-r border-[var(--color-border-glass)]">
                    <img
                        src={entry.original_image_url}
                        alt="Before"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                </div>
                <div className="overflow-hidden">
                    <img
                        src={entry.generated_image_url}
                        alt="After"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                </div>
            </div>

            <div className="p-3 space-y-1 border-t border-[var(--color-border-glass)]">
                <p className="text-sm text-[var(--color-text-primary)] truncate">
                    {entry.prompt}
                </p>
                <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--color-accent-secondary)]">
                        {entry.provider}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                        {new Date(entry.created_at).toLocaleDateString("ko-KR")}
                    </span>
                </div>
            </div>
        </button>
    );
}

export default function ArchivePage() {
    const [authenticated, setAuthenticated] = useState(false);
    const [entries, setEntries] = useState<ArchiveEntry[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<ArchiveEntry | null>(
        null
    );
    const limit = 12;

    const fetchEntries = useCallback(
        async (p: number) => {
            setLoading(true);
            try {
                const res = await fetch(
                    `/api/archive?page=${p}&limit=${limit}`
                );
                if (res.status === 401) {
                    setAuthenticated(false);
                    return;
                }
                const data: ArchiveResponse = await res.json();
                setEntries(data.data);
                setTotalCount(data.count);
                setPage(p);
            } catch (error) {
                console.error("Failed to fetch archives:", error);
            } finally {
                setLoading(false);
            }
        },
        [limit]
    );

    useEffect(() => {
        if (authenticated) {
            fetchEntries(1);
        }
    }, [authenticated, fetchEntries]);

    const handleDelete = async (id: string) => {
        try {
            const res = await fetch("/api/archive", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });

            if (res.ok) {
                setSelectedEntry(null);
                fetchEntries(page);
            }
        } catch (error) {
            console.error("Failed to delete archive:", error);
        }
    };

    if (!authenticated) {
        return <LoginGate onSuccess={() => setAuthenticated(true)} />;
    }

    const totalPages = Math.ceil(totalCount / limit);

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="w-full border-b border-[var(--color-border-glass)] bg-[var(--color-bg-glass)] backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <a
                            href="/"
                            className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/5 transition-colors"
                        >
                            <HiArrowLeft className="w-5 h-5" />
                        </a>
                        <div>
                            <h1 className="text-lg font-bold gradient-text">
                                Archive
                            </h1>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                총 {totalCount}건의 기록
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
                {loading && entries.length === 0 ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-8 h-8 border-2 border-[var(--color-accent-primary)] border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : entries.length === 0 ? (
                    <div className="text-center py-20 space-y-3">
                        <p className="text-lg text-[var(--color-text-secondary)]">
                            아직 아카이브된 기록이 없습니다
                        </p>
                        <p className="text-sm text-[var(--color-text-muted)]">
                            사용자들이 시술 시뮬레이션을 사용하면 자동으로
                            기록됩니다
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {entries.map((entry) => (
                                <ArchiveCard
                                    key={entry.id}
                                    entry={entry}
                                    onClick={() => setSelectedEntry(entry)}
                                />
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-8">
                                <button
                                    onClick={() => fetchEntries(page - 1)}
                                    disabled={page <= 1 || loading}
                                    className="px-4 py-2 rounded-lg text-sm border border-[var(--color-border-glass)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)]/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    이전
                                </button>
                                <span className="text-sm text-[var(--color-text-muted)] px-4">
                                    {page} / {totalPages}
                                </span>
                                <button
                                    onClick={() => fetchEntries(page + 1)}
                                    disabled={page >= totalPages || loading}
                                    className="px-4 py-2 rounded-lg text-sm border border-[var(--color-border-glass)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)]/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    다음
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>

            {/* Detail Modal */}
            {selectedEntry && (
                <DetailModal
                    entry={selectedEntry}
                    onClose={() => setSelectedEntry(null)}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}
