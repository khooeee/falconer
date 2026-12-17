export type Theme = 'dark' | 'light';

export interface AppSettings {
  theme: Theme;
  /** The Python environment that `isaac/scripts/install.sh` made. */
  environment: string | null;
  /** Isaac Sim does not start until the user accepts NVIDIA's license. */
  acceptedIsaacLicense: boolean;
}
