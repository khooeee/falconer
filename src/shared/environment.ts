export interface Environment {
  path: string;
  /** Why runs cannot start from here. Null when it is ready. */
  problem: string | null;
}
