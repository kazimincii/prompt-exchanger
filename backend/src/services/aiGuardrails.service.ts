export class AIGuardrailsService {
  private readonly MAX_TOOL_CALLS = 10;
  private readonly BLOCKED_PATTERNS = [/password/i, /api[_-]?key/i, /secret/i];
  
  // PII patterns
  private readonly PII_PATTERNS = [
    /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, // Phone numbers
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, // Email
    /\b\d{3}[-]?\d{2}[-]?\d{4}\b/g, // SSN-like
    /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, // Credit card-like
  ];

  validateToolCall(callCount: number): boolean {
    return callCount < this.MAX_TOOL_CALLS;
  }

  filterSensitiveData(text: string): string {
    let filtered = text;
    this.BLOCKED_PATTERNS.forEach(pattern => {
      filtered = filtered.replace(pattern, '[REDACTED]');
    });
    return filtered;
  }

  /**
   * Check for Personally Identifiable Information (PII)
   */
  async checkForPII(text: string): Promise<{ hasPII: boolean; matches: string[] }> {
    const matches: string[] = [];
    
    for (const pattern of this.PII_PATTERNS) {
      const found = text.match(pattern);
      if (found) {
        matches.push(...found);
      }
    }
    
    return {
      hasPII: matches.length > 0,
      matches
    };
  }

  async checkToxicity(text: string): Promise<{ toxic: boolean; score: number }> {
    // Integration with moderation API
    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({ input: text }),
    });

    const data = await response.json() as {
      results: Array<{
        flagged: boolean;
        category_scores: Record<string, number>;
      }>;
    };
    return {
      toxic: data.results[0].flagged,
      score: Math.max(...Object.values(data.results[0].category_scores)),
    };
  }
}
