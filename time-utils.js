/**
 * App-Orchestrator — Haupteinstiegspunkt der Anwendung.
 * WARUM hier? Einzige Datei die alle Module kennt und verdrahtet.
 * Enthält KEINE Geschäftslogik — nur Initialisierung, Tick-Loop und Event-Wiring.
 */

import { LIFECYCLE } from './config/constants.js';
import { applyDecay, applyAction } from './services/needs-service.js';
import { calculateStage, getStageInfo, createNewPet, savePetState, loadPetState, resetAll } from './services/lifecycle-service.js';
import { getMoodDescription } from './services/mood-service.js';
import { chat } from './services/ai-chat-service.js';
import { minutesSince, now } from './utils/time-utils.js';
import { $, setHTML } from './utils/dom-utils.js';
import { renderPetDisplay } from './components/pet-display.js';
import { renderStatusBars } from './components/status-bars.js';
import { renderActionButtons } from './components/action-buttons.js';
import { initChatPanel } from './components/chat-panel.js';
import { renderSettings } from './components/settings-modal.js';

// --- App State (einzige mutable Variable) ---
let petState = null;
let chatPanel = null;
let tickInterval = null;
let saveInterval = null;

// --- Boot-Sequenz ---
document.addEventListener('DOMContentLoaded', () => {
  registerServiceWorker();

  const saved = loadPetState();
  if (saved) {
    petState = catchUpOfflineTime(saved);
    bootApp();
  } else {
    showNameScreen();
  }
});

/** Service Worker registrieren (für PWA / APK) */
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    // Relativer Pfad: funktioniert auf GitHub Pages (/repo/) und lokal (/)
    const swPath = new URL('sw.js', window.location.href).href;
    navigator.serviceWorker.register(swPath).catch(() => {});
  }
}

/**
 * Berechnet Bedürfnis-Verfall für die Offline-Zeit nach.
 * WARUM? Damit das Pet auch "lebt" wenn die App geschlossen war.
 */
function catchUpOfflineTime(state) {
  const elapsed = minutesSince(state.lastTickAt);
  if (elapsed <= 0) return state;

  // Maximal 480 Min (8h) nachholen — sonst stirbt das Pet sofort
  const cappedMinutes = Math.min(elapsed, 480);

  return {
    ...state,
    needs: applyDecay(state.needs, cappedMinutes),
    ageMinutes: state.ageMinutes + elapsed,
    lastTickAt: now(),
  };
}

/** Zeigt den Namenseingabe-Screen für neue Pets */
function showNameScreen() {
  setHTML('#app', `
    <div id="name-screen">
      <div class="egg-big">🥚</div>
      <h2>Dein Ei schlüpft bald!</h2>
      <p style="color: var(--text-secondary);">Gib deinem Begleiter einen Namen:</p>
      <input type="text" id="name-input" placeholder="z.B. Pixel" maxlength="16" autofocus />
      <button id="name-confirm">Schlüpfen lassen! 🐣</button>
    </div>
  `);

  $('#name-confirm').addEventListener('click', handleNameConfirm);
  $('#name-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleNameConfirm();
  });
}

/** Erstellt ein neues Pet und startet die App */
function handleNameConfirm() {
  const input = $('#name-input');
  const name = (input?.value || '').trim() || 'Pixel';
  petState = createNewPet(name);
  savePetState(petState);
  bootApp();
}

/** Hauptinitialisierung — rendert Layout und startet Game-Loop */
function bootApp() {
  setHTML('#app', `
    <div id="app-layout">
      <div id="settings-panel"></div>
      <div id="pet-display"></div>
      <div id="status-bars"></div>
      <div id="action-buttons"></div>
      <div id="chat-panel"></div>
    </div>
  `);

  // Komponenten initialisieren
  renderSettings(handleReset);
  renderActionButtons(handleAction);
  chatPanel = initChatPanel(handleChatSend);

  // Erstes Render
  updateUI();

  // Willkommensnachricht
  const stage = getStageInfo(petState.stage);
  chatPanel.addMessage('system', `${stage.emoji} ${petState.name} ist bereit!`);

  // Game-Loop starten
  startGameLoop();
}

