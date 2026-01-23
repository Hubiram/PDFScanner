import { ChatOllama } from "@langchain/ollama";

export const phi3 = new ChatOllama({
  baseUrl: "http://127.0.0.1:11434", // optional if default
  model: "phi3", // or your exact local model name
  temperature: 0.2,
});
