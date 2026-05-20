const MAX_GRADE = 3;
const gradeNames = { 1: "Let", 2: "Let+", 3: "Mellem" };
const levelNames = {
  1: "Regnearter",
  2: "Brøkregning",
  3: "Figurer",
  4: "Algebra",
  5: "Renter",
};
const xpByGrade = { 1: 5, 2: 10, 3: 15 };
const motionStorageKey = "math_game_motion_percent";
const themeStorageKey = "math_game_theme";
const brightnessStorageKey = "math_game_brightness_percent";
const classStorageKey = "math_game_class_level";
const xpStorageKey = "math_game_total_xp";
const xpByClassStorageKey = "math_game_xp_by_class";
const accuracyByClassStorageKey = "math_game_accuracy_by_class";
const streakByClassStorageKey = "math_game_streak_by_class";
const streakBadgesByClassStorageKey = "math_game_streak_badges_by_class";
const rewardClaimsByClassStorageKey = "math_game_reward_claims_by_class";
const rewardNotifiedByClassStorageKey = "math_game_reward_notified_by_class";
const rewardBoostsByClassStorageKey = "math_game_reward_boosts_by_class";
const rewardPausesByClassStorageKey = "math_game_reward_pauses_by_class";
const motionDefault = 100;
const motionMin = 0;
const motionMax = 160;
const brightnessDefault = 100;
const brightnessMin = 75;
const brightnessMax = 125;
const defaultTheme = "duo";
const availableThemes = ["duo", "sunset", "ocean", "graphite", "berry", "citrus", "midnight", "sand", "aurora", "coral", "forest", "violet", "ice"];
const availableClassLevels = ["0. klasse", "1. klasse", "2. klasse", "3. klasse", "4. klasse", "5. klasse", "6. klasse", "7. klasse", "8. klasse", "9. klasse"];
const defaultClassLevel = "8. klasse";
const xpRewardCycle = [
  { id: "xp2x10", label: "10 minutter 2x XP", type: "xp", multiplier: 2, durationMin: 10 },
  { id: "xp4x5", label: "5 minutter 4x XP", type: "xp", multiplier: 4, durationMin: 5 },
];
const pauseRewardCycle = [
  { id: "pause10", label: "10 minutters pause", type: "pause" },
  { id: "pause20", label: "20 minutters pause", type: "pause" },
  { id: "pause30", label: "30 minutters pause", type: "pause" },
];
const streakBadgeThresholds = [50, 100, 200, 500, 1000];
const streakBadgeMeta = {
  50: { label: "Bronze Badge", color: "#b26a38" },
  100: { label: "Silver Badge", color: "#8e99ab" },
  200: { label: "Gold Badge", color: "#d8aa2a" },
  500: { label: "Platinum Badge", color: "#6db9c4" },
  1000: { label: "Diamond Badge", color: "#5d8cff" },
};

const state = {
  level: 1,
  startLevel: 1,
  sessionMaxLevel: 5,
  testStartRank: 0,
  questionNumber: 0,
  grade: 2,
  score: 0,
  streak: 0,
  currentQuestion: null,
  history: [],
  stats: null,
  finished: false,
  gameStarted: false,
  studentClass: defaultClassLevel,
  trophyClass: defaultClassLevel,
  xpByClass: {},
  accuracyByClass: {},
  streakByClass: {},
  streakBadgesByClass: {},
  rewardClaimsByClass: {},
  rewardNotifiedByClass: {},
  rewardBoostsByClass: {},
  rewardPausesByClass: {},
  usedQuestionKeys: new Set(),
};

const els = {
  status: document.getElementById("status"),
  title: document.getElementById("question-title"),
  text: document.getElementById("question-text"),
  answerForm: document.getElementById("answer-form"),
  answerInput: document.getElementById("answer-input"),
  feedback: document.getElementById("feedback"),
  summary: document.getElementById("test-summary"),
  history: document.getElementById("history"),
  startModal: document.getElementById("start-modal"),
  modalLevelSelect: document.getElementById("modal-level-select"),
  pickLevelBtn: document.getElementById("pick-level-btn"),
  startLevelBtn: document.getElementById("start-level-btn"),
  newGameBtn: document.getElementById("new-game-btn"),
  motionSlider: document.getElementById("motion-slider"),
  motionValue: document.getElementById("motion-value"),
  resultPopup: document.getElementById("result-popup"),
  popupTitle: document.getElementById("popup-title"),
  popupText: document.getElementById("popup-text"),
  badgePopup: document.getElementById("badge-popup"),
  badgePopupTitle: document.getElementById("badge-popup-title"),
  badgePopupList: document.getElementById("badge-popup-list"),
  streakBadgeStrip: document.getElementById("streak-badge-strip"),
  streakBadgeTitle: document.getElementById("streak-badge-title"),
  streakBadgeList: document.getElementById("streak-badge-list"),
  trophyContent: document.getElementById("trophy-content"),
  trophyBtn: document.getElementById("trophy-btn"),
  trophyModal: document.getElementById("trophy-modal"),
  trophyCloseBtn: document.getElementById("trophy-close-btn"),
  trophyClassSelect: document.getElementById("trophy-class-select"),
  trophyCodeForm: document.getElementById("trophy-code-form"),
  trophyCodeInput: document.getElementById("trophy-code-input"),
  trophyCodeMeta: document.getElementById("trophy-code-meta"),
  trophySelectedClass: document.getElementById("trophy-selected-class"),
  trophySelectedRank: document.getElementById("trophy-selected-rank"),
  trophySelectedXp: document.getElementById("trophy-selected-xp"),
  trophyProgressFill: document.getElementById("trophy-progress-fill"),
  trophyProgressPct: document.getElementById("trophy-progress-pct"),
  trophyNextReward: document.getElementById("trophy-next-reward"),
  trophyNextRewardMeta: document.getElementById("trophy-next-reward-meta"),
  trophyClaimBtn: document.getElementById("trophy-claim-btn"),
  trophyClaimMeta: document.getElementById("trophy-claim-meta"),
  settingsGearBtn: document.getElementById("settings-gear-btn"),
  boostTimerBadge: document.getElementById("xp-boost-timer"),
  pauseTimerBadge: document.getElementById("pause-reward-timer"),
  settingsModal: document.getElementById("settings-modal"),
  settingsCloseBtn: document.getElementById("settings-close-btn"),
  themeSelect: document.getElementById("theme-select"),
  brightnessSlider: document.getElementById("brightness-slider"),
  brightnessValue: document.getElementById("brightness-value"),
  classSelect: document.getElementById("class-select"),
};

let popupTimer = null;
let badgePopupTimer = null;
let boostTicker = null;

function clampMotion(v) {
  return Math.max(motionMin, Math.min(motionMax, v));
}

function clampBrightness(v) {
  return Math.max(brightnessMin, Math.min(brightnessMax, v));
}

function clampGrade(v) {
  return Math.max(1, Math.min(MAX_GRADE, v));
}

function normalizeClassLevel(classLevel) {
  const rawClassLevel = typeof classLevel === "string" && classLevel.trim() ? classLevel.trim() : defaultClassLevel;
  if (availableClassLevels.includes(rawClassLevel)) return rawClassLevel;
  return defaultClassLevel;
}

function normalizedXpMap(rawMap = {}) {
  const out = {};
  availableClassLevels.forEach((classLevel) => {
    const raw = Number(rawMap[classLevel]);
    out[classLevel] = Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  });
  return out;
}

function normalizeAccuracyEntry(rawEntry) {
  const rawAnswered = Number(rawEntry?.answered);
  const rawCorrect = Number(rawEntry?.correct);
  const answered = Number.isFinite(rawAnswered) && rawAnswered > 0 ? Math.floor(rawAnswered) : 0;
  const correctSafe = Number.isFinite(rawCorrect) && rawCorrect > 0 ? Math.floor(rawCorrect) : 0;
  const correct = Math.min(answered, correctSafe);
  return { answered, correct };
}

function normalizedAccuracyMap(rawMap = {}) {
  const out = {};
  availableClassLevels.forEach((classLevel) => {
    out[classLevel] = normalizeAccuracyEntry(rawMap[classLevel]);
  });
  return out;
}

function normalizedIntegerMap(rawMap = {}) {
  const out = {};
  availableClassLevels.forEach((classLevel) => {
    const raw = Number(rawMap[classLevel]);
    out[classLevel] = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  });
  return out;
}

function normalizeRewardBoostEntry(rawEntry) {
  const rawMultiplier = Number(rawEntry?.multiplier);
  const rawExpiresAt = Number(rawEntry?.expiresAt);
  const multiplier = Number.isFinite(rawMultiplier) && rawMultiplier > 1 ? rawMultiplier : 0;
  const expiresAt = Number.isFinite(rawExpiresAt) ? Math.floor(rawExpiresAt) : 0;
  const label = typeof rawEntry?.label === "string" ? rawEntry.label : "";
  if (multiplier <= 1 || expiresAt <= Date.now()) return null;
  return { multiplier, expiresAt, label };
}

function normalizedRewardBoostMap(rawMap = {}) {
  const out = {};
  availableClassLevels.forEach((classLevel) => {
    out[classLevel] = normalizeRewardBoostEntry(rawMap[classLevel]);
  });
  return out;
}

function normalizeRewardPauseEntry(rawEntry) {
  const rawExpiresAt = Number(rawEntry?.expiresAt);
  const expiresAt = Number.isFinite(rawExpiresAt) ? Math.floor(rawExpiresAt) : 0;
  const label = typeof rawEntry?.label === "string" ? rawEntry.label : "";
  if (expiresAt <= Date.now()) return null;
  return { expiresAt, label };
}

