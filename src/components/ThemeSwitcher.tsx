import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import type { ThemeId } from '../utils/storage';

interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  bg: string;
  accent: string;
}

const THEMES: ThemeOption[] = [
  {
    id: 'ivory',
    name: 'Ivory Paper',
    subtitle: 'Warm exam sheet',
    bg: '#f7f4ee',
    accent: '#0f5c52',
  },
  {
    id: 'chalkboard',
    name: 'Chalkboard',
    subtitle: 'Dark slate & sage',
    bg: '#13191b',
    accent: '#43b5a7',
  },
  {
    id: 'midnight',
    name: 'Oxford Navy',
    subtitle: 'Deep blue & brass',
    bg: '#0e1623',
    accent: '#5ea6ff',
  },
  {
    id: 'daylight',
    name: 'Daylight',
    subtitle: 'Crisp studio light',
    bg: '#f4f6f9',
    accent: '#1d4ed8',
  },
];

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChange: (theme: ThemeId) => void;
}

export function ThemeSwitcher({ theme, onChange }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <div className="theme-picker" ref={containerRef}>
      <button
        type="button"
        id="btn-theme-switcher"
        className="btn-ghost theme-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Change theme (current: ${current.name})`}
        title="Change theme"
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className="theme-swatch-mini"
          style={{
            background: `linear-gradient(135deg, ${current.bg} 50%, ${current.accent} 50%)`,
          }}
          aria-hidden="true"
        />
        <Palette size={15} />
        <span className="theme-trigger-label">{current.name}</span>
      </button>

      {open && (
        <div className="theme-menu" role="menu" aria-label="Select colour theme">
          <div className="theme-menu-heading">Colour Theme</div>
          {THEMES.map((item) => {
            const selected = item.id === theme;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`theme-option ${selected ? 'active' : ''}`}
                onClick={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
              >
                <span
                  className="theme-swatch"
                  style={{
                    background: `linear-gradient(135deg, ${item.bg} 50%, ${item.accent} 50%)`,
                  }}
                  aria-hidden="true"
                />
                <span className="theme-option-text">
                  <strong>{item.name}</strong>
                  <small>{item.subtitle}</small>
                </span>
                {selected && <Check size={15} className="accent-icon" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
