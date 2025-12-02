import { Redis } from 'ioredis';

interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

export class SessionStoreService {
  private redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  private readonly MAX_MESSAGES = 10;
  private readonly TTL = 3600; // 1 hour

  async addMessage(sessionId: string, _userId: string, message: ConversationMessage) {
    const key = `session:${sessionId}`;
    const messages = await this.getMessages(sessionId);

    messages.push({
      ...message,
      timestamp: message.timestamp || new Date()
    });
    if (messages.length > this.MAX_MESSAGES) {
      messages.shift();
    }

    await this.redis.setex(key, this.TTL, JSON.stringify(messages));
  }

  async getMessages(sessionId: string): Promise<ConversationMessage[]> {
    const key = `session:${sessionId}`;
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : [];
  }

  async getContext(sessionId: string): Promise<string> {
    const messages = await this.getMessages(sessionId);
    return messages.map(m => `${m.role}: ${m.content}`).join('\n');
  }

  /**
   * Get conversation history for AI context
   */
  async getConversationHistory(sessionId: string, _userId: string): Promise<ConversationMessage[]> {
    return this.getMessages(sessionId);
  }

  /**
   * Clear conversation for a session
   */
  async clearConversation(sessionId: string): Promise<void> {
    const key = `session:${sessionId}`;
    await this.redis.del(key);
  }
}
