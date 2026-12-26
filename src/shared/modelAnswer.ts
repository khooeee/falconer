/** What an AI model made of the test picture. */
export interface ModelAnswer {
  /** The colours of the left and right half. */
  shown: string[];
  /** The colours it reported. Null when it did not use the tool. */
  seen: string[] | null;
  /** Why there was no answer, in the server's or Inspect Robots' words. */
  error: string | null;
}
