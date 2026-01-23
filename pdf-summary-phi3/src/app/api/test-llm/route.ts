import { NextResponse } from "next/server";
import { phi3 } from "@/lib/llm";

export async function GET() {
  const res = await phi3.invoke("Give a one-line summary of Next.js.");
  return NextResponse.json({ res });
}
