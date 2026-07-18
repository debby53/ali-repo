/**
 * SettingsDrawer — slide-out preferences panel.
 * Contains only settings that are genuinely useful and not already
 * accessible through the main UI controls.
 *
 * Removed: radius selector (already in the map toolbar, duplicating it here
 * serves no purpose and adds confusion).
 *
 * Kept: theme, map display preferences, data coverage info, about.
 */
import { useEffect } from 'react'

function Toggle({ checked, onChange, id }) {
  return (
    <label className="toggle" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="toggle-track" />
    </label>
  )
}

export default function SettingsDrawer({
  theme,
  onToggleTheme,
  layers,
  onLayersChange,
  onClose,
}) {
  // Close on Escape
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <>
      <div className="settings-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="settings-drawer" role="dialog" aria-label="Preferences" aria-modal="true">
        <div className="drawer-header">
          <h2>Preferences</h2>
          <button
            className="drawer-close"
            onClick={onClose}
            aria-label="Close preferences"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="drawer-body">

          {/* ── Appearance ── */}
          <div className="drawer-section">
            <div className="drawer-section-label">Appearance</div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Dark mode</div>
                <div className="setting-desc">Switch between light and dark interface themes</div>
              </div>
              <Toggle
                id="theme-toggle-drawer"
                checked={theme === 'dark'}
                onChange={onToggleTheme}
              />
            </div>
          </div>

          {/* ── Map display ── */}
          <div className="drawer-section">
            <div className="drawer-section-label">Map display</div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Show radius ring</div>
                <div className="setting-desc">
                  Draw the analysis buffer around a pinned location
                </div>
              </div>
              <Toggle
                id="show-buffer-drawer"
                checked={layers.showBuffer}
                onChange={v => onLayersChange(s => ({ ...s, showBuffer: v }))}
              />
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Show nearby businesses</div>
                <div className="setting-desc">
                  Display reference observations from the dataset as map markers
                </div>
              </div>
              <Toggle
                id="show-competitors-drawer"
                checked={layers.showCompetitors}
                onChange={v => onLayersChange(s => ({ ...s, showCompetitors: v }))}
              />
            </div>
          </div>

          {/* ── Data coverage ── */}
          <div className="drawer-section">
            <div className="drawer-section-label">Data coverage</div>
            <p className="drawer-desc">
              This system covers three commercial clusters in Kigali:
            </p>
            <div className="coverage-list">
              {[
                { name: 'Kimironko', desc: 'High-density market area, Gasabo District' },
                { name: 'Remera',    desc: 'Roadside commercial strips, Gasabo District' },
                { name: 'Kacyiru',  desc: 'Residential-commercial zone, Kicukiro District' },
              ].map(c => (
                <div key={c.name} className="coverage-card">
                  <div className="coverage-name">{c.name}</div>
                  <div className="coverage-desc">{c.desc}</div>
                </div>
              ))}
            </div>
            <p className="drawer-footnote">
              Assessments outside these areas may be less reliable. The model
              is trained on observations from within these clusters only.
            </p>
          </div>

          {/* ── About ── */}
          <div className="drawer-section">
            <div className="drawer-section-label">About</div>
            <p className="drawer-desc">
              KigaliSite is a spatial decision-support tool for personal care
              service entrepreneurs in Kigali. It uses machine learning trained
              on field-collected data to estimate location suitability based on
              foot traffic, competition density, transport access, and
              residential density.
            </p>
            <p className="drawer-footnote">
              BSE Capstone 2026 · African Leadership University
            </p>
            <p className="drawer-footnote">
              Version 1.0.0 · Personal care services only
            </p>
          </div>

        </div>
      </aside>
    </>
  )
}
