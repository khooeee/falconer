/** Why a run should not start yet. */
export interface StartProblem {
  message: string;
  /** The original words behind it, from a server or a command. */
  detail: string | null;
}
