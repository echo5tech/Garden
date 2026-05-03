import { NextResponse, type NextRequest } from "next/server";
import { lookupZipZone } from "@/lib/zones";

export async function GET(request: NextRequest) {
  const zip = request.nextUrl.searchParams.get("zip");
  if (!zip) return NextResponse.json({ error: "zip required" }, { status: 400 });

  const info = await lookupZipZone(zip);
  if (!info) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json(info);
}
