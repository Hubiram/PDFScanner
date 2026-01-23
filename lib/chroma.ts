import { ChromaClient } from 'chromadb';

export const createChromaClient = () => {
  return new ChromaClient({
    path: "http://localhost:8000" // ChromaDB server URL
  });
};

export const getOrCreateCollection = async (client: ChromaClient, name: string) => {
  try {
    return await client.getCollection({ name });
  } catch {
    return await client.createCollection({ name });
  }
};
