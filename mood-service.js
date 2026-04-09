/**
 * Bedürfnis-Service — verwaltet alle Grundbedürfnisse des Pets.
 * WARUM eigene Datei? Bedürfnis-Logik ist der Kern des Tamagotchi-Gameplays.
 * Kein UI-Code hier — nur pure Datenmanipulation.
 */

import { NEEDS, DECAY_RATES, ACTION_EFFECTS } from '../config/constants.js';

/** Erstellt einen frischen Bedürfnis-Zustand (für neues Pet) */
export function createDefaultNeeds() {
  return {
    hunger: 80,
    thirst: 80,
    energy: 100,
    happiness: 70,
    hygiene: 90,
    bladder: 90,
  };
}

/** Clamp-Helfer: hält Wert zwischen MIN und MAX */
function clamp(value) {
  return Math.max(NEEDS.MIN, Math.min(NEEDS.MAX, Math.round(value)));
}

/**
 * Berechnet Bedürfnis-Verfall für eine bestimmte Anzahl Minuten.
 * WARUM so? Ermöglicht "Aufholen" wenn App geschlossen war.
 */
export function applyDecay(needs, minutes = 1) {
  const updated = { ...needs };

  for (const [need, rate] of Object.entries(DECAY_RATES)) {
    updated[need] = clamp(updated[need] - rate * minutes);
  }

  return updated;
}

/**
 * Wendet eine Aktion an (z.B. "feed") und gibt neue Bedürfnisse zurück.
 * Gibt null zurück wenn die Aktion unbekannt ist.
 */
export function applyAction(needs, actionId) {
  const effects = ACTION_EFFECTS[actionId];
  if (!effects) return null;

  const updated = { ...needs };

  for (const [need, delta] of Object.entries(effects)) {
    updated[need] = clamp(updated[need] + delta);
  }

  return updated;
}

/** Prüft ob ein Bedürfnis kritisch niedrig ist */
export function getCriticalNeeds(needs) {
  return Object.entries(needs)
    .filter(([_, value]) => value <= NEEDS.CRITICAL_THRESHOLD)
    .map(([need]) => need);
}

/** Prüft ob ein Bedürfnis im Warnbereich ist */
export function getWarningNeeds(needs) {
  return Object.entries(needs)
    .filter(([_, value]) => value > NEEDS.CRITICAL_THRESHOLD && value <= NEEDS.WARNING_THRESHOLD)
    .map(([need]) => need);
}

/** Berechnet einen Gesamtzufriedenheits-Score (0–100) */
export function getOverallSatisfaction(needs) {
  const values = Object.values(needs);
  return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
}
