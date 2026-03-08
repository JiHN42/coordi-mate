import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getArchiveEntries, deleteArchiveEntry } from "@/lib/supabase";

function isAdmin(request: NextRequest): boolean {
    const token = request.cookies.get("archive_token")?.value;
    const password = process.env.ARCHIVE_PASSWORD;
    if (!password || !token) return false;

    const expectedToken = crypto
        .createHash("sha256")
        .update(password + "coordimate-archive-salt")
        .digest("hex");

    return token === expectedToken;
}

export async function GET(request: NextRequest) {
    if (!isAdmin(request)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");

        const { data, count } = await getArchiveEntries(page, limit);
        return NextResponse.json({ data, count, page, limit });
    } catch (error) {
        console.error("Archive GET error:", error);
        return NextResponse.json(
            { error: "아카이브 조회 중 오류가 발생했습니다." },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    if (!isAdmin(request)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = await request.json();
        if (!id) {
            return NextResponse.json(
                { error: "삭제할 항목의 ID가 필요합니다." },
                { status: 400 }
            );
        }

        await deleteArchiveEntry(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Archive DELETE error:", error);
        return NextResponse.json(
            { error: "아카이브 삭제 중 오류가 발생했습니다." },
            { status: 500 }
        );
    }
}
