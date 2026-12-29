import React from 'react';
import { IconClose } from './Icons';

interface ShortcutsModalProps {
  onClose: () => void;
}

const SHORTCUTS: Array<{ keys: string; description: string }> = [
  { keys: '← / →', description: 'Previous / Next slide' },
  { keys: 'Space', description: 'Next slide' },
  { keys: 'Shift + Space', description: 'Previous slide' },
  { keys: 'N', description: 'Toggle lesson notes visibility' },
  { keys: 'F', description: 'Toggle Favorite on current slide' },
  { keys: 'P', description: 'Toggle Presentation mode' },
  { keys: 'S', description: 'Toggle Shuffle mode (non-destructive)' },
  { keys: 'Esc', description: 'Exit Presentation mode or close modal' },
  { keys: '?', description: 'Open this shortcut legend' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-overlay"
      style={{ backgroundColor: 'var(--overlay)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
    >
      <div
        className="animate-modal w-full max-w-md rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border-strong)',
          color: 'var(--ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <h2 id="shortcuts-title" className="font-editorial text-xl font-normal">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="rounded-md p-2 cursor-pointer transition-colors min-w-[34px] min-h-[34px] inline-flex items-center justify-center"
            style={{ color: 'var(--ink-muted)' }}
          >
            <IconClose size={17} />
          </button>
        </div>

        <div className="px-5 py-4 divide-y" style={{ borderColor: 'var(--border)' }}>
          {SHORTCUTS.map((item) => (
            <div
              key={item.keys}
              className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-[13px]"
              style={{ borderColor: 'var(--border)' }}
            >
              <span style={{ color: 'var(--ink-secondary)' }}>{item.description}</span>
              <kbd
                className="font-code rounded border px-2 py-0.5 text-[11px] whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink)',
                }}
              >
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
