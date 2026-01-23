/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { phi3 } from "@/lib/llm";
import pdf from "pdf-parse";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  const summaries = await prisma.summary.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(summaries);
}

export const runtime = "nodejs"; // ensure Node.js runtime for Buffer

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No PDF file provided" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. Extract text from PDF
    const data = await pdf(buffer); // pdf-parse usage. [web:7][web:10]
    const rawText = data.text;

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: "Could not extract text from PDF" },
        { status: 400 }
      );
    }

    // Optionally truncate extremely long PDFs (or chunk later)
    const MAX_CHARS = 15000;
    const textForSummary =
      rawText.length > MAX_CHARS ? rawText.slice(0, MAX_CHARS) : rawText;

    // 2. Build summarization prompt
    const prompt = `
You are an expert summarizer.
Summarize the following PDF content in 4–8 bullet points and one short paragraph.
Focus on key ideas, important definitions, and conclusions.
Use clear, concise language.

PDF CONTENT:
"""${textForSummary}"""
    `.trim();

    // 3. Invoke Phi-3 via LangChain
    const summary = await phi3.invoke(prompt); // LangChain Ollama integration. [web:6]

    // 4. Persist summary only (no PDF text)
    const created = await prisma.summary.create({
      data: {
        filename: file.name,
        title: data.info?.Title || null,
        summary,
      },
    });

    return NextResponse.json({ summary: created.summary, id: created.id });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to summarize PDF" },
      { status: 500 }
    );
  }
}
