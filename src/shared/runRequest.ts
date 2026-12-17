import type { PolicyChoice } from './policyChoice';

export interface RunRequest {
  task: string;
  policy: PolicyChoice;
  /** For the AI model: its name, such as `anthropic/claude-opus-5-5`. */
  model: string;
  /** For the AI model: an OpenAI-compatible server to use instead of the provider's own. */
  serverUrl: string;
  layouts: number;
  maxSteps: number;
}
