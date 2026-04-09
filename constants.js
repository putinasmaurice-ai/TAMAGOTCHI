/**
 * Pet-Display Komponente — Rendert den Charakter mit Animationen.
 * WARUM eigene Datei? Reine Darstellungslogik, keine Geschäftslogik.
 */

import { getStageInfo } from '../services/lifecycle-service.js';
import { getMoodData } from '../services/mood-service.js';
import { formatAge } from '../utils/time-utils.js';
import { $ } from '../utils/dom-utils.js';

/**
 * Rendert das Pet-Display (Charakter + Stimmung + Alter).
 * Wird bei jedem Tick neu aufgerufen.
 */
export function renderPetDisplay(state) {
  const container = $('#pet-display');
  if (!container) return;

  const stageInfo = getStageInfo(state.stage);
  const mood = getMoodData(state.needs);

  // Animation-Klasse basierend auf Zustand
  const animClass = getAnimationClass(state, mood.key);

  container.innerHTML = `
    <div class="pet-stage-label">${stageInfo.name}</div>
    <div class="pet-character ${animClass}">
      <span class="pet-emoji">${stageInfo.emoji}</span>
      <span class="pet-mood-bubble">${mood.emoji}</span>
    </div>
    <div class="pet-name">${state.name}</div>
    <div class="pet-age">Alter: ${formatAge(state.ageMinutes)}</div>
    <div class="pet-mood-label" style="color: ${mood.color}">
      ${mood.label}
    </div>
    ${state.isSleeping ? '<div class="sleep-overlay">💤 Zzz...</div>' : ''}
  `;
}

/**
 * Wählt die passende CSS-Animation basierend auf Stimmung.
 * WARUM Hilfsfunktion? Hält renderPetDisplay schlank und lesbar.
 */
function getAnimationClass(state, moodKey) {
  if (state.isSleeping) return 'anim-sleep';
  if (state.needs.bladder < 20) return 'anim-urgent';

  switch (moodKey) {
    case 'ECSTATIC': return 'anim-bounce';
    case 'HAPPY':    return 'anim-idle';
    case 'SAD':      return 'anim-sad';
    case 'MISERABLE':return 'anim-shake';
    case 'SICK':     return 'anim-sick';
    default:         return 'anim-idle';
  }
}
