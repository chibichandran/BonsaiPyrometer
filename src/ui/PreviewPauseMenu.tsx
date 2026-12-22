import { MenuButton } from './components/MenuButton';

interface PreviewPauseMenuProps {
  onResume: () => void;
  onOpenSettings: () => void;
  onReturnToLevels: () => void;
  onReturnToMainMenu: () => void;
}

export function PreviewPauseMenu({
  onResume,
  onOpenSettings,
  onReturnToLevels,
  onReturnToMainMenu,
}: PreviewPauseMenuProps) {
  return (
    <div
      className="panel-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Preview Paused"
    >
      <div className="panel-container panel-container--pause">
        <header className="panel-header">
          <div>
            <p className="panel-eyebrow">ENVIRONMENT PREVIEW</p>
            <h2 className="panel-title">PAUSED</h2>
          </div>
        </header>

        <nav className="pause-menu-nav" aria-label="Pause Menu">
          <MenuButton label="Resume Preview" icon="▶" onClick={onResume} />
          <MenuButton label="Settings" icon="⚙" onClick={onOpenSettings} />
          <MenuButton
            label="Return to Level Selection"
            icon="◈"
            onClick={onReturnToLevels}
          />
          <MenuButton
            label="Return to Main Menu"
            icon="✦"
            onClick={onReturnToMainMenu}
          />
        </nav>
      </div>
    </div>
  );
}
