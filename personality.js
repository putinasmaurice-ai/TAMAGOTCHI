/**
 * Settings-Modal Komponente — API-Key-Eingabe und Reset.
 * WARUM eigene Datei? Modal-Logik ist unabhängig vom Spielablauf.
 */

import { $ } from '../utils/dom-utils.js';
import { hasApiKey, setApiKey } from '../services/ai-chat-service.js';

/**
 * Rendert das Settings-Panel (API-Key + Reset-Button).
 * @param {Function} onReset - Callback für Hard-Reset
 */
export function renderSettings(onReset) {
  const container = $('#settings-panel');
  if (!container) return;

  const keyStatus = hasApiKey() ? '✅ Key gesetzt' : '❌ Kein Key';

  container.innerHTML = `
    <button class="settings-toggle" id="settings-toggle">⚙️</button>
    <div class="settings-drawer" id="settings-drawer" hidden>
      <h3>Einstellungen</h3>
      <div class="settings-group">
        <label>DeepSeek API-Key: <span class="key-status">${keyStatus}</span></label>
        <div class="settings-row">
          <input type="password" id="api-key-input" class="settings-input"
                 placeholder="sk-..." />
          <button id="save-key-btn" class="settings-btn">Speichern</button>
        </div>
        <p class="settings-hint">
          Kostenlos unter <a href="https://platform.deepseek.com" target="_blank">
          platform.deepseek.com</a> erstellen.
          Ohne Key funktioniert der Offline-Modus.
        </p>
      </div>
      <div class="settings-group">
        <button id="reset-btn" class="settings-btn settings-btn--danger">
          🗑️ Pet zurücksetzen
        </button>
      </div>
    </div>
  `;

  // Toggle
  $('#settings-toggle').addEventListener('click', () => {
    const drawer = $('#settings-drawer');
    drawer.hidden = !drawer.hidden;
  });

  // API-Key speichern
  $('#save-key-btn').addEventListener('click', () => {
    const key = $('#api-key-input').value.trim();
    if (key) {
      setApiKey(key);
      $('.key-status').textContent = '✅ Key gesetzt';
      $('#api-key-input').value = '';
    }
  });

  // Reset
  $('#reset-btn').addEventListener('click', () => {
    if (confirm('Wirklich alles zurücksetzen? Dein Pet und alle Erinnerungen gehen verloren!')) {
      onReset();
    }
  });
}
