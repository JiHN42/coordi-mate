import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: NextRequest) {
    const { password } = await request.json();
    const correctPassword = process.env.ARCHIVE_PASSWORD;

    if (!correctPassword) {
        return NextResponse.json(
            { error: "ARCHIVE_PASSWORD 환경변수가 설정되지 않았습니다." },
            { status: 500 }
        );
    }

    if (password !== correctPassword) {
        return NextResponse.json(
            { error: "비밀번호가 올바르지 않습니다." },
            { status: 401 }
        );
    }

    const token = crypto
        .createHash("sha256")
        .update(correctPassword + "coordimate-archive-salt")
        .digest("hex");

    const response = NextResponse.json({ success: true });
    response.cookies.set("archive_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 24,
        path: "/",
    });

    return response;
}
