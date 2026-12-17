/// <reference types="vite/client" />

import type { FalconerApi } from './shared/falconerApi';

declare global {
  interface Window {
    falconer: FalconerApi;
  }

  const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
  const MAIN_WINDOW_VITE_NAME: string;
}

export {};
