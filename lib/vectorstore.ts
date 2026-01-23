import { ChromaClient, Collection } from 'chromadb';
import { Embeddings } from '@langchain/core/embeddings';
import { Document } from '@langchain/core/documents';

export class ChromaVectorStore {
  private collection: Collection;
  private embeddings: Embeddings;

  constructor(collection: Collection, embeddings: Embeddings) {
    this.collection = collection;
    this.embeddings = embeddings;
  }

  async addDocuments(documents: Document[]) {
    try {
      const texts = documents.map(doc => doc.pageContent);
      const metadatas = documents.map(doc => doc.metadata);
      const embeddings = await this.embeddings.embedDocuments(texts);

      await this.collection.add({
        ids: documents.map((_, i) => `doc_${Date.now()}_${i}`),
        embeddings,
        documents: texts,
        metadatas
      });
    } catch (error) {
      console.error('Error adding documents to ChromaDB:', error);
      throw error;
    }
  }

  async similaritySearch(query: string, k: number = 4) {
    try {
      const queryEmbedding = await this.embeddings.embedQuery(query);

      const results = await this.collection.query({
        queryEmbeddings: [queryEmbedding],
        nResults: k
      });

      const documents: Document[] = [];
      if (results.documents && results.documents[0]) {
        results.documents[0].forEach((doc, i) => {
          if (doc) {
            documents.push(new Document({
              pageContent: doc,
              metadata: results.metadatas?.[0]?.[i] || {}
            }));
          }
        });
      }

      return documents;
    } catch (error) {
      console.error('Error performing similarity search:', error);
      throw error;
    }
  }

  async deleteDocuments(ids: string[]) {
    try {
      await this.collection.delete({ ids });
    } catch (error) {
      console.error('Error deleting documents:', error);
      throw error;
    }
  }

  async getAllDocuments() {
    try {
      const results = await this.collection.get();
      return results.documents || [];
    } catch (error) {
      console.error('Error getting all documents:', error);
      throw error;
    }
  }

  asRetriever(config: { k?: number } = {}) {
    return {
      retrieve: async (query: string) => {
        return this.similaritySearch(query, config.k || 4);
      }
    };
  }
}
