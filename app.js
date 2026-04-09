/**
 * KI-Chat-Service — Kommunikation mit DeepSeek API.
 * WARUM eigene Datei? API-Logik (Retry, Error-Handling, Prompt-Building)
 * ist klar getrennt von UI und Spielmechanik.
 */

import { AI_CONFIG, STORAGE_KEYS } from '../config/constants.js';
import { buildSystemPrompt } from '../config/personality.js';
import { getContextMemories, addMemory, summarizeForMemory } from './memory-service.js';
import { getMoodDescription } from './mood-service.js';

/** Holt den API-Key aus localStorage */
function getApiKey() {
  return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
}

/** Speichert den API-Key */
export function setApiKey(key) {
  localStorage.setItem(STORAGE_KEYS.API_KEY, key.trim());
}

/** Prüft ob ein API-Key gesetzt ist */
export function hasApiKey() {
  return getApiKey().length > 10;
}

/**
 * Sendet eine Chat-Nachricht an DeepSeek und gibt die Antwort zurück.
 * Baut den System-Prompt dynamisch aus aktuellem Zustand + Erinnerungen.
 */
export async function chat(userMessage, petState) {
  const apiKey = getApiKey();

  // Fallback wenn kein API-Key vorhanden
  if (!apiKey) {
    return generateOfflineResponse(petState);
  }

  const memories = getContextMemories();
  const mood = getMoodDescription(petState.needs);

  const systemPrompt = buildSystemPrompt(
    { ...petState, mood },
    memories
  );

  try {
    const response = await fetch(AI_CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: AI_CONFIG.MODEL,
        max_tokens: AI_CONFIG.MAX_TOKENS,
        temperature: AI_CONFIG.TEMPERATURE,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`API-Fehler: ${response.status}`);
    }

    const data = await response.json();
    const petReply = data.choices?.[0]?.message?.content || '…💤';

    // Erinnerung speichern
    addMemory(summarizeForMemory(userMessage, petReply));

    return petReply;
  } catch (error) {
    console.warn('DeepSeek API Fehler, nutze Offline-Modus:', error);
    return generateOfflineResponse(petState);
  }
}

/**
 * Offline-Fallback: Generiert Antworten ohne API basierend auf Zustand.
 * WARUM? App soll auch ohne API-Key benutzbar sein.
 */
function generateOfflineResponse(petState) {
  const { needs } = petState;
  const responses = [];

  if (needs.hunger < 30) responses.push('Mein Bauch knurrt so laut! 🍕 Fütter mich bitte!');
  if (needs.thirst < 30) responses.push('Ich hab sooo Durst! 💧 Ein Schluck Wasser, bitte!');
  if (needs.energy < 30) responses.push('*gääähn* Ich kann kaum die Augen offen halten… 😴');
  if (needs.bladder < 25) responses.push('Ähm… ich muss mal dringend! 🚽 Schnell!');
  if (needs.hygiene < 30) responses.push('Ich glaub ich rieche nicht mehr so toll… 🛁');

  if (responses.length === 0) {
    const happy = [
      'Hey! Schön dass du da bist! 😊',
      'Mir gehts super! Was machen wir heute?',
      'Hehe, ich hab gerade an Sterne gedacht ✨',
      '*hüpft fröhlich rum* La la laaa~ 🎶',
      'Wusstest du, dass der Saturn Ringe hat? Cool, oder? 🪐',
    ];
    return happy[Math.floor(Math.random() * happy.length)];
  }

  return responses[Math.floor(Math.random() * responses.length)];
}
