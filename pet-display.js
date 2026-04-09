/**
 * Action-Buttons Komponente — Interaktive Pflege-Aktionen.
 * WARUM eigene Datei? Button-Rendering und Event-Wiring sind UI-Concern,
 * die eigentliche Logik liegt im Needs-Service.
 */

import { $ } from '../utils/dom-utils.js';

/** Button-Definitionen: ID, Label, Emoji, Cooldown in Sekunden */
const ACTIONS = [
  { id: 'feed',   emoji: '🍕', label: 'Füttern',  cooldown: 3 },
  { id: 'drink',  emoji: '💧', label: 'Trinken',   cooldown: 3 },
  { id: 'toilet', emoji: '🚽', label: 'Toilette',  cooldown: 5 },
  { id: 'sleep',  emoji: '😴', label: 'Schlafen',  cooldown: 10 },
  { id: 'play',   emoji: '🎮', label: 'Spielen',   cooldown: 5 },
  { id: 'wash',   emoji: '🛁', label: 'Waschen',   cooldown: 5 },
];

// Cooldown-Tracking (Zeitstempel pro Aktion)
const cooldowns = {};

/**
 * Rendert die Aktions-Buttons und verdrahtet Click-Events.
 * @param {Function} onAction - Callback wenn eine Aktion ausgelöst wird
 */
export function renderActionButtons(onAction) {
  const container = $('#action-buttons');
  if (!container) return;

  container.innerHTML = ACTIONS.map((action) => `
    <button class="action-btn" data-action="${action.id}" title="${action.label}">
      <span class="action-btn__emoji">${action.emoji}</span>
      <span class="action-btn__label">${action.label}</span>
    </button>
  `).join('');

  // Event-Delegation auf Container-Ebene (performanter als je Button)
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.action-btn');
    if (!btn) return;

    const actionId = btn.dataset.action;
    if (isOnCooldown(actionId)) return;

    // Cooldown starten
    startCooldown(actionId, btn);

    // Callback an Orchestrator
    onAction(actionId);
  });
}

/** Prüft ob eine Aktion noch auf Cooldown ist */
function isOnCooldown(actionId) {
  const until = cooldowns[actionId] || 0;
  return Date.now() < until;
}

/** Startet visuellen Cooldown auf einem Button */
function startCooldown(actionId, btnElement) {
  const action = ACTIONS.find((a) => a.id === actionId);
  if (!action) return;

  const durationMs = action.cooldown * 1000;
  cooldowns[actionId] = Date.now() + durationMs;

  btnElement.classList.add('action-btn--cooldown');
  btnElement.disabled = true;

  setTimeout(() => {
    btnElement.classList.remove('action-btn--cooldown');
    btnElement.disabled = false;
  }, durationMs);
}