function normalizedRewardPauseMap(rawMap = {}) {
  const out = {};
  availableClassLevels.forEach((classLevel) => {
    out[classLevel] = normalizeRewardPauseEntry(rawMap[classLevel]);
  });
  return out;
}

function normalizeBadgeList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  rawList.forEach((value) => {
    const threshold = Math.floor(Number(value));
    if (!streakBadgeThresholds.includes(threshold)) return;
    if (seen.has(threshold)) return;
    seen.add(threshold);
    out.push(threshold);
  });
  out.sort((a, b) => a - b);
  return out;
}

function normalizedBadgeMap(rawMap = {}) {
  const out = {};
  availableClassLevels.forEach((classLevel) => {
    out[classLevel] = normalizeBadgeList(rawMap[classLevel]);
  });
  return out;
}

function getCurrentClassXp() {
  return Number(state.xpByClass?.[state.studentClass] || 0);
}

function setCurrentClassXp(nextXp) {
  state.xpByClass[state.studentClass] = Math.max(0, Math.floor(Number(nextXp) || 0));
  state.score = getCurrentClassXp();
}

function saveXp() {
  try {
    localStorage.setItem(xpByClassStorageKey, JSON.stringify(normalizedXpMap(state.xpByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function getCurrentClassAccuracyEntry() {
  return normalizeAccuracyEntry(state.accuracyByClass?.[state.studentClass]);
}

function getCurrentClassStreak() {
  return Math.max(0, Math.floor(Number(state.streakByClass?.[state.studentClass] || 0)));
}

function setCurrentClassStreak(nextStreak, save = true) {
  const safe = Math.max(0, Math.floor(Number(nextStreak) || 0));
  state.streakByClass[state.studentClass] = safe;
  state.streak = safe;
  if (save) saveStreak();
}

function getCurrentClassAccuracyPercent() {
  const { answered, correct } = getCurrentClassAccuracyEntry();
  if (answered <= 0) return 0;
  return Math.round((correct / answered) * 100);
}

function saveAccuracy() {
  try {
    localStorage.setItem(accuracyByClassStorageKey, JSON.stringify(normalizedAccuracyMap(state.accuracyByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function saveStreak() {
  try {
    localStorage.setItem(streakByClassStorageKey, JSON.stringify(normalizedIntegerMap(state.streakByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function saveStreakBadges() {
  try {
    localStorage.setItem(streakBadgesByClassStorageKey, JSON.stringify(normalizedBadgeMap(state.streakBadgesByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function initAccuracy() {
  let savedMap = normalizedAccuracyMap();
  try {
    const rawMap = localStorage.getItem(accuracyByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedAccuracyMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.accuracyByClass = savedMap;
}

function initStreak() {
  let savedMap = normalizedIntegerMap();
  try {
    const rawMap = localStorage.getItem(streakByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedIntegerMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.streakByClass = savedMap;
  state.streak = getCurrentClassStreak();
}

function initStreakBadges() {
  let savedMap = normalizedBadgeMap();
  try {
    const rawMap = localStorage.getItem(streakBadgesByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedBadgeMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.streakBadgesByClass = savedMap;
}

function getClaimedRewardCount(classLevel) {
  const safeClass = normalizeClassLevel(classLevel);
  return Math.max(0, Math.floor(Number(state.rewardClaimsByClass?.[safeClass] || 0)));
}

function getNotifiedRewardCount(classLevel) {
  const safeClass = normalizeClassLevel(classLevel);
  return Math.max(0, Math.floor(Number(state.rewardNotifiedByClass?.[safeClass] || 0)));
}

function saveRewardClaims() {
  try {
    localStorage.setItem(rewardClaimsByClassStorageKey, JSON.stringify(normalizedIntegerMap(state.rewardClaimsByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function saveRewardNotified() {
  try {
    localStorage.setItem(rewardNotifiedByClassStorageKey, JSON.stringify(normalizedIntegerMap(state.rewardNotifiedByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function saveRewardBoosts() {
  try {
    localStorage.setItem(rewardBoostsByClassStorageKey, JSON.stringify(normalizedRewardBoostMap(state.rewardBoostsByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function saveRewardPauses() {
  try {
    localStorage.setItem(rewardPausesByClassStorageKey, JSON.stringify(normalizedRewardPauseMap(state.rewardPausesByClass)));
  } catch (_) {
    // Ignore storage issues and keep runtime-only behavior.
  }
}

function initRewardClaims() {
  let savedMap = normalizedIntegerMap();
  try {
    const rawMap = localStorage.getItem(rewardClaimsByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedIntegerMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.rewardClaimsByClass = savedMap;
}

function initRewardNotified() {
  let savedMap = normalizedIntegerMap();
  try {
    const rawMap = localStorage.getItem(rewardNotifiedByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedIntegerMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.rewardNotifiedByClass = savedMap;
}

function initRewardBoosts() {
  let savedMap = normalizedRewardBoostMap();
  try {
    const rawMap = localStorage.getItem(rewardBoostsByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedRewardBoostMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.rewardBoostsByClass = savedMap;
}

function initRewardPauses() {
  let savedMap = normalizedRewardPauseMap();
  try {
    const rawMap = localStorage.getItem(rewardPausesByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedRewardPauseMap(parsed);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.rewardPausesByClass = savedMap;
}

function getActiveBoostForClass(classLevel) {
  const safeClass = normalizeClassLevel(classLevel);
  const active = normalizeRewardBoostEntry(state.rewardBoostsByClass?.[safeClass]);
  if (active) return active;
  if (state.rewardBoostsByClass?.[safeClass]) {
    state.rewardBoostsByClass[safeClass] = null;
    saveRewardBoosts();
  }
  return null;
}

function getCurrentClassXpMultiplier() {
  const activeBoost = getActiveBoostForClass(state.studentClass);
  return activeBoost ? activeBoost.multiplier : 1;
}

function getActivePauseForClass(classLevel) {
  const safeClass = normalizeClassLevel(classLevel);
  const active = normalizeRewardPauseEntry(state.rewardPausesByClass?.[safeClass]);
  if (active) return active;
  if (state.rewardPausesByClass?.[safeClass]) {
    state.rewardPausesByClass[safeClass] = null;
    saveRewardPauses();
  }
  return null;
}

function recordClassAnswer(wasCorrect) {
  const entry = getCurrentClassAccuracyEntry();
  entry.answered += 1;
  if (wasCorrect) entry.correct += 1;
  state.accuracyByClass[state.studentClass] = entry;
  saveAccuracy();
}

function initXp() {
  let savedMap = normalizedXpMap();
  try {
    const rawMap = localStorage.getItem(xpByClassStorageKey);
    if (rawMap) {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === "object") {
        savedMap = normalizedXpMap(parsed);
      }
    } else {
      const legacy = Number(localStorage.getItem(xpStorageKey));
      if (Number.isFinite(legacy) && legacy >= 0) {
        savedMap[state.studentClass] = Math.floor(legacy);
      }
    }
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  state.xpByClass = savedMap;
  state.score = getCurrentClassXp();
}

function applyTheme(theme, save = true) {
  const safeTheme = availableThemes.includes(theme) ? theme : defaultTheme;
  document.documentElement.dataset.theme = safeTheme;
  if (els.themeSelect) els.themeSelect.value = safeTheme;

  if (save) {
    try {
      localStorage.setItem(themeStorageKey, safeTheme);
    } catch (_) {
      // Ignore storage issues and keep runtime-only behavior.
    }
  }
}

function initTheme() {
  let saved = defaultTheme;
  try {
    const raw = localStorage.getItem(themeStorageKey);
    if (raw) saved = raw;
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  applyTheme(saved, false);
}

function applyBrightness(percent, save = true) {
  const safePercent = clampBrightness(percent);
  const ratio = safePercent / 100;
  document.documentElement.style.setProperty("--ui-brightness", String(ratio));

  if (els.brightnessSlider) els.brightnessSlider.value = String(safePercent);
  if (els.brightnessValue) els.brightnessValue.textContent = `${safePercent}%`;

  if (save) {
    try {
      localStorage.setItem(brightnessStorageKey, String(safePercent));
    } catch (_) {
      // Ignore storage issues and keep runtime-only behavior.
    }
  }
}

function initBrightness() {
  let saved = brightnessDefault;
  try {
    const raw = Number(localStorage.getItem(brightnessStorageKey));
    if (Number.isFinite(raw)) saved = raw;
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  applyBrightness(saved, false);
}

function applyClassLevel(classLevel, save = true) {
  const safeClassLevel = normalizeClassLevel(classLevel);
  state.studentClass = safeClassLevel;
  state.trophyClass = normalizeClassLevel(state.trophyClass);
  state.score = getCurrentClassXp();
  state.streak = getCurrentClassStreak();
  if (els.classSelect) els.classSelect.value = safeClassLevel;
  if (state.gameStarted && !state.finished) {
    const classMaxLevel = maxAccessibleLevelForClass(safeClassLevel);
    state.sessionMaxLevel = classMaxLevel;
    if (state.startLevel > classMaxLevel) state.startLevel = classMaxLevel;
    if (state.level > classMaxLevel) {
      state.finished = true;
      state.currentQuestion = null;
      els.feedback.textContent = `Test stoppet: ${safeClassLevel} har adgang til level 1-${classMaxLevel}.`;
      els.feedback.className = "feedback";
    }
  }
  refreshLevelAccessUI();
  renderTrophyRewardPanel();
  renderStatus();
  renderQuestion();

  if (save) {
    try {
      localStorage.setItem(classStorageKey, safeClassLevel);
    } catch (_) {
      // Ignore storage issues and keep runtime-only behavior.
    }
  }
}

function initClassLevel() {
  let saved = defaultClassLevel;
  try {
    const raw = localStorage.getItem(classStorageKey);
    if (raw) saved = raw;
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  applyClassLevel(saved, false);
}

function applyMotionIntensity(percent, save = true) {
  const safePercent = clampMotion(percent);
  const ratio = safePercent / 100;
  const scale = safePercent === 0 ? 0.01 : ratio;
  const shapeOpacity = Math.min(0.65, 0.35 * ratio);
  const beforeOpacity = Math.min(1, ratio);
  const afterOpacity = Math.min(1, 0.78 * ratio);

  document.documentElement.style.setProperty("--motion-scale", String(scale));
  document.documentElement.style.setProperty("--shape-opacity", String(shapeOpacity));
  document.documentElement.style.setProperty("--before-opacity", String(beforeOpacity));
  document.documentElement.style.setProperty("--after-opacity", String(afterOpacity));

  if (els.motionSlider) els.motionSlider.value = String(safePercent);
  if (els.motionValue) els.motionValue.textContent = `${safePercent}%`;

  if (save) {
    try {
      localStorage.setItem(motionStorageKey, String(safePercent));
    } catch (_) {
      // Ignore storage issues and keep runtime-only behavior.
    }
  }
}

function initMotionIntensity() {
  let saved = motionDefault;
  try {
    const raw = Number(localStorage.getItem(motionStorageKey));
    if (Number.isFinite(raw)) saved = raw;
  } catch (_) {
    // Ignore storage issues and keep default.
  }
  applyMotionIntensity(saved, false);
}

function selectedLevel() {
  const raw = Number(els.modalLevelSelect?.value);
  const maxLevel = maxAccessibleLevelForClass(state.studentClass);
  if (Number.isInteger(raw) && raw >= 1 && raw <= maxLevel) return raw;
  return maxLevel;
}

function maxAccessibleLevelForClass(classLevel) {
  const year = classYear(classLevel);
  if (year <= 2) return 1;
  if (year === 3) return 2;
  if (year <= 5) return 3;
  if (year <= 7) return 4;
  return 5;
}

function openStartModal() {
  refreshLevelAccessUI();
  if (els.startModal) els.startModal.classList.add("show");
  els.answerForm.style.display = "none";
  els.modalLevelSelect?.focus();
}

function closeStartModal() {
  if (els.startModal) els.startModal.classList.remove("show");
  if (!state.finished) els.answerForm.style.display = "grid";
}

function openSettingsModal() {
  els.settingsModal?.classList.add("show");
  els.settingsGearBtn?.classList.add("is-hidden");
  els.trophyBtn?.classList.add("is-hidden");
  els.boostTimerBadge?.classList.add("is-hidden-by-modal");
  els.pauseTimerBadge?.classList.add("is-hidden-by-modal");
  els.streakBadgeStrip?.classList.add("is-hidden");
}

function closeSettingsModal() {
  els.settingsModal?.classList.remove("show");
  els.settingsGearBtn?.classList.remove("is-hidden");
  els.trophyBtn?.classList.remove("is-hidden");
  els.boostTimerBadge?.classList.remove("is-hidden-by-modal");
  els.pauseTimerBadge?.classList.remove("is-hidden-by-modal");
  els.streakBadgeStrip?.classList.remove("is-hidden");
  renderRewardTimerBadges();
}

function openTrophyModal() {
  els.trophyModal?.classList.add("show");
  els.settingsGearBtn?.classList.add("is-hidden");
  els.trophyBtn?.classList.add("is-hidden");
  els.boostTimerBadge?.classList.add("is-hidden-by-modal");
  els.pauseTimerBadge?.classList.add("is-hidden-by-modal");
  els.streakBadgeStrip?.classList.add("is-hidden");
  state.trophyClass = normalizeClassLevel(state.trophyClass || state.studentClass);
  renderTrophyRewardPanel();
}

function closeTrophyModal() {
  els.trophyModal?.classList.remove("show");
  els.settingsGearBtn?.classList.remove("is-hidden");
  els.trophyBtn?.classList.remove("is-hidden");
  els.boostTimerBadge?.classList.remove("is-hidden-by-modal");
  els.pauseTimerBadge?.classList.remove("is-hidden-by-modal");
  els.streakBadgeStrip?.classList.remove("is-hidden");
  renderRewardTimerBadges();
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(items) {
  return items[randInt(0, items.length - 1)];
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function simplifyFraction(n, d) {
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: sign * (n / g), d: Math.abs(d / g) };
}

function fractionText(n, d) {
  const f = simplifyFraction(n, d);
  return `${f.n}/${f.d}`;
}

function toComma(num, digits = 2) {
  const fixed = Number(num).toFixed(digits);
  return fixed.replace(".", ",");
}

function formatDurationMs(ms) {
  const safeMs = Math.max(0, Math.floor(Number(ms) || 0));
  const totalSec = Math.floor(safeMs / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function renderRewardTimerBadges() {
  if (!els.boostTimerBadge || !els.pauseTimerBadge) return;
  const activeBoost = getActiveBoostForClass(state.studentClass);
  if (!activeBoost) {
    els.boostTimerBadge.textContent = "";
    els.boostTimerBadge.classList.add("is-hidden");
  } else {
    const boostRemaining = Math.max(0, activeBoost.expiresAt - Date.now());
    els.boostTimerBadge.textContent = `${activeBoost.multiplier}x\n${formatDurationMs(boostRemaining)}`;
    els.boostTimerBadge.classList.remove("is-hidden");
  }

  const activePause = getActivePauseForClass(state.studentClass);
  if (!activePause) {
    els.pauseTimerBadge.textContent = "";
    els.pauseTimerBadge.classList.add("is-hidden");
  } else {
    const pauseRemaining = Math.max(0, activePause.expiresAt - Date.now());
    els.pauseTimerBadge.textContent = `Pause\n${formatDurationMs(pauseRemaining)}`;
    els.pauseTimerBadge.classList.remove("is-hidden");
  }
}

function startBoostTicker() {
  if (boostTicker) clearInterval(boostTicker);
  boostTicker = setInterval(() => {
    renderRewardTimerBadges();
    renderTrophyRewardPanel();
  }, 1000);
}

function near(a, b, tolerance = 0.001) {
  return Math.abs(a - b) <= tolerance;
}

function parseMathInput(raw) {
  if (!raw) return NaN;
  const text = raw.trim();

  const mixed = text.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const n = Number(mixed[2]);
    const d = Number(mixed[3]);
    if (d === 0) return NaN;
    const sign = whole < 0 ? -1 : 1;
    return whole + sign * (n / d);
  }

  const frac = text.match(/^(-?\d+)\/(\d+)$/);
  if (frac) {
    const n = Number(frac[1]);
    const d = Number(frac[2]);
    if (d === 0) return NaN;
    return n / d;
  }

  const compact = text.replace(/\s+/g, "");
  if (compact.endsWith("%")) {
    const v = normalizeNumber(compact.slice(0, -1));
    return Number.isFinite(v) ? v / 100 : NaN;
  }

  return normalizeNumber(compact);
}

function normalizeNumber(s) {
  if (!s) return NaN;
  let v = s;
  if (v.includes(",") && v.includes(".")) {
    v = v.replace(/\./g, "").replace(",", ".");
  } else if (v.includes(",")) {
    v = v.replace(/\./g, "").replace(",", ".");
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function baseQuestion(text, answer, solutionText, tolerance = 0.001) {
  return { text, answer, solutionText, tolerance };
}

function level1Question(grade) {
  grade = clampGrade(grade);
  const year = classYear(state.studentClass);
  if (year <= 1) {
    const zeroGradeRanges = {
      1: [0, 6],
      2: [0, 10],
      3: [0, 12],
      4: [0, 15],
      5: [0, 20]
    };
    const firstGradeRanges = {
      1: [0, 12],
      2: [0, 20],
      3: [0, 30],
      4: [0, 50],
      5: [0, 80]
    };
    const ranges = year === 0 ? zeroGradeRanges : firstGradeRanges;
    const [min, max] = ranges[grade] || ranges[2];
    const isPlus = Math.random() < 0.55;

    if (isPlus) {
      const a = randInt(min, max);
      const b = randInt(min, max);
      const sumCap = year === 0 ? 20 : 100;
      if (a + b <= sumCap) return baseQuestion(`${a} + ${b} = ?`, a + b, String(a + b));
      const clippedB = Math.max(min, sumCap - a);
      return baseQuestion(`${a} + ${clippedB} = ?`, a + clippedB, String(a + clippedB));
    }

    const a = randInt(min, max);
    const b = randInt(min, a);
    return baseQuestion(`${a} - ${b} = ?`, a - b, String(a - b));
  }

  if (grade === 1) {
    const a = randInt(2, 20);
    const b = randInt(1, 12);
    const op = pick(["+", "-", "×", "÷"]);
    if (op === "+") return baseQuestion(`${a} + ${b} = ?`, a + b, String(a + b));
    if (op === "-") return baseQuestion(`${a} - ${b} = ?`, a - b, String(a - b));
    if (op === "×") return baseQuestion(`${a} × ${b} = ?`, a * b, String(a * b));
    const q = randInt(2, 12);
    const prod = q * randInt(2, 12);
    return baseQuestion(`${prod} ÷ ${q} = ?`, prod / q, String(prod / q));
  }

  if (grade === 2) {
    const a = randInt(10, 90);
    const b = randInt(5, 40);
    if (Math.random() < 0.5) {
      const c = randInt(2, 9);
      const ans = a + b * c;
      return baseQuestion(`${a} + ${b} × ${c} = ?`, ans, String(ans));
    }
    const c = randInt(2, 10);
    const d = randInt(2, 9);
    const ans = Math.floor((a + b) / d) * c;
    const n = (ans / c) * d;
    return baseQuestion(`(${n} ÷ ${d}) × ${c} = ?`, ans, String(ans));
  }

  if (grade === 3) {
    const a = randInt(120, 480);
    const b = randInt(12, 80);
    const c = randInt(3, 9);
    const d = randInt(12, 90);
    const ans = Math.floor(a / c) + d - b;
    const x = Math.floor(a / c) * c;
    return baseQuestion(`(${x} ÷ ${c}) + ${d} - ${b} = ?`, ans, String(ans));
  }

  if (grade === 4) {
    const a = randInt(900, 4500);
    const b = randInt(18, 75);
    const c = randInt(11, 48);
    const d = randInt(6, 12);
    const e = randInt(2, 9);
    const ans = a - b * c + d * e;
    return baseQuestion(`${a} - (${b} × ${c}) + (${d} × ${e}) = ?`, ans, String(ans));
  }

  const a = randInt(-25, 30);
  const b = randInt(12, 45) / 2;
  const c = randInt(11, 28);
  const d = randInt(6, 18);
  const e = randInt(7, 24);
  const f = randInt(2, 8);
  const ans = ((a + b * 2) * (c - d)) / f + e;
  return baseQuestion(
    `(( ${a} + ${toComma(b, 1)} × 2 ) × (${c} - ${d})) ÷ ${f} + ${e} = ?`,
    ans,
    toComma(ans, 2),
    0.02
  );
}

function level2Question(grade) {
  grade = clampGrade(grade);
  if (grade === 1) {
    if (Math.random() < 0.5) {
      const p = pick([4, 8, 12, 25, 35, 40, 60, 75]);
      return baseQuestion(`${p}% = ? (skriv som decimaltal)`, p / 100, toComma(p / 100, 2), 0.0001);
    }
    const d = pick([0.04, 0.08, 0.12, 0.25, 0.4, 0.6, 0.75]);
    return baseQuestion(`${toComma(d, 2)} = ?%`, d, `${toComma(d * 100, 2)}%`, 0.0001);
  }

  if (grade === 2) {
    const d = pick([4, 5, 6, 8, 10, 12]);
    const n1 = randInt(1, d - 1);
    const n2 = randInt(1, d - n1);
    const add = Math.random() < 0.5;
    const n = add ? n1 + n2 : n1 - n2;
    const text = `${n1}/${d} ${add ? "+" : "-"} ${n2}/${d} = ?`;
    return baseQuestion(text, n / d, fractionText(n, d));
  }

  if (grade === 3) {
    const mode = Math.random();
    if (mode < 0.55) {
      const d1 = pick([3, 4, 5, 6, 8]);
      const d2 = pick([3, 4, 5, 6, 8]);
      const n1 = randInt(1, d1 - 1);
      const n2 = randInt(1, d2 - 1);
      const c1 = randInt(1, 3);
      const c2 = randInt(1, 3);
      const val = c1 + n1 / d1 + (c2 + n2 / d2);
      const text = `${c1} ${n1}/${d1} + ${c2} ${n2}/${d2} = ?`;
      return baseQuestion(text, val, toComma(val, 3), 0.002);
    }

    const d1 = pick([6, 8, 9, 10, 12]);
    const d2 = pick([4, 5, 6, 8, 10]);
    const n1 = randInt(1, d1 - 1);
    const n2 = randInt(1, d2 - 1);
    if (Math.random() < 0.5) {
      const n = n1 * n2;
      const d = d1 * d2;
      return baseQuestion(`${n1}/${d1} × ${n2}/${d2} = ?`, n / d, fractionText(n, d));
    }
    const n = n1 * d2;
    const d = d1 * n2;
    return baseQuestion(`${n1}/${d1} ÷ ${n2}/${d2} = ?`, n / d, fractionText(n, d));
  }

  if (grade === 4) {
    const d1 = pick([8, 10, 12, 14, 15]);
    const d2 = pick([9, 10, 12, 15, 18]);
    const n1 = randInt(2, d1 - 2);
    const n2 = randInt(2, d2 - 2);
    if (Math.random() < 0.5) {
      const common = d1 * d2;
      const top = n1 * d2 + n2 * d1;
      return baseQuestion(`${n1}/${d1} + ${n2}/${d2} = ?`, top / common, fractionText(top, common));
    }
    const top = n1 * d2;
    const bot = d1 * n2;
    return baseQuestion(`${n1}/${d1} ÷ ${n2}/${d2} = ?`, top / bot, fractionText(top, bot));
  }

  const a = simplifyFraction(randInt(2, 9), pick([6, 8, 10, 12]));
  const b = simplifyFraction(randInt(2, 9), pick([5, 7, 9, 11]));
  const c = simplifyFraction(randInt(2, 9), pick([4, 6, 8, 10]));
  const top1 = a.n * b.d + b.n * a.d;
  const bot1 = a.d * b.d;
  const top = top1 * c.d;
  const bot = bot1 * c.n;
  const text = `(${a.n}/${a.d} + ${b.n}/${b.d}) ÷ (${c.n}/${c.d}) = ?`;
  return baseQuestion(text, top / bot, fractionText(top, bot));
}

function level3Question(grade) {
  grade = clampGrade(grade);
  if (grade === 1) {
    if (Math.random() < 0.5) {
      const a = randInt(4, 18);
      const b = randInt(4, 18);
      const ans = 2 * (a + b);
      return baseQuestion(`Omkreds af rektangel med sider ${a} og ${b}: ?`, ans, String(ans));
    }
    const a = randInt(4, 18);
    const b = randInt(4, 18);
    const c = randInt(4, 18);
    const ans = a + b + c;
    return baseQuestion(`Omkreds af trekant med sider ${a}, ${b}, ${c}: ?`, ans, String(ans));
  }

  if (grade === 2) {
    const type = pick(["rektangel", "trekant", "parallelogram"]);
    if (type === "rektangel") {
      const l = randInt(5, 25);
      const b = randInt(4, 20);
      return baseQuestion(`Areal af rektangel: ${l} × ${b} = ?`, l * b, String(l * b));
    }
    if (type === "trekant") {
      const g = randInt(6, 24);
      const h = randInt(4, 20);
      return baseQuestion(`Areal af trekant: 1/2 × ${g} × ${h} = ?`, (g * h) / 2, String((g * h) / 2));
    }
    const b = randInt(6, 22);
    const h = randInt(5, 18);
    return baseQuestion(`Areal af parallelogram: ${b} × ${h} = ?`, b * h, String(b * h));
  }

  if (grade === 3) {
    if (Math.random() < 0.5) {
      const l = randInt(4, 16);
      const b = randInt(3, 12);
      const h = randInt(3, 12);
      const ans = l * b * h;
      return baseQuestion(`Rumfang (formel: V = l × b × h). l=${l}, b=${b}, h=${h}. V = ?`, ans, String(ans));
    }
    const s = randInt(3, 12);
    const ans = s ** 3;
    return baseQuestion(`Rumfang af terning (formel: V = s^3). s=${s}. V = ?`, ans, String(ans));
  }

  if (grade === 4) {
    if (Math.random() < 0.5) {
      const r = randInt(2, 8);
      const h = randInt(4, 18);
      const ans = Math.PI * r * r * h;
      return baseQuestion(`Rumfang af cylinder (formel: V = pi*r^2*h). r=${r}, h=${h}. V = ?`, ans, toComma(ans, 1), 0.2);
    }
    const g = randInt(12, 45);
    const h = randInt(5, 20);
    const ans = g * h;
    return baseQuestion(`Rumfang af prisme (formel: V = G*h). G=${g}, h=${h}. V = ?`, ans, String(ans));
  }

  if (Math.random() < 0.5) {
    const r = randInt(2, 8);
    const h = randInt(5, 20);
    const ans = (Math.PI * r * r * h) / 3;
    return baseQuestion(`Rumfang af kegle (formel: V = 1/3*pi*r^2*h). r=${r}, h=${h}. V = ?`, ans, toComma(ans, 1), 0.2);
  }
  const r = randInt(2, 8);
  const ans = (4 / 3) * Math.PI * r ** 3;
  return baseQuestion(`Rumfang af kugle (formel: V = 4/3*pi*r^3). r=${r}. V = ?`, ans, toComma(ans, 1), 0.2);
}

function level4Question(grade) {
  grade = clampGrade(grade);
  if (grade === 1) {
    const x = randInt(2, 15);
    const b = randInt(2, 10);
    if (Math.random() < 0.5) {
      return baseQuestion(`x + ${b} = ${x + b}. Hvad er x?`, x, String(x));
    }
    return baseQuestion(`x - ${b} = ${x - b}. Hvad er x?`, x, String(x));
  }

  if (grade === 2) {
    const x = randInt(3, 18);
    const a = pick([2, 3, 4, 5]);
    const b = randInt(3, 16);
    if (Math.random() < 0.5) {
      return baseQuestion(`${a}x + ${b} = ${a * x + b}. Hvad er x?`, x, String(x));
    }
    return baseQuestion(`x/${a} = ${x / a}. Hvad er x?`, x, String(x));
  }

  if (grade === 3) {
    const x = randInt(4, 20);
    const a = pick([3, 4, 5, 6]);
    const b = randInt(5, 18);
    const c = randInt(4, 16);
    return baseQuestion(`${a}x + ${b} - ${c} = ${a * x + b - c}. Hvad er x?`, x, String(x));
  }

  if (grade === 4) {
    const x = randInt(4, 25);
    const a = pick([2, 3, 4, 5]);
    const b = randInt(6, 20);
    const c = pick([1, 2, 3]);
    const d = randInt(8, 30);
    return baseQuestion(`${a}x + ${b} = ${c}x + ${a * x + b - c * x}. Hvad er x?`, x, String(x));
  }

  const x = randInt(3, 18) / 2;
  const a = pick([3, 4, 5]);
  const b = randInt(2, 10);
  const c = pick([2, 3, 4]);
  const d = randInt(3, 12);
  const left = a * (c * x - b) + d;
  const right = c * (x + b) + (left - c * (x + b));
  return baseQuestion(`${a}(${c}x - ${b}) + ${d} = ${c}(x + ${b}) + ${toComma(left - c * (x + b), 1)}. Hvad er x?`, x, toComma(x, 2), 0.02);
}

function level5Question(grade) {
  grade = clampGrade(grade);
  if (grade === 1) {
    const k = randInt(500, 3000);
    const r = pick([0.02, 0.03, 0.04, 0.05, 0.06]);
    const t = pick([1, 2, 3]);
    const ans = k * r * t;
    return baseQuestion(`Simpel rente: R = K*r*t. K=${k}, r=${Math.round(r * 100)}%, t=${t}. Find R.`, ans, toComma(ans, 2), 0.02);
  }

  if (grade === 2) {
    const k = randInt(800, 4000);
    const r = pick([0.03, 0.04, 0.05]);
    const t = pick([1, 2]);
    const rente = k * r * t;
    const ans = k + rente;
    return baseQuestion(`Simpel rente: A = K + R. K=${k}, r=${Math.round(r * 100)}%, t=${t}. Find A.`, ans, toComma(ans, 2), 0.02);
  }

  if (grade === 3) {
    const k = randInt(1000, 5000);
    const r = pick([0.05, 0.08, 0.1]);
    const t = pick([2, 3, 4]);
    const ans = k * (1 + r) ** t;
    return baseQuestion(`Sammensat rente: A = K*(1+r)^t. K=${k}, r=${Math.round(r * 100)}%, t=${t}. Find A.`, ans, toComma(ans, 2), 0.05);
  }

  if (grade === 4) {
    const mode = pick(["K", "r", "t"]);
    if (mode === "K") {
      const k = randInt(1000, 5000);
      const r = pick([0.04, 0.05, 0.08]);
      const t = pick([2, 3, 4]);
      const a = k * (1 + r) ** t;
      return baseQuestion(`Find startkapital: K = A/(1+r)^t. A=${toComma(a, 2)}, r=${Math.round(r * 100)}%, t=${t}.`, k, toComma(k, 2), 0.05);
    }
    if (mode === "r") {
      const k = randInt(1000, 4000);
      const r = pick([0.05, 0.08, 0.1]);
      const t = pick([2, 3]);
      const a = k * (1 + r) ** t;
      return baseQuestion(`Find renteprocent: r = (A/K)^(1/t)-1. K=${k}, A=${toComma(a, 2)}, t=${t}.`, r, `${Math.round(r * 100)}%`, 0.002);
    }
    const k = randInt(800, 3000);
    const r = pick([0.05, 0.1]);
    const t = pick([3, 4, 5]);
    const a = k * (1 + r) ** t;
    return baseQuestion(`Find tid: t = ln(A/K)/ln(1+r). K=${k}, r=${Math.round(r * 100)}%, A=${toComma(a, 2)}.`, t, String(t), 0.02);
  }

  const k = randInt(3000, 8000);
  const r = pick([0.06, 0.07, 0.09]);
  const t = pick([3, 4, 5]);
  const a = k * (1 + r) ** t;
  return baseQuestion(`Ekspert-rente: A = K*(1+r)^t. K=${k}, r=${Math.round(r * 100)}%, t=${t}. Find A (2 decimaler).`, a, toComma(a, 2), 0.08);
}

function classYear(classLevel) {
  const match = String(classLevel).match(/^(\d+)/);
  if (!match) return 8;
  return Math.min(9, Number(match[1]));
}

function classProfile(classLevel) {
  const year = classYear(classLevel);

  if (year === 0) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } };
  }
  if (year === 1) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 2, 2: 1, 3: 1, 4: 1, 5: 1 } };
  }
  if (year === 2) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 2, 2: 1, 3: 1, 4: 1, 5: 1 } };
  }
  if (year === 3) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 3, 2: 2, 3: 1, 4: 1, 5: 1 } };
  }
  if (year <= 5) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 3, 2: 3, 3: 2, 4: 1, 5: 1 } };
  }
  if (year <= 7) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 1 } };
  }
  if (year === 8) {
    return { gradeBias: 0, maxGradeByLevel: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2 } };
  }
  return { gradeBias: 0, maxGradeByLevel: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 } };
}

function refreshLevelAccessUI() {
  const maxLevel = maxAccessibleLevelForClass(state.studentClass);
  if (!els.modalLevelSelect) return;

  const options = Array.from(els.modalLevelSelect.options || []);
  options.forEach((opt) => {
    const level = Number(opt.value);
    const baseLabel = opt.dataset.baseLabel || opt.textContent.replace(" (låst for dit klassetrin)", "");
    opt.dataset.baseLabel = baseLabel;
    const locked = Number.isFinite(level) && level > maxLevel;
    opt.disabled = locked;
    opt.textContent = locked ? `${baseLabel} (låst for dit klassetrin)` : baseLabel;
  });

  const currentSelected = Number(els.modalLevelSelect.value);
  if (!Number.isInteger(currentSelected) || currentSelected > maxLevel) {
    els.modalLevelSelect.value = String(maxLevel);
  }
}

function adjustedGradeForClass(level, grade) {
  const profile = classProfile(state.studentClass);
  const bias = Number(profile.gradeBias) || 0;
  let adjusted = clampGrade(grade + bias);
  const maxForLevel = clampGrade(profile.maxGradeByLevel[level] || MAX_GRADE);
  adjusted = Math.min(adjusted, maxForLevel);
  return clampGrade(adjusted);
}

function generateQuestion(level, grade) {
  const questionGrade = adjustedGradeForClass(level, grade);

  if (level === 1) return level1Question(questionGrade);
  if (level === 2) return level2Question(questionGrade);
  if (level === 3) return level3Question(questionGrade);
  if (level === 4) return level4Question(questionGrade);
  return level5Question(questionGrade);
}

function createEmptyStats() {
  const levels = {};
  for (let level = 1; level <= 5; level += 1) {
    levels[level] = { answered: 0, correct: 0, wrong: 0, xp: 0 };
  }
  return { answered: 0, correct: 0, wrong: 0, levels };
}

function xpTargetForRank(rankNumber) {
  if (rankNumber <= 0) return 0;
  return 50 * rankNumber * (rankNumber + 5);
}

function rankFromXp(xp) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  const firstRankTarget = xpTargetForRank(1); // 300 XP

  if (safeXp < firstRankTarget) {
    return { number: 0, label: "På vej til Rank 1", className: "rank-d", nextTarget: firstRankTarget };
  }

  let number = 1;
  while (safeXp >= xpTargetForRank(number + 1)) {
    number += 1;
  }

  const nextTarget = xpTargetForRank(number + 1);
  let className = "rank-c";

  if (number >= 10) className = "rank-s";
  else if (number >= 7) className = "rank-a";
  else if (number >= 4) className = "rank-b";

  return { number, label: `Rank ${number}`, className, nextTarget };
}

function rewardForUnlockIndex(unlockIndex) {
  const safeIndex = Math.max(1, Math.floor(Number(unlockIndex) || 1));
  if (safeIndex % 2 === 1) {
    const oddIndex = Math.floor((safeIndex - 1) / 2);
    return xpRewardCycle[oddIndex % xpRewardCycle.length];
  }
  const evenIndex = Math.floor((safeIndex - 2) / 2);
  return pauseRewardCycle[evenIndex % pauseRewardCycle.length];
}

function grantXpToClass(classLevel, gainedXp) {
  const safeClass = normalizeClassLevel(classLevel);
  const safeGain = Math.max(0, Math.floor(Number(gainedXp) || 0));
  const previousXp = Number(state.xpByClass?.[safeClass] || 0);
  const nextXp = previousXp + safeGain;
  state.xpByClass[safeClass] = nextXp;
  if (safeClass === state.studentClass) {
    state.score = nextXp;
  }
  saveXp();
  maybeNotifyRewardReady(safeClass, previousXp, nextXp);
  return { previousXp, nextXp, gainedXp: safeGain };
}

function classBadgeList(classLevel) {
  const safeClass = normalizeClassLevel(classLevel);
  return normalizeBadgeList(state.streakBadgesByClass?.[safeClass]);
}

function unlockStreakBadgesForClass(classLevel, streakValue) {
  const safeClass = normalizeClassLevel(classLevel);
  const safeStreak = Math.max(0, Math.floor(Number(streakValue) || 0));
  const currentBadges = classBadgeList(safeClass);
  const currentSet = new Set(currentBadges);
  const unlockedNow = [];

  streakBadgeThresholds.forEach((threshold) => {
    if (safeStreak < threshold) return;
    if (currentSet.has(threshold)) return;
    currentSet.add(threshold);
    unlockedNow.push(threshold);
  });

  if (unlockedNow.length > 0) {
    state.streakBadgesByClass[safeClass] = Array.from(currentSet).sort((a, b) => a - b);
    saveStreakBadges();
  }

  return unlockedNow;
}

function rewardProgressDataForClass(classLevel) {
  const safeClass = normalizeClassLevel(classLevel);
  const xp = Number(state.xpByClass?.[safeClass] || 0);
  const rank = rankFromXp(xp);
  const currentRank = rank.number;
  const nextRewardRank = Math.max(5, Math.floor(currentRank / 5) * 5 + 5);
  const prevRewardRank = Math.max(0, nextRewardRank - 5);
  const prevRewardTarget = prevRewardRank > 0 ? xpTargetForRank(prevRewardRank) : 0;
  const nextRewardTarget = xpTargetForRank(nextRewardRank);
  const span = Math.max(1, nextRewardTarget - prevRewardTarget);
  const progress = Math.max(0, Math.min(100, ((xp - prevRewardTarget) / span) * 100));
  const xpRemaining = Math.max(0, nextRewardTarget - xp);
  const rewardsUnlocked = Math.floor(currentRank / 5);
  const claimedRewards = Math.min(rewardsUnlocked, getClaimedRewardCount(safeClass));
  const claimableRewards = Math.max(0, rewardsUnlocked - claimedRewards);
  const nextClaimRewardIndex = claimedRewards + 1;
  const nextClaimReward = claimableRewards > 0 ? rewardForUnlockIndex(nextClaimRewardIndex) : null;
  const nextRewardIndex = rewardsUnlocked + 1;
  const nextReward = rewardForUnlockIndex(nextRewardIndex);
  const lastReward = claimedRewards > 0 ? rewardForUnlockIndex(claimedRewards) : null;
  return {
    classLevel: safeClass,
    xp,
    rank,
    nextRewardRank,
    prevRewardRank,
    prevRewardTarget,
    nextRewardTarget,
    progress,
    xpRemaining,
    rewardsUnlocked,
    claimedRewards,
    claimableRewards,
    nextClaimRewardIndex,
    nextClaimReward,
    nextRewardIndex,
    nextReward,
    lastReward,
  };
}

function questionKey(level, question) {
  const textKey = String(question?.text || "").trim().replace(/\s+/g, " ");
  const answerKey = Number.isFinite(question?.answer) ? question.answer.toFixed(8) : String(question?.answer || "");
  return `L${level}|${textKey}|${answerKey}`;
}

function summaryHtml() {
  const stats = state.stats || createEmptyStats();
  const answered = stats.answered;
  const correct = stats.correct;
  const wrong = stats.wrong;
  const accuracy = answered > 0 ? (correct / answered) * 100 : 0;
  const rank = rankFromXp(state.score);
  const remainingXp = Math.max(0, rank.nextTarget - state.score);
  const nextRankText = rank.number === 0 ? "Rank 1" : `Rank ${rank.number + 1}`;

  const levelRows = [];
  for (let level = state.startLevel; level <= state.sessionMaxLevel; level += 1) {
    const s = stats.levels[level];
    if (!s || s.answered === 0) continue;
    levelRows.push(
      `<li>Level ${level}: ${s.correct}/${s.answered} rigtige (${s.xp} XP)</li>`
    );
  }

  const levelListHtml = levelRows.length > 0
    ? `<ul class="summary-levels">${levelRows.join("")}</ul>`
    : "";

  return `
    <div class="summary-head">
      <h3 class="summary-title">Opsummering</h3>
      <span class="rank-badge ${rank.className}">Rank ${rank.number}</span>
    </div>
    <div class="summary-grid">
      <div class="summary-item">
        <p class="summary-label">XP</p>
        <p class="summary-value">${state.score}</p>
      </div>
      <div class="summary-item">
        <p class="summary-label">Træfsikkerhed</p>
        <p class="summary-value">${accuracy.toFixed(0)}%</p>
      </div>
      <div class="summary-item">
        <p class="summary-label">Rigtige svar</p>
        <p class="summary-value">${correct}</p>
      </div>
      <div class="summary-item">
        <p class="summary-label">Forkerte svar</p>
        <p class="summary-value">${wrong}</p>
      </div>
      <div class="summary-item">
        <p class="summary-label">Næste rank</p>
        <p class="summary-value">${nextRankText} om ${remainingXp} XP</p>
      </div>
    </div>
    ${levelListHtml}
  `;
}

function rankProgressText() {
  const startRank = Number.isFinite(state.testStartRank) ? state.testStartRank : rankFromXp(state.score).number;
  const endRank = rankFromXp(state.score).number;
  const gained = endRank - startRank;

  if (gained > 1) return `Du rykkede ${gained} ranks op til Rank ${endRank}.`;
  if (gained === 1) return `Du rykkede op til Rank ${endRank}.`;
  if (endRank === 0) return "Du blev i samme rank (Rank 0).";
  return `Du blev i samme rank (Rank ${endRank}).`;
}

function formatClassPill(value) {
  const match = String(value).match(/^(\d+)/);
  return match ? `Klasse ${match[1]}.` : `Klasse ${value}`;
}

function renderTrophyPanel() {
  if (!els.trophyContent) return;
  const rows = availableClassLevels.map((classLevel) => {
    const classXp = Number(state.xpByClass?.[classLevel] || 0);
    const rank = rankFromXp(classXp);
    const rankText = rank.number === 0 ? "Rank 0" : `Rank ${rank.number}`;
    const isActive = classLevel === state.studentClass;
    return `
      <article class="class-rank-row${isActive ? " is-active" : ""}">
        <div class="class-rank-main">
          <div class="class-rank-class">${classLevel}${isActive ? " • Aktiv" : ""}</div>
          <div class="class-rank-xp">${classXp} XP</div>
        </div>
        <div class="class-rank-rank">${rankText}</div>
      </article>
    `;
  });
  els.trophyContent.innerHTML = rows.join("");
}

function renderTrophyRewardPanel() {
  if (!els.trophyClassSelect) return;
  const selectedClass = normalizeClassLevel(state.trophyClass || state.studentClass);
  state.trophyClass = selectedClass;
  els.trophyClassSelect.value = selectedClass;

  const rewardData = rewardProgressDataForClass(selectedClass);
  const rankText = rewardData.rank.number === 0 ? "Rank 0" : `Rank ${rewardData.rank.number}`;
  const progressText = `${Math.round(rewardData.progress)}%`;

  if (els.trophySelectedClass) els.trophySelectedClass.textContent = formatClassPill(selectedClass);
  if (els.trophySelectedRank) els.trophySelectedRank.textContent = rankText;
  if (els.trophySelectedXp) els.trophySelectedXp.textContent = `${rewardData.xp} XP`;
  if (els.trophyProgressPct) els.trophyProgressPct.textContent = progressText;
  if (els.trophyProgressFill) els.trophyProgressFill.style.width = progressText;
  const progressTrack = els.trophyProgressFill?.parentElement;
  if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(Math.round(rewardData.progress)));
  if (els.trophyNextReward) {
    if (rewardData.claimableRewards > 0 && rewardData.nextClaimReward) {
      els.trophyNextReward.textContent = `Klar til claim #${rewardData.nextClaimRewardIndex}: ${rewardData.nextClaimReward.label}`;
    } else {
      const rewardLabel = rewardData.nextReward?.label || "Belønning";
      els.trophyNextReward.textContent = `Næste belønning #${rewardData.nextRewardIndex}: ${rewardLabel}`;
    }
  }
  if (els.trophyNextRewardMeta) {
    const lastRewardText = rewardData.lastReward
      ? `Seneste: ${rewardData.lastReward.label} • `
      : "";
    if (rewardData.claimableRewards > 0) {
      els.trophyNextRewardMeta.textContent = `${lastRewardText}Låst op: ${rewardData.rewardsUnlocked} • Claimet: ${rewardData.claimedRewards} • Klar til claim: ${rewardData.claimableRewards}`;
    } else {
      els.trophyNextRewardMeta.textContent = `${lastRewardText}Låst op: ${rewardData.rewardsUnlocked} • Claimet: ${rewardData.claimedRewards} • Næste ved Rank ${rewardData.nextRewardRank} (${rewardData.nextRewardTarget} XP) • mangler ${rewardData.xpRemaining} XP`;
    }
  }
  if (els.trophyClaimBtn) {
    const hasClaim = rewardData.claimableRewards > 0;
    els.trophyClaimBtn.disabled = !hasClaim;
    els.trophyClaimBtn.textContent = hasClaim ? `Claim reward #${rewardData.nextClaimRewardIndex}` : "Ingen reward klar";
  }
  if (els.trophyClaimMeta) {
    const activeBoost = getActiveBoostForClass(selectedClass);
    const activePause = getActivePauseForClass(selectedClass);
    const activeBoostText = activeBoost
      ? ` • Aktiv: ${activeBoost.multiplier}x XP i ${formatDurationMs(activeBoost.expiresAt - Date.now())}`
      : "";
    const activePauseText = activePause
      ? ` • Aktiv pause: ${formatDurationMs(activePause.expiresAt - Date.now())}`
      : "";
    if (rewardData.claimableRewards > 0 && rewardData.nextClaimReward) {
      els.trophyClaimMeta.textContent = `Tryk claim for at få: ${rewardData.nextClaimReward.label}${activeBoostText}${activePauseText}`;
    } else {
      els.trophyClaimMeta.textContent = `Næste reward: ${rewardData.nextReward?.label || "Belønning"}${activeBoostText}${activePauseText}`;
    }
  }
}

function renderStreakBadges() {
  if (!els.streakBadgeList) return;
  const classLabel = formatClassPill(state.studentClass);
  if (els.streakBadgeTitle) {
    els.streakBadgeTitle.textContent = `Badges - ${classLabel}`;
  }

  const unlocked = new Set(classBadgeList(state.studentClass));
  const unlockedThresholds = streakBadgeThresholds.filter((threshold) => unlocked.has(threshold));
  if (unlockedThresholds.length === 0) {
    els.streakBadgeList.innerHTML = "";
    return;
  }

  const badges = unlockedThresholds.map((threshold) => {
    const meta = streakBadgeMeta[threshold] || { label: "Badge", color: "#7f8ea6" };
    const safeColor = typeof meta.color === "string" ? meta.color : "#7f8ea6";
    return `
      <div class="streak-badge-item unlocked">
        <span class="badge-shield" style="--shield-color:${safeColor}" aria-hidden="true">🛡</span>
        <div class="streak-badge-copy">
          <strong>${meta.label}</strong>
          <span>Kræver streak ${threshold}</span>
        </div>
      </div>
    `;
  });
  els.streakBadgeList.innerHTML = badges.join("");
}

function renderStatus() {
  const rank = rankFromXp(state.score);
  const rankText = rank.number === 0 ? "Rank 0" : `Rank ${rank.number}`;
  const classAccuracy = getCurrentClassAccuracyEntry();
  const classAccuracyText = classAccuracy.answered > 0
    ? `Rigtige svar: ${getCurrentClassAccuracyPercent()}%`
    : "Rigtige svar: -";
  if (!state.gameStarted) {
    const pills = [
      "Ikke startet",
      "Vælg level i popup",
      "Sværhed: G2 (Let+) ved start",
      formatClassPill(state.studentClass),
      classAccuracyText,
      `XP: ${state.score} • ${rankText}`,
      "Spørgsmål: 0/20",
    ];
    els.status.innerHTML = pills.map((txt) => `<div class="pill">${txt}</div>`).join("");
    renderStreakBadges();
    renderTrophyPanel();
    renderTrophyRewardPanel();
    renderRewardTimerBadges();
    return;
  }

  const pills = [
    `Level ${state.level}: ${levelNames[state.level]}`,
    `Sværhed: G${state.grade} (${gradeNames[state.grade]})`,
    formatClassPill(state.studentClass),
    classAccuracyText,
    `XP: ${state.score} • ${rankText}`,
    `Streak: ${state.streak}`,
    `Spørgsmål: ${Math.min(state.questionNumber + 1, 20)}/20`,
  ];
  els.status.innerHTML = pills.map((txt) => `<div class="pill">${txt}</div>`).join("");
  renderStreakBadges();
  renderTrophyPanel();
  renderTrophyRewardPanel();
  renderRewardTimerBadges();
}

function renderQuestion() {
  if (!state.gameStarted) {
    els.title.textContent = "Vælg level";
    els.text.textContent = "Tryk på “Prøv igen” eller “Vælg level” for at starte.";
    if (els.summary) {
      els.summary.classList.remove("show");
      els.summary.innerHTML = "";
    }
    els.answerForm.style.display = "none";
    return;
  }

  if (state.finished) {
    els.title.textContent = "Test færdig";
    els.text.textContent = `Godt arbejde. ${rankProgressText()}`;
    if (els.summary) {
      els.summary.innerHTML = summaryHtml();
      els.summary.classList.add("show");
    }
    els.answerForm.style.display = "none";
    return;
  }

  if (!state.currentQuestion) {
    state.currentQuestion = generateUniqueQuestion(state.level, state.grade);
  }

  if (els.summary) {
    els.summary.classList.remove("show");
    els.summary.innerHTML = "";
  }
  els.title.textContent = `Level ${state.level} - ${levelNames[state.level]}`;
  els.text.textContent = state.currentQuestion.text;
}

function addHistory(line) {
  state.history.unshift(line);
  state.history = state.history.slice(0, 70);
  if (els.history) {
    els.history.innerHTML = state.history.map((item) => `<li>${item}</li>`).join("");
  }
}

function showResultPopup(isCorrect, message) {
  if (popupTimer) clearTimeout(popupTimer);
  els.resultPopup.className = `result-popup ${isCorrect ? "ok" : "bad"} show`;
  els.popupTitle.textContent = isCorrect ? "Korrekt svar" : "Ikke korrekt";
  els.popupText.textContent = message;
  popupTimer = setTimeout(() => {
    els.resultPopup.classList.remove("show");
  }, 1700);
}

function badgeShieldHtml(threshold) {
  const safeThreshold = Math.max(0, Math.floor(Number(threshold) || 0));
  const meta = streakBadgeMeta[safeThreshold] || { label: `Streak ${safeThreshold}`, color: "#7f8ea6" };
  const safeColor = typeof meta.color === "string" ? meta.color : "#7f8ea6";
  return `
    <article class="badge-popup-item">
      <div class="badge-popup-shield" style="--shield-color:${safeColor}">
        <span>${safeThreshold}</span>
      </div>
      <div class="badge-popup-copy">
        <strong>${meta.label}</strong>
        <span>Streak ${safeThreshold}</span>
      </div>
    </article>
  `;
}

function showBadgeUnlockPopup(unlockedThresholds) {
  if (!els.badgePopup || !els.badgePopupList) return;
  const thresholds = Array.isArray(unlockedThresholds) ? unlockedThresholds : [];
  if (thresholds.length === 0) return;

  if (badgePopupTimer) clearTimeout(badgePopupTimer);

  const classLabel = formatClassPill(state.studentClass);
  if (els.badgePopupTitle) {
    els.badgePopupTitle.textContent = `Nyt badge - ${classLabel}`;
  }
  els.badgePopupList.innerHTML = thresholds.map((threshold) => badgeShieldHtml(threshold)).join("");
  els.badgePopup.classList.add("show");

  badgePopupTimer = setTimeout(() => {
    els.badgePopup?.classList.remove("show");
  }, 2800);
}

function maybeNotifyRewardReady(classLevel, oldXp, newXp) {
  const safeClass = normalizeClassLevel(classLevel);
  const oldUnlocked = Math.floor(rankFromXp(oldXp).number / 5);
  const newUnlocked = Math.floor(rankFromXp(newXp).number / 5);
  if (newUnlocked <= oldUnlocked) return;

  const claimed = getClaimedRewardCount(safeClass);
  const notified = getNotifiedRewardCount(safeClass);
  if (newUnlocked <= Math.max(claimed, notified)) return;

  state.rewardNotifiedByClass[safeClass] = newUnlocked;
  saveRewardNotified();
  showResultPopup(true, "Ny reward klar i pokalen. Gå ind og claim den.");
}

function claimRewardForSelectedClass() {
  const selectedClass = normalizeClassLevel(state.trophyClass || state.studentClass);
  const rewardData = rewardProgressDataForClass(selectedClass);
  if (rewardData.claimableRewards <= 0 || !rewardData.nextClaimReward) {
    if (els.trophyClaimMeta) els.trophyClaimMeta.textContent = "Ingen reward klar endnu.";
    return;
  }

  const nextClaimCount = rewardData.claimedRewards + 1;
  state.rewardClaimsByClass[selectedClass] = nextClaimCount;
  if (getNotifiedRewardCount(selectedClass) < nextClaimCount) {
    state.rewardNotifiedByClass[selectedClass] = nextClaimCount;
    saveRewardNotified();
  }
  saveRewardClaims();

  const classLabel = formatClassPill(selectedClass);
  const claimedReward = rewardData.nextClaimReward;
  const rewardLabel = claimedReward.label;
  let popupMessage = `Reward claimet: ${rewardLabel}`;

  if (claimedReward.type === "xp") {
    const durationMs = Math.max(1, Number(claimedReward.durationMin) || 0) * 60 * 1000;
    const multiplier = Math.max(2, Number(claimedReward.multiplier) || 2);
    state.rewardBoostsByClass[selectedClass] = {
      multiplier,
      expiresAt: Date.now() + durationMs,
      label: rewardLabel,
    };
    saveRewardBoosts();
    popupMessage = `Boost aktiv: ${rewardLabel}`;
  } else if (claimedReward.type === "pause") {
    const durationMatch = String(rewardLabel).match(/(\d+)\s*min/iu);
    const durationMin = Math.max(1, Number(durationMatch?.[1]) || 10);
    const durationMs = durationMin * 60 * 1000;
    state.rewardPausesByClass[selectedClass] = {
      expiresAt: Date.now() + durationMs,
      label: rewardLabel,
    };
    saveRewardPauses();
    popupMessage = `Pause aktiv: ${rewardLabel}`;
  }

  showResultPopup(true, popupMessage);
  addHistory(`${classLabel}: Reward claimet (#${nextClaimCount}) - ${rewardLabel}.`);
  renderRewardTimerBadges();
  renderTrophyRewardPanel();
}

function redeemTrophyCode(ev) {
  ev.preventDefault();
  if (!els.trophyCodeInput) return;
  const typedCode = String(els.trophyCodeInput.value || "").trim();
  const normalizedCode = typedCode.toLowerCase();
  const selectedClass = normalizeClassLevel(state.trophyClass || state.studentClass);

  if (!typedCode) {
    if (els.trophyCodeMeta) els.trophyCodeMeta.textContent = "Skriv en kode først.";
    return;
  }

  if (normalizedCode === "fjern") {
    state.rewardBoostsByClass = {};
    state.rewardPausesByClass = {};
    saveRewardBoosts();
    saveRewardPauses();
    renderRewardTimerBadges();
    renderTrophyRewardPanel();
    if (els.trophyCodeMeta) els.trophyCodeMeta.textContent = "Alle aktive reward-effekter og timere er fjernet.";
    els.trophyCodeInput.value = "";
    addHistory("Alle aktive reward-effekter og timere blev fjernet via kode.");
    showResultPopup(true, "Alle reward-effekter og timere er fjernet.");
    return;
  }

  if (normalizedCode !== "frugt") {
    if (els.trophyCodeMeta) els.trophyCodeMeta.textContent = "Ugyldig kode.";
    showResultPopup(false, "Ugyldig kode.");
    return;
  }

  const currentXp = Number(state.xpByClass?.[selectedClass] || 0);
  const currentRank = rankFromXp(currentXp).number;
  const nextRankTarget = xpTargetForRank(currentRank + 1);
  const xpNeeded = Math.max(1, nextRankTarget - currentXp);
  const grant = grantXpToClass(selectedClass, xpNeeded);
  const afterRank = rankFromXp(grant.nextXp).number;
  const classLabel = formatClassPill(selectedClass);

  if (els.trophyCodeMeta) {
    els.trophyCodeMeta.textContent = `Kode indløst: +${grant.gainedXp} XP (${classLabel}).`;
  }
  els.trophyCodeInput.value = "";

  addHistory(`${classLabel}: Kode "Frugt" indløst (+${grant.gainedXp} XP, Rank ${currentRank} -> ${afterRank}).`);
  showResultPopup(true, `${classLabel}: +${grant.gainedXp} XP via kode.`);
  renderTrophyPanel();
  renderTrophyRewardPanel();
  renderStatus();
}

function updateGradeOnResult(correct) {
  if (correct) {
    setCurrentClassStreak(state.streak + 1);
    if (state.streak % 2 === 0 && state.grade < MAX_GRADE) state.grade += 1;
    return;
  }

  setCurrentClassStreak(0);
  if (state.grade > 1) state.grade -= 1;
}

function nextQuestionOrLevel() {
  state.questionNumber += 1;
  if (state.questionNumber >= 20) {
    if (state.level >= state.sessionMaxLevel) {
      state.finished = true;
      return;
    }
    state.level += 1;
    state.questionNumber = 0;
    state.grade = 2;
    addHistory(`Nyt level: Level ${state.level} (${levelNames[state.level]}). Sværhed nulstillet til G2.`);
  }
}

function generateUniqueQuestion(level, grade) {
  let fallback = generateQuestion(level, grade);
  for (let tries = 0; tries < 320; tries += 1) {
    const q = tries === 0 ? fallback : generateQuestion(level, grade);
    const key = questionKey(level, q);
    if (!state.usedQuestionKeys.has(key)) {
      state.usedQuestionKeys.add(key);
      return q;
    }
    fallback = q;
  }

  // Emergency fallback if generator pool is exhausted for a very narrow class/level setup.
  const nonce = Math.floor(Math.random() * 1000000);
  const fallbackKey = `${questionKey(level, fallback)}|v${nonce}`;
  state.usedQuestionKeys.add(fallbackKey);
  return { ...fallback, text: `${fallback.text}  (${nonce})` };
}

function submitAnswer(ev) {
  ev.preventDefault();
  if (state.finished || !state.currentQuestion) return;

  const parsed = parseMathInput(els.answerInput.value);
  if (!Number.isFinite(parsed)) {
    els.feedback.textContent = "Skriv et gyldigt tal, brøk (fx 3/4) eller procent (fx 25%).";
    els.feedback.className = "feedback bad";
    return;
  }

  const wasCorrect = near(parsed, state.currentQuestion.answer, state.currentQuestion.tolerance);
  const oldGrade = state.grade;
  const askedLevel = state.level;
  let gainedXp = 0;
  recordClassAnswer(wasCorrect);

  if (wasCorrect) {
    const baseXp = xpByGrade[state.grade];
    const multiplier = getCurrentClassXpMultiplier();
    const xp = Math.max(1, Math.floor(baseXp * multiplier));
    gainedXp = xp;
    const previousXp = state.score;
    setCurrentClassXp(previousXp + xp);
    saveXp();
    maybeNotifyRewardReady(state.studentClass, previousXp, state.score);
    els.feedback.textContent = multiplier > 1
      ? `Korrekt. +${xp} XP (${multiplier}x boost).`
      : `Korrekt. +${xp} XP.`;
    els.feedback.className = "feedback ok";
    addHistory(`Q${state.questionNumber + 1} L${state.level} G${oldGrade}: ✅ (+${xp} XP${multiplier > 1 ? `, ${multiplier}x` : ""})`);

    if (state.stats) {
      state.stats.answered += 1;
      state.stats.correct += 1;
      state.stats.levels[askedLevel].answered += 1;
      state.stats.levels[askedLevel].correct += 1;
      state.stats.levels[askedLevel].xp += xp;
    }
  } else {
    els.feedback.textContent = `Ikke korrekt. Rigtigt svar: ${state.currentQuestion.solutionText}`;
    els.feedback.className = "feedback bad";
    showResultPopup(false, `Rigtigt svar: ${state.currentQuestion.solutionText}`);
    addHistory(`Q${state.questionNumber + 1} L${state.level} G${oldGrade}: ❌ (rigtigt: ${state.currentQuestion.solutionText})`);

    if (state.stats) {
      state.stats.answered += 1;
      state.stats.wrong += 1;
      state.stats.levels[askedLevel].answered += 1;
      state.stats.levels[askedLevel].wrong += 1;
    }
  }

  updateGradeOnResult(wasCorrect);
  if (wasCorrect) {
    const unlockedBadges = unlockStreakBadgesForClass(state.studentClass, state.streak);
    let popupMessage = `+${gainedXp} XP`;
    const multiplier = getCurrentClassXpMultiplier();
    if (multiplier > 1) popupMessage = `${popupMessage} (${multiplier}x boost)`;
    if (unlockedBadges.length > 0) {
      const labels = unlockedBadges
        .map((threshold) => `${(streakBadgeMeta[threshold] || { label: `Streak ${threshold}` }).label}`)
        .join(", ");
      showBadgeUnlockPopup(unlockedBadges);
      addHistory(`${formatClassPill(state.studentClass)}: Badge låst op - ${labels}.`);
    }
    showResultPopup(true, popupMessage);
  }
  nextQuestionOrLevel();
  if (state.finished) {
    const progressText = rankProgressText();
    addHistory(`Test færdig: ${progressText} (${state.score} XP).`);
    showResultPopup(true, progressText);
  }
  state.currentQuestion = state.finished ? null : generateUniqueQuestion(state.level, state.grade);
  els.answerInput.value = "";
  renderStatus();
  renderQuestion();
}

function newGame(startLevel = selectedLevel()) {
  const maxLevel = maxAccessibleLevelForClass(state.studentClass);
  const safeStartLevel = Math.max(1, Math.min(maxLevel, startLevel));

  state.sessionMaxLevel = maxLevel;
  state.level = safeStartLevel;
  state.startLevel = safeStartLevel;
  state.testStartRank = rankFromXp(state.score).number;
  state.questionNumber = 0;
  state.grade = clampGrade(2);
  state.streak = getCurrentClassStreak();
  state.usedQuestionKeys = new Set();
  state.currentQuestion = generateUniqueQuestion(safeStartLevel, 2);
  state.history = [];
  state.stats = createEmptyStats();
  state.finished = false;
  state.gameStarted = true;

  els.feedback.textContent = "";
  els.feedback.className = "feedback";
  closeStartModal();
  renderStatus();
  renderQuestion();
  els.answerInput.focus();
}

els.answerForm.addEventListener("submit", submitAnswer);
els.newGameBtn.addEventListener("click", openStartModal);
els.pickLevelBtn.addEventListener("click", openStartModal);
els.startLevelBtn.addEventListener("click", () => {
  newGame(selectedLevel());
});
els.motionSlider?.addEventListener("input", (ev) => {
  const next = Number(ev.target.value);
  if (!Number.isFinite(next)) return;
  applyMotionIntensity(next);
});
els.settingsGearBtn?.addEventListener("click", openSettingsModal);
els.settingsCloseBtn?.addEventListener("click", closeSettingsModal);
els.settingsModal?.addEventListener("click", (ev) => {
  if (ev.target === els.settingsModal) closeSettingsModal();
});
els.trophyBtn?.addEventListener("click", openTrophyModal);
els.trophyCloseBtn?.addEventListener("click", closeTrophyModal);
els.trophyModal?.addEventListener("click", (ev) => {
  if (ev.target === els.trophyModal) closeTrophyModal();
});
els.trophyClassSelect?.addEventListener("change", (ev) => {
  state.trophyClass = normalizeClassLevel(ev.target.value);
  renderTrophyRewardPanel();
});
els.trophyCodeForm?.addEventListener("submit", redeemTrophyCode);
els.trophyClaimBtn?.addEventListener("click", claimRewardForSelectedClass);
els.themeSelect?.addEventListener("change", (ev) => {
  applyTheme(ev.target.value);
});
els.brightnessSlider?.addEventListener("input", (ev) => {
  const next = Number(ev.target.value);
  if (!Number.isFinite(next)) return;
  applyBrightness(next);
});
els.classSelect?.addEventListener("change", (ev) => {
  applyClassLevel(ev.target.value);
});

openStartModal();
initTheme();
initBrightness();
initMotionIntensity();
initXp();
initAccuracy();
initStreak();
initStreakBadges();
initRewardClaims();
initRewardNotified();
initRewardBoosts();
initRewardPauses();
initClassLevel();
startBoostTicker();
renderTrophyPanel();
renderTrophyRewardPanel();
renderStatus();
renderQuestion();