/** Startet den periodischen Tick und Auto-Save */
function startGameLoop() {
  clearInterval(tickInterval);
  clearInterval(saveInterval);

  tickInterval = setInterval(gameTick, LIFECYCLE.TICK_INTERVAL_MS);
  saveInterval = setInterval(() => savePetState(petState), LIFECYCLE.SAVE_INTERVAL_MS);
}

/**
 * Ein Game-Tick: Bedürfnisse sinken, Alter steigt, UI aktualisiert.
 * WARUM eigene Funktion? Klarer, testbarer Tick-Zyklus.
 */
function gameTick() {
  if (!petState || petState.isDead) return;

  // Bedürfnisse abbauen
  petState.needs = applyDecay(petState.needs, 1);

  // Alter erhöhen
  petState.ageMinutes += LIFECYCLE.AGE_PER_TICK;

  // Evolution prüfen
  const newStage = calculateStage(petState.ageMinutes);
  if (newStage !== petState.stage) {
    handleEvolution(newStage);
  }

  // Schlaf beenden wenn Energie voll
  if (petState.isSleeping && petState.needs.energy >= 90) {
    petState.isSleeping = false;
    chatPanel?.addMessage('system', `${petState.name} ist aufgewacht! ☀️`);
  }

  updateUI();
}

/** Behandelt eine Pflege-Aktion (Füttern, Trinken, etc.) */
function handleAction(actionId) {
  if (!petState) return;

  // Spezialfall: Schlafen ist ein Toggle
  if (actionId === 'sleep') {
    petState.isSleeping = !petState.isSleeping;
    const msg = petState.isSleeping
      ? `${petState.name} legt sich schlafen… 💤`
      : `${petState.name} ist aufgewacht! ☀️`;
    chatPanel?.addMessage('system', msg);
    updateUI();
    return;
  }

  const updated = applyAction(petState.needs, actionId);
  if (!updated) return;

  petState.needs = updated;
  updateUI();

  // Feedback im Chat
  const feedbackMap = {
    feed:   '🍕 Mmh, lecker! *mampf mampf*',
    drink:  '💧 *schlürf* Ahhh, erfrischend!',
    toilet: '🚽 Puh, das war nötig!',
    play:   '🎮 Wheee! Das macht Spaß!',
    wash:   '🛁 *platsch* Jetzt bin ich sauber!',
  };

  if (feedbackMap[actionId]) {
    chatPanel?.addMessage('pet', feedbackMap[actionId]);
  }
}

/** Verarbeitet Chat-Nachrichten vom User */
async function handleChatSend(text) {
  if (!petState || !chatPanel) return;

  chatPanel.addMessage('user', text);
  chatPanel.setTyping(true);

  const stageInfo = getStageInfo(petState.stage);
  const stateForAI = {
    ...petState,
    stageName: stageInfo.name,
  };

  try {
    const response = await chat(text, stateForAI);
    chatPanel.setTyping(false);
    chatPanel.addMessage('pet', response);
  } catch (err) {
    chatPanel.setTyping(false);
    chatPanel.addMessage('pet', '*verwirrt guck* …hm? 🤔');
    console.error('Chat error:', err);
  }
}

/** Behandelt Evolution zu einer neuen Stufe */
function handleEvolution(newStage) {
  const oldInfo = getStageInfo(petState.stage);
  petState.stage = newStage;
  const newInfo = getStageInfo(newStage);

  chatPanel?.addMessage(
    'system',
    `✨ ${petState.name} hat sich entwickelt! ${oldInfo.emoji} → ${newInfo.emoji} (${newInfo.name})`
  );
}

/** Hard-Reset: Löscht alles und zeigt Namenseingabe */
function handleReset() {
  clearInterval(tickInterval);
  clearInterval(saveInterval);
  resetAll();
  petState = null;
  showNameScreen();
}

/** Aktualisiert alle UI-Komponenten */
function updateUI() {
  if (!petState) return;
  petState.stage = calculateStage(petState.ageMinutes);
  renderPetDisplay(petState);
  renderStatusBars(petState.needs);
}
