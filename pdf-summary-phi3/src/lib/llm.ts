import { Ollama } from "langchain-community/llms/ollama";

export const phi3 = new Ollama({
  model: "phi3",
  // optionally:
  // baseUrl: "http://127.0.0.1:11434",
  temperature: 0.2,
});
