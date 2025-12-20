import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { waitlistSignups } from "@/db/schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name, company, role, dealSlug, source } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Insert signup
    await db.insert(waitlistSignups).values({
      email: email.toLowerCase().trim(),
      name: name?.trim() || null,
      company: company?.trim() || null,
      role: role?.trim() || null,
      dealSlug: dealSlug || null,
      source: source || "deal_page",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Waitlist signup error:", error);
    return NextResponse.json(
      { error: "Failed to save signup" },
      { status: 500 }
    );
  }
}
