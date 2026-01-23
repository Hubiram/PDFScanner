"use server";
import { ChatOllama } from "@langchain/ollama";
import { OllamaEmbeddings } from "@langchain/ollama";
import { ChromaVectorStore } from "../lib/vectorstore";
import { createChromaClient, getOrCreateCollection } from "../lib/chroma";
import fs from 'fs';
import pdfParse from 'pdf-parse';
import path from 'path';

//set dummy key as we are not using openai
process.env["OPENAI_API_KEY"] = "keyValue";

const embeddings = new OllamaEmbeddings({
  model: "nomic-embed-text:v1.5",
  baseUrl: "http://localhost:11434",
});

const llm = new ChatOllama({
  model: "llama3.2",
  temperature: 0,
  baseUrl: "http://localhost:11434",
});

let vectorStore: ChromaVectorStore | null = null;

export async function createIndex() {
  try {
    console.log("Loading documents from ./data directory...");

    // Simple PDF loading using pdf-parse
    const dataDir = path.join(process.cwd(), 'data');
    const files = fs.readdirSync(dataDir).filter((file: string) => file.endsWith('.pdf'));

    const documents: any[] = [];

    for (const file of files) {
      const filePath = path.join(dataDir, file);
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);

      // Split text into chunks
      const chunks = splitTextIntoChunks(data.text, 1000, 200);

      chunks.forEach((chunk, i) => {
        documents.push({
          pageContent: chunk,
          metadata: { source: file, chunk: i }
        });
      });
    }

    console.log(`Loaded ${documents.length} document chunks`);

    // Initialize ChromaDB
    const client = createChromaClient();
    const collection = await getOrCreateCollection(client, "pdf_documents");

    // Create vector store
    vectorStore = new ChromaVectorStore(collection, embeddings);

    // Add documents to vector store
    await vectorStore.addDocuments(documents);

    console.log("Index created successfully.");
  } catch (error) {
    console.error("Error creating index:", error);
    throw error;
  }
}

function splitTextIntoChunks(text: string, chunkSize: number, overlap: number): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    let end = start + chunkSize;
    if (end > text.length) end = text.length;

    // Find a good breaking point (sentence end)
    if (end < text.length) {
      const lastPeriod = text.lastIndexOf('.', end);
      const lastNewline = text.lastIndexOf('\n', end);
      const breakPoint = Math.max(lastPeriod, lastNewline);
      if (breakPoint > start + chunkSize * 0.5) {
        end = breakPoint + 1;
      }
    }

    chunks.push(text.slice(start, end).trim());
    start = end - overlap;
  }

  return chunks;
}

export async function createChatEngineFromDocs() {
  // Stub implementation - chat functionality removed due to import issues
  console.log("Chat engine creation skipped - functionality not available");
}

export async function chat(query: string) {
  // Stub implementation - chat functionality removed due to import issues
  console.log(`Chat query skipped: ${query}`);
  return { response: "Chat functionality is currently unavailable due to import issues.", metadata: [] };
}

export async function resetChatEngine() {
  // Stub implementation - chat functionality removed due to import issues
  console.log("Chat engine reset skipped - functionality not available");
}

