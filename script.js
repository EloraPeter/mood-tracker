(() => {
  const { createEntry, readEntries, writeEntries } = window.MoodJournalData;
  const moodLabels = {
    happy: "😊 Happy",
    tired: "😴 Tired",
    anxious: "😰 Anxious",
    hopeful: "🌈 Hopeful",
    moody: "🌪 Moody",
    calm: "🌸 Calm",
  };
  const moodMessages = {
    happy: "You're shining today. Keep spreading that beautiful energy ✨",
    tired: "Rest is productive too. Take it easy and be kind to yourself 💗",
    anxious: "Take a gentle breath. You can take this moment one step at a time 🫶🏾",
    hopeful: "That little spark inside you is worth making room for 🌟",
    moody: "Feel what you feel. Emotions do not make you weak 💛",
    calm: "Breathe in peace and let this moment be enough 🌸",
  };

  let entries = readEntries();
  let visibleEntries = entries;
  let currentYear;
  let currentMonth;

  const byId = (id) => document.getElementById(id);
  const dayKey = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const dateLabel = (value) => new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

  function renderLog() {
    const list = byId("moodLog");
    list.replaceChildren();
    byId("emptyLog").hidden = visibleEntries.length > 0;
    byId("exportLogBtn").disabled = entries.length === 0;

    visibleEntries.forEach((entry) => {
      const item = document.createElement("li");
      item.className = "entry-card";
      if (entry.legacyText) {
        item.textContent = entry.legacyText;
      } else {
        const title = document.createElement("strong");
        title.textContent = moodLabels[entry.mood];
        const time = document.createElement("time");
        time.dateTime = entry.createdAt;
        time.textContent = dateLabel(entry.createdAt);
        const details = document.createElement("span");
        details.textContent = entry.symptoms.length ? `Body notes: ${entry.symptoms.join(", ")}` : "No body notes added";
        item.append(title, time, details);
      }
      list.append(item);
    });
  }

  function renderCalendar() {
    const grid = byId("calendarDays");
    const monthStart = new Date(currentYear, currentMonth, 1);
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const monthLabel = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(monthStart);
    byId("calendarMonth").textContent = monthLabel;
    grid.replaceChildren();

    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach((label) => {
      const weekday = document.createElement("span");
      weekday.className = "weekday";
      weekday.setAttribute("aria-hidden", "true");
      weekday.textContent = label;
      grid.append(weekday);
    });
    for (let offset = 0; offset < monthStart.getDay(); offset += 1) {
      const blank = document.createElement("span");
      blank.className = "calendar-blank";
      blank.setAttribute("aria-hidden", "true");
      grid.append(blank);
    }

    const loggedDays = new Set(entries.map((entry) => entry.createdAt && dayKey(entry.createdAt)).filter(Boolean));
    const today = dayKey(new Date().toISOString());
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.textContent = String(day);
      button.setAttribute("aria-label", `${monthLabel} ${day}${loggedDays.has(key) ? ", mood logged" : ""}${key === today ? ", today" : ""}`);
      if (loggedDays.has(key)) button.classList.add("mood-logged");
      if (key === today) button.classList.add("is-today");
      button.addEventListener("click", () => showDay(key));
      grid.append(button);
    }
  }

  function showDay(key) {
    visibleEntries = entries.filter((entry) => entry.createdAt && dayKey(entry.createdAt) === key);
    const date = new Date(`${key}T12:00:00`);
    byId("logHeading").textContent = `Entries for ${new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(date)}`;
    byId("showAllBtn").hidden = false;
    renderLog();
  }

  function showAll() {
    visibleEntries = entries;
    byId("logHeading").textContent = "Your mood journal";
    byId("showAllBtn").hidden = true;
    renderLog();
  }

  function saveEntry(event) {
    event.preventDefault();
    const mood = byId("moodSelect").value;
    if (!mood) {
      byId("moodSelect").focus();
      return;
    }
    const symptoms = [...document.querySelectorAll('input[name="symptom"]:checked')].map((input) => input.value);
    const entry = createEntry(mood, symptoms);
    const nextEntries = [entry, ...entries];
    const saved = writeEntries(nextEntries);
    entries = nextEntries;
    showAll();
    byId("message").textContent = saved
      ? moodMessages[mood]
      : `${moodMessages[mood]} This entry is visible for now, but this browser could not save it.`;
    byId("moodSelect").value = "";
    document.querySelectorAll('input[name="symptom"]').forEach((input) => { input.checked = false; });
    renderCalendar();
    byId("message").focus();
  }

  function exportEntries() {
    const file = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mood-journal-${dayKey(new Date().toISOString())}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function changeMonth(amount) {
    const date = new Date(currentYear, currentMonth + amount, 1);
    currentYear = date.getFullYear();
    currentMonth = date.getMonth();
    renderCalendar();
  }

  function init() {
    const today = new Date();
    currentYear = today.getFullYear();
    currentMonth = today.getMonth();
    visibleEntries = entries;
    byId("moodForm").addEventListener("submit", saveEntry);
    byId("prevMonthBtn").addEventListener("click", () => changeMonth(-1));
    byId("nextMonthBtn").addEventListener("click", () => changeMonth(1));
    byId("showAllBtn").addEventListener("click", showAll);
    byId("exportLogBtn").addEventListener("click", exportEntries);
    byId("message").textContent = "Choose a mood whenever you feel ready. Your check-in stays in this browser.";
    renderLog();
    renderCalendar();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
