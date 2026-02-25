/**
 * AI-Warden n8n Plugin Types
 */

export interface AIWardenConfig {
  apiKey?: string;
  endpoint?: string;
  
  /** Security layers to enable */
  layers: {
    webhooks: boolean;      // Layer 0: Webhook validation
    nodeInput: boolean;     // Layer 1: Node input validation
    codeExecution: boolean; // Layer 2: Code node sanitization
    aiNodes: boolean;       // Layer 3: AI node prompt injection
    output: boolean;        // Layer 4: Output filtering
    pii: boolean;          // Layer 5: PII detection
  };
  
  /** Policy thresholds */
  policy?: {
    blockThreshold: number;
    warnThreshold: number;
    failOpen?: boolean;
  };
  
  /** PII handling mode */
  piiMode?: 'ignore' | 'mask' | 'remove';
}

export interface ValidationResult {
  blocked: boolean;
  score: number;
  reason?: string;
  threatType?: string;
  confidence?: number;
}

export interface PIIResult {
  hasPII: boolean;
  count: number;
  modified: string;
  types: Record<string, number>;
}
