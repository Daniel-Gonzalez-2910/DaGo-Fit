import { Dumbbell } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header__inner container">
        <span className="app-header__logo" aria-hidden="true">
          <Dumbbell size={20} />
        </span>
        <span className="app-header__name">
          DaGo<strong>Fit</strong>
        </span>
        <div className="app-header__actions">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
