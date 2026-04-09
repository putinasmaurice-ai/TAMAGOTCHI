/**
 * Status-Bars Komponente — Zeigt Bedürfnis-Balken an.
 * WARUM eigene Datei? Reine UI-Darstellung der Bedürfnisse als Fortschrittsbalken.
 */

import { NEEDS } from '../config/constants.js';
import { $ } from '../utils/dom-utils.js';

/** Mapping von Bedürfnis-Key auf Label und Icon */
const NEED_LABELS = {
  hunger:    { icon: '🍕', label: 'Hunger' },
  thirst:    { icon: '💧', label: 'Durst' },
  energy:    { icon: '⚡', label: 'Energie' },
  happiness: { icon: '😊', label: 'Freude' },
  hygiene:   { icon: '🧼', label: 'Hygiene' },
  bladder:   { icon: '🚽', label: 'Blase' },
};

/** Bestimmt die Farbe eines Balkens basierend auf dem Wert */
function getBarColor(value) {
  if (value <= NEEDS.CRITICAL_THRESHOLD) return 'var(--color-critical)';
  if (value <= NEEDS.WARNING_THRESHOLD) return 'var(--color-warning)';
  return 'var(--color-good)';
}

/**
 * Rendert alle Bedürfnis-Balken.
 * @param {Object} needs - Aktueller Bedürfnis-Zustand
 */
export function renderStatusBars(needs) {
  const container = $('#status-bars');
  if (!container) return;

  const bars = Object.entries(needs).map(([key, value]) => {
    const info = NEED_LABELS[key] || { icon: '❓', label: key };
    const color = getBarColor(value);
    const isLow = value <= NEEDS.WARNING_THRESHOLD;

    return `
      <div class="status-bar ${isLow ? 'status-bar--low' : ''}">
        <span class="status-bar__icon">${info.icon}</span>
        <span class="status-bar__label">${info.label}</span>
        <div class="status-bar__track">
          <div class="status-bar__fill"
               style="width: ${value}%; background: ${color};">
          </div>
        </div>
        <span class="status-bar__value">${value}</span>
      </div>
    `;
  }).join('');

  container.innerHTML = bars;
}
