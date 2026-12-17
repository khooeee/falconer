import { useState } from 'react';
import type { Theme } from '../../../shared/settings';

export function ThemeButton() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'));
  const other = theme === 'light' ? 'dark' : 'light';
  const toggle = () => {
    document.documentElement.dataset.theme = other;
    setTheme(other);
    void window.falconer.updateSettings({ theme: other });
  };
  return <button className="plain" onClick={toggle} title={`Switch to ${other} mode`} aria-label={`Switch to ${other} mode`}>{theme === 'light' ? '☾' : '☀'}</button>;
}
