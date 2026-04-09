/**
 * Chat-Panel Komponente — Chat-Interface für Gespräche mit dem Pet.
 * WARUM eigene Datei? Chat-UI hat eigene Scroll-Logik, History-Rendering
 * und Input-Handling — klar getrennt von der KI-Service-Logik.
 */

import { $, scrollToBottom } from '../utils/dom-utils.js';
import { formatTime } from '../utils/time-utils.js';
import { STORAGE_KEYS } from '../config/constants.js';

const MAX_DISPLAYED_MESSAGES = 30;

/** Lädt Chat-Verlauf aus localStorage */
function loadChatHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Speichert Chat-Verlauf */
function saveChatHistory(messages) {
  const trimmed = messages.slice(-MAX_DISPLAYED_MESSAGES);
  localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(trimmed));
}

/**
 * Initialisiert das Chat-Panel und gibt Steuer-Funktionen zurück.
 * @param {Function} onSend - Callback wenn User eine Nachricht sendet
 * @returns {Object} { addMessage, setTyping }
 */
export function initChatPanel(onSend) {
  const container = $('#chat-panel');
  if (!container) return {};

  container.innerHTML = `
    <div class="chat-messages" id="chat-messages"></div>
    <div class="chat-typing" id="chat-typing" hidden>
      <span class="typing-dots">●●●</span> tippt...
    </div>
    <div class="chat-input-row">
      <input type="text" id="chat-input" class="chat-input"
             placeholder="Sag etwas zu deinem Pet..."
             autocomplete="off" />
      <button id="chat-send" class="chat-send-btn">➤</button>
    </div>
  `;

  const input = $('#chat-input');
  const sendBtn = $('#chat-send');
  const messagesEl = $('#chat-messages');

  // Bestehende Nachrichten laden
  const history = loadChatHistory();
  history.forEach((msg) => appendMessageToDOM(messagesEl, msg));
  scrollToBottom(messagesEl);

  // Send-Events
  const handleSend = () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    onSend(text);
  };

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  return {
    /** Fügt eine Nachricht hinzu (sender: 'user' | 'pet' | 'system') */
    addMessage(sender, text) {
      const msg = { sender, text, time: Date.now() };
      const history = loadChatHistory();
      history.push(msg);
      saveChatHistory(history);
      appendMessageToDOM(messagesEl, msg);
      scrollToBottom(messagesEl);
    },

    /** Zeigt/versteckt den "tippt…"-Indikator */
    setTyping(visible) {
      const el = $('#chat-typing');
      if (el) el.hidden = !visible;
    },
  };
}

/** Rendert eine einzelne Nachricht ins DOM */
function appendMessageToDOM(container, msg) {
  const div = document.createElement('div');
  div.className = `chat-msg chat-msg--${msg.sender}`;
  div.innerHTML = `
    <span class="chat-msg__text">${escapeHtml(msg.text)}</span>
    <span class="chat-msg__time">${formatTime(msg.time)}</span>
  `;
  container.appendChild(div);
}

/** Einfaches HTML-Escaping gegen XSS */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
