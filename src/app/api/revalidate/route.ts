import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.SANITY_REVALIDATION_SECRET;

  if (!expectedSecret) {
    return NextResponse.json(
      { message: "Server misconfigured: revalidation secret not set" },
      { status: 500 },
    );
  }

  let providedSecret: string | null =
    request.nextUrl.searchParams.get("secret");

  if (!providedSecret) {
    try {
      const body = await request.json();
      providedSecret = body.secret ?? null;
    } catch {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 },
      );
    }
  }

  if (providedSecret !== expectedSecret) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  revalidateTag("sanity-posts");

  return NextResponse.json({
    revalidated: true,
    date: new Date().toISOString(),
  });
}
