import { Pinecone } from '@pinecone-database/pinecone';
import { OpenAI } from 'openai';

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export class RAGService {
  private index = pinecone.index(process.env.PINECONE_INDEX || 'prompts');

  async indexPrompt(id: string, prompt: string, metadata: any) {
    const embedding = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: prompt,
    });

    await this.index.upsert([{
      id,
      values: embedding.data[0].embedding,
      metadata: { ...metadata, prompt },
    }]);
  }

  async semanticSearch(query: string, topK: number = 5) {
    const embedding = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: query,
    });

    const results = await this.index.query({
      vector: embedding.data[0].embedding,
      topK,
      includeMetadata: true,
    });

    return results.matches;
  }
}
