/**
 * Stimmungs-Service — leitet die Stimmung aus den Bedürfnissen ab.
 * WARUM eigene Datei? Stimmung beeinflusst sowohl UI (Animationen, Emoji)
 * als auch KI-Prompt, ist aber reine Ableitung — kein eigener State nötig.
 */

import { MOOD_THRESHOLDS } from '../config/constants.js';
import { getOverallSatisfaction, getCriticalNeeds } from './needs-service.js';

/** Alle möglichen Stimmungen mit zugehörigen Emojis und Labels */
const MOOD_MAP = {
  SICK:     { emoji: '🤒', label: 'Krank',      color: '#ff4444' },
  ECSTATIC: { emoji: '🥳', label: 'Überglücklich', color: '#ffd700' },
  HAPPY:    { emoji: '😊', label: 'Glücklich',   color: '#4ade80' },
  NEUTRAL:  { emoji: '😐', label: 'Okay',        color: '#94a3b8' },
  SAD:      { emoji: '😢', label: 'Traurig',     color: '#60a5fa' },
  MISERABLE:{ emoji: '😭', label: 'Elend',       color: '#a855f7' },
};

/**
 * Berechnet die aktuelle Stimmung basierend auf Bedürfnissen.
 * Sonderfall: Mehr als 2 kritische Bedürfnisse → Krank.
 */
export function calculateMood(needs) {
  const criticals = getCriticalNeeds(needs);

  // Sonderregel: Viele kritische Werte = krank
  if (criticals.length >= 2) return 'SICK';

  const satisfaction = getOverallSatisfaction(needs);

  if (satisfaction >= MOOD_THRESHOLDS.ECSTATIC) return 'ECSTATIC';
  if (satisfaction >= MOOD_THRESHOLDS.HAPPY)    return 'HAPPY';
  if (satisfaction >= MOOD_THRESHOLDS.NEUTRAL)  return 'NEUTRAL';
  if (satisfaction >= MOOD_THRESHOLDS.SAD)      return 'SAD';
  return 'MISERABLE';
}

/** Gibt das vollständige Mood-Objekt zurück (emoji, label, color) */
export function getMoodData(needs) {
  const moodKey = calculateMood(needs);
  return { key: moodKey, ...MOOD_MAP[moodKey] };
}

/** Gibt eine kurze Statusbeschreibung fürs KI-Prompt */
export function getMoodDescription(needs) {
  const mood = getMoodData(needs);
  return `${mood.label} ${mood.emoji}`;
}
