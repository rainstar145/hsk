import { NextResponse } from "next/server";

// Phase 0: Store emails in-memory (will be replaced by Postgres in Phase 1)
// During validation, we just need to collect emails — DB comes later
const waitlist: { email: string; targetLevel: number; name?: string; createdAt: string }[] = [];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, targetLevel, name } = body;

    // Basic validation
    if (!email || !targetLevel) {
      return NextResponse.json({ error: "Email and target level are required" }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    if (targetLevel < 1 || targetLevel > 7) {
      return NextResponse.json({ error: "Target level must be between 1 and 7" }, { status: 400 });
    }

    // Check for duplicate
    if (waitlist.some((entry) => entry.email === email)) {
      return NextResponse.json({ message: "Already registered" }, { status: 200 });
    }

    waitlist.push({
      email,
      targetLevel,
      name,
      createdAt: new Date().toISOString(),
    });

    console.log(`[Waitlist] New signup: ${email} (HSK ${targetLevel}) — Total: ${waitlist.length}`);

    return NextResponse.json({ message: "Success", total: waitlist.length }, { status: 201 });
  } catch (error) {
    console.error("[Waitlist] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// GET endpoint to check total signups (for dashboard use)
export async function GET() {
  return NextResponse.json({ total: waitlist.length });
}
