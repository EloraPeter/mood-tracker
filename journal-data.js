(() => {
  const STORAGE_KEY = "moodHistory";
  const MOODS = new Set(["happy", "tired", "anxious", "hopeful", "moody", "calm"]);

  function parseLegacyDate(value) {
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2}):(\d{2})/);
    if (!match) return null;
    const [, day, month, year, hour, minute, second] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
    if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return null;
    return date.toISOString();
  }

  function normalizeEntry(value) {
    if (typeof value === "string") {
      const mood = value.match(/(?:\||:)\s*(HAPPY|TIRED|ANXIOUS|HOPEFUL|MOODY|CALM)\s*\|/i)?.[1]?.toLowerCase();
      const symptoms = value.match(/\|\s*Symptoms:\s*(.*?)\s*\|/i)?.[1];
      return {
        id: `legacy-${Math.random().toString(16).slice(2)}`,
        createdAt: parseLegacyDate(value),
        mood: mood && MOODS.has(mood) ? mood : null,
        symptoms: symptoms && symptoms !== "None" ? symptoms.split(",").map((item) => item.trim()).filter(Boolean) : [],
        legacyText: value,
      };
    }
    if (!value || typeof value !== "object" || typeof value.id !== "string") return null;
    const createdAt = typeof value.createdAt === "string" && !Number.isNaN(Date.parse(value.createdAt)) ? value.createdAt : null;
    const mood = MOODS.has(value.mood) ? value.mood : null;
    if (!createdAt || !mood || !Array.isArray(value.symptoms)) return null;
    return {
      id: value.id,
      createdAt,
      mood,
      symptoms: value.symptoms.filter((item) => typeof item === "string").slice(0, 20),
      legacyText: null,
    };
  }

  function parseEntries(raw) {
    if (typeof raw !== "string" || !raw.trim()) return [];
    try {
      const values = JSON.parse(raw);
      return Array.isArray(values) ? values.map(normalizeEntry).filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  function createEntry(mood, symptoms = [], date = new Date()) {
    if (!MOODS.has(mood)) throw new Error("Choose one of the available moods.");
    return {
      id: `${date.getTime()}-${Math.random().toString(16).slice(2)}`,
      createdAt: date.toISOString(),
      mood,
      symptoms: Array.isArray(symptoms) ? symptoms.filter((item) => typeof item === "string").slice(0, 20) : [],
      legacyText: null,
    };
  }

  function readEntries(storage) {
    try {
      const target = storage ?? globalThis.localStorage;
      return parseEntries(target.getItem(STORAGE_KEY));
    } catch {
      return [];
    }
  }

  function writeEntries(entries, storage) {
    try {
      const target = storage ?? globalThis.localStorage;
      target.setItem(STORAGE_KEY, JSON.stringify(entries));
      return true;
    } catch {
      return false;
    }
  }

  const api = { STORAGE_KEY, createEntry, normalizeEntry, parseEntries, readEntries, writeEntries };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.MoodJournalData = api;
})();
