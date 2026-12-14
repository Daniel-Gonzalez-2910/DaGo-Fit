import { Moon, Sun } from 'lucide-react';
import { IconButton } from '../ui';
import { useTheme } from '../../hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <IconButton
      icon={isDark ? Sun : Moon}
      label={isDark ? 'Activar modo claro' : 'Activar modo nocturno'}
      onClick={toggleTheme}
    />
  );
}
