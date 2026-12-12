import { NextResponse } from "next/server";
import { createSessionForUser, verifyPassword } from "@/lib/auth";
import { getUserRowByEmail } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const row = await getUserRowByEmail(email);
    if (!row || !verifyPassword(password, row.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await createSessionForUser(row.id);
    return NextResponse.json({
      user: {
        id: row.id,
        email: row.email,
        name: row.name,
        createdAt: row.createdAt,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Failed to sign in." }, { status: 500 });
  }
}
