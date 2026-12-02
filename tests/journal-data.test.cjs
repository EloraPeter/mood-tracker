const test = require("node:test");
const assert = require("node:assert/strict");
const journal = require("../journal-data.js");

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key, next) => { value = next; },
    get value() { return value; },
  };
}

test("new entries use stable ISO timestamps and only supported fields", () => {
  const date = new Date("2026-12-02T10:30:00.000Z");
  const entry = journal.createEntry("calm", ["stress", "fatigue"], date);
  assert.equal(entry.createdAt, date.toISOString());
  assert.equal(entry.mood, "calm");
  assert.deepEqual(entry.symptoms, ["stress", "fatigue"]);
  assert.equal(entry.legacyText, null);
});

test("unsupported mood values cannot be stored", () => {
  assert.throws(() => journal.createEntry("not-a-mood"), /available moods/);
});

test("legacy journal strings remain readable and gain machine-readable dates", () => {
  const legacy = "17/04/2025, 14:05:06: HAPPY | Symptoms: headache, fatigue | You're shining today";
  const [entry] = journal.parseEntries(JSON.stringify([legacy]));
  assert.equal(entry.mood, "happy");
  assert.deepEqual(entry.symptoms, ["headache", "fatigue"]);
  assert.equal(entry.createdAt, new Date(2025, 3, 17, 14, 5, 6).toISOString());
  assert.equal(entry.legacyText, legacy);
});

test("invalid or malformed saved data does not crash the journal", () => {
  assert.deepEqual(journal.parseEntries("not json"), []);
  assert.deepEqual(journal.parseEntries(JSON.stringify({ mood: "happy" })), []);
  assert.deepEqual(journal.parseEntries(JSON.stringify([null, 3, { mood: "calm" }])), []);
});

test("storage helpers read and write the legacy storage key", () => {
  const storage = memoryStorage();
  const entry = journal.createEntry("hopeful", [], new Date("2026-12-02T00:00:00.000Z"));
  assert.equal(journal.writeEntries([entry], storage), true);
  assert.equal(journal.STORAGE_KEY, "moodHistory");
  assert.deepEqual(journal.readEntries(storage), [entry]);
});

test("storage failures are reported without throwing", () => {
  const unavailable = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); },
  };
  assert.deepEqual(journal.readEntries(unavailable), []);
  assert.equal(journal.writeEntries([], unavailable), false);
});
