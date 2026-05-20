const form = document.getElementById('planner-form');
const output = document.getElementById('output');
const templateList = document.getElementById('template-list');
const saveTemplateBtn = document.getElementById('save-template');
const loadTemplateBtn = document.getElementById('load-template');
const downloadBtn = document.getElementById('download-markdown');
const printBtn = document.getElementById('print-plan');
const plannerShell = document.getElementById('planner-shell');
const authPanel = document.getElementById('auth-panel');
const plannerLogoutBtn = document.getElementById('planner-logout');
const jumpSavedWeekBtn = document.getElementById('jump-saved-week');
const savedBrowserPanel = document.getElementById('saved-browser-panel');
const savedWeekPicker = document.getElementById('saved-week-picker');
const savedWeekList = document.getElementById('saved-week-list');
const refreshSavedWeekBtn = document.getElementById('refresh-saved-week');
const loadSavedWeekPlanBtn = document.getElementById('load-saved-week-plan');
const savedWeekStatus = document.getElementById('saved-week-status');
const toastContainer = document.getElementById('toast-container');
const lessonSlotsContainer = document.getElementById('lesson-slots');
const mergeBreakPanel = document.getElementById('merge-break-panel');
const allowMergedBreaksInput = form.elements.namedItem('allowMergedBreaks');
const mergeBreakMinutesInput = form.elements.namedItem('mergeBreakMinutes');
const brightnessInput = document.getElementById('ui-brightness');
const contrastInput = document.getElementById('ui-contrast');
const textScaleInput = document.getElementById('ui-text-scale');
const brightnessValue = document.getElementById('ui-brightness-value');
const contrastValue = document.getElementById('ui-contrast-value');
const textScaleValue = document.getElementById('ui-text-scale-value');
const authUsernameInput = document.getElementById('auth-username');
const authPasswordInput = document.getElementById('auth-password');
const authRegisterBtn = document.getElementById('auth-register');
const authLoginBtn = document.getElementById('auth-login');
const authStatus = document.getElementById('auth-status');

const STORAGE_KEY = 'laererplan_templates_v1';
const UI_SETTINGS_KEY = 'laererplan_ui_settings_v1';
const SAVED_PLANS_KEY = 'laererplan_saved_plans_v1';
const USERS_KEY = 'laererplan_users_v1';
let currentPlanMarkdown = '';
let currentPlanObject = null;
let currentSavedPlanName = '';
let currentSavedLessonClass = '';
let toastCounter = 0;
let currentUser = null;

const dayNames = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag'];
const dayOffsets = {
  Mandag: 0,
  Tirsdag: 1,
  Onsdag: 2,
  Torsdag: 3,
  Fredag: 4
};

const subjectActivities = {
  Dansk: {
    warmup: 'Læse-start: 8 minutter stillelæsning med makkeropsamling.',
    core: 'Skriv og del: eleverne producerer kort tekst og giver peer-feedback.',
    exit: 'Exit-ticket: Skriv én ting du lærte, og ét spørgsmål du stadig har.'
  },
  Matematik: {
    warmup: 'Talstart: 3 hurtige opgaver på tavlen med fælles metodevalg.',
    core: 'Løsningsværksted: elever arbejder i par med trinvis problemløsning.',
    exit: 'Exit-ticket: Vis fremgangsmåde på én opgave, ikke kun svaret.'
  },
  Engelsk: {
    warmup: 'Speak-up: 2 minutters mundtlig opvarmning i faste sætninger.',
    core: 'Ordforråd + mini-dialoger med tydelige sprogmål.',
    exit: 'Exit-ticket: én ny sætning skrevet korrekt med dagens ord.'
  },
  'Natur/Teknologi': {
    warmup: 'Hypotese-start: elever gætter udfald og begrunder kort.',
    core: 'Undersøgelse i grupper med observation og dataindsamling.',
    exit: 'Exit-ticket: Hvad viser data, og hvad undrer dig stadig?'
  },
  Historie: {
    warmup: 'Tidslinje-start: placer begivenheder og begrund rækkefølge.',
    core: 'Kildearbejde i grupper med fokus på afsender og troværdighed.',
    exit: 'Exit-ticket: Hvilken kilde var mest brugbar og hvorfor?'
  }
};

const thirdGradeCreativeActivities = [
  'Illustration: tegn en central scene med fokus på følelser.',
  'Collage-opgave: lav baggrund og figurer, der passer til handlingen.',
  'Meddigtning: skriv en ny fortsættelse med sætningsstartere.',
  'Makkeroplæsning: øv samme tekststykke flere gange med tydelig stemme.',
  'Personkarakteristik: beskriv hovedpersonens ydre og indre.'
];

const standardLessonVariations = {
  intro: [
    'Fælles opstart: kort aktivering af forkundskaber fra sidste time.',
    'Makkerstart: del én ting I allerede ved om emnet.',
    'Mini-quiz: 3 hurtige spørgsmål til ugens fokus.',
    'Eksempelstart: læreren viser en model-opgave og tænker højt.',
    'Samtalestart: hvad bliver let, og hvad bliver svært i dag?'
  ],
  practice: [
    'Arbejdsstationer: eleverne løser opgaver i små trin med skift undervejs.',
    'Pararbejde: løsning + forklaring af metode til makker.',
    'Guidet fællesopgave efterfulgt af selvstændig træning.',
    'Problemløsning i grupper med tydelige roller (læser, skriver, forklarer).',
    'Selvstændig opgave med checkpunkter og kort lærer-feedback.'
  ],
  reflection: [
    'Opsamling i plenum med to eleveksempler på gode løsninger.',
    'Mini-refleksion: skriv hvad der virkede bedst i din arbejdsproces.',
    'Kammeratrespons: giv én konkret styrke og ét forbedringspunkt.',
    'Fælles fejlfindingsrunde med fokus på læring, ikke kun facit.',
    'Exit-runde: hver elev nævner én strategi de vil bruge igen.'
  ]
};

const defaultFastFinisherIdeas = [
  'Lav en kort forklaring af dagens opgave, så en klassekammerat kan forstå den.',
  'Lav 2 nye opgaver om emnet og skriv facit.',
  'Find et eksempel fra hverdagen, hvor emnet bruges, og skriv 3-4 sætninger om det.',
  'Udvid din løsning med en ekstra begrundelse eller et alternativt svar.',
  'Lav en lille makker-quiz med 3 spørgsmål fra timen.'
];

const thirdGradeFastFinisherIdeas = [
  'Tegn en ekstra scene, som kunne passe ind i historien.',
  'Skriv en ny slutning på 4-6 sætninger med sætningsstartere.',
  'Lav et mini-ordkort med 5 svære ord fra teksten og forklar dem.',
  'Øv højtlæsning af et afsnit og markér pauser med blyant.',
  'Skriv et kort brev fra hovedpersonen til en ven.'
];

const thirdGradeOpenings = [
  'Billedstart: se forsiden og gæt handlingen i fællesskab.',
  'Lytte-start: kort højtlæsning med fokusord på tavlen.',
  'Samtalestart: hvad ved vi allerede om hovedpersonen?',
  'Hurtig recap i makkerpar: hvad skete der sidst?',
  'Følelsesstart: vælg et ord for stemningen og begrund.'
];

const thirdGradeWritingTasks = [
  'Tænkeskrivning: 8-10 min. om en vigtig scene med støtteord.',
  'Skriv en kort dagbogstekst fra hovedpersonens synsvinkel.',
  'Lav en billedtekst til tre udvalgte illustrationer.',
  'Skriv en samtale mellem to personer fra historien.',
  'Genfortæl handlingen i 6-8 sætninger i rigtig rækkefølge.'
];

const thirdGradeClosures = [
  'Opsamling: 2 elever deler, og klassen giver positiv respons.',
  'Exit-spørgsmål: Hvad lærte du om personen i dag?',
  'Makkerdeling: læs én sætning højt for din makker.',
  'Tommelfinger-tjek: hvor sikker føler du dig i dagens mål?',
  'Kort klassesnak: hvad vil vi arbejde videre med næste gang?'
];

function pickVariation(list, lessonNumber) {
  return list[(lessonNumber - 1) % list.length];
}

function makeDefaultMainTask(topic, subject, lessonNumber) {
  const formats = [
    `Arbejd med "${topic}" gennem en fælles ${subject}-opgave og en selvstændig opfølgning.`,
    `Løs en praksisnær opgave i "${topic}" og forklar din metode skriftligt.`,
    `Byg videre på "${topic}" i makkerpar med fokus på tydelig faglig begrundelse.`,
    `Løs en åben opgave om "${topic}" og vælg selv strategi.`,
    `Anvend "${topic}" i en kort produktopgave, som samles op i klassen.`
  ];
  return pickVariation(formats, lessonNumber);
}

function makeDefaultFastFinisherTasks(topic, lessonNumber) {
  const start = (lessonNumber - 1) % defaultFastFinisherIdeas.length;
  return Array.from({ length: 3 }, (_, index) => {
    const idea = defaultFastFinisherIdeas[(start + index) % defaultFastFinisherIdeas.length];
    return idea.replace('emnet', `"${topic}"`);
  });
}

const teachingStyles = {
  standard: {
    name: 'Standard',
    buildStructure(data, lessonNumber, subjectPack) {
      return [
        subjectPack.warmup,
        pickVariation(standardLessonVariations.intro, lessonNumber),
        subjectPack.core,
        pickVariation(standardLessonVariations.practice, lessonNumber),
        subjectPack.exit,
        pickVariation(standardLessonVariations.reflection, lessonNumber)
      ];
    },
    makeMainTask(topic, subject, lessonNumber) {
      return makeDefaultMainTask(topic, subject, lessonNumber);
    },
    makeFastFinisherTasks(topic, lessonNumber) {
      return makeDefaultFastFinisherTasks(topic, lessonNumber);
    },
    makeEvaluationRubric(goals) {
      return makeDefaultEvaluationRubric(goals);
    },
    makeParentLetter(data, goals) {
      return makeDefaultParentLetter(data, goals);
    }
  },
  thirdGradeStorybook: {
    name: '3. klasse billedbog-stil',
    buildStructure(data, lessonNumber) {
      const creative = thirdGradeCreativeActivities[(lessonNumber - 1) % thirdGradeCreativeActivities.length];
      return [
        pickVariation(thirdGradeOpenings, lessonNumber),
        `Højtlæsning med stop undervejs i "${data.topic}" og korte spørgsmål.`,
        'Klassesnak: Hvad føler hovedpersonen? Hvad i teksten viser det?',
        `${pickVariation(thirdGradeWritingTasks, lessonNumber)}`,
        `${creative}`,
        pickVariation(thirdGradeClosures, lessonNumber)
      ];
    },
    makeMainTask(topic, subject, lessonNumber) {
      const tasks = [
        `Skriv 6-8 sætninger om "${topic}" med fokus på handling og følelser.`,
        `Lav en personbeskrivelse fra "${topic}" med både ydre og indre træk.`,
        `Genfortæl "${topic}" i rækkefølge med start, midte og slutning.`,
        `Skriv en kort dialog mellem to personer fra "${topic}".`,
        `Tegn og skriv: kombiner illustration og forklarende tekst om "${topic}".`
      ];
      return pickVariation(tasks, lessonNumber);
    },
    makeFastFinisherTasks(topic, lessonNumber) {
      const start = (lessonNumber - 1) % thirdGradeFastFinisherIdeas.length;
      return Array.from({ length: 3 }, (_, index) => {
        const idea = thirdGradeFastFinisherIdeas[(start + index) % thirdGradeFastFinisherIdeas.length];
        return idea.replace('historien', `"${topic}"`);
      });
    },
    makeEvaluationRubric(goals, topic) {
      const defaultGoal = `arbejde med ${topic.toLowerCase()}`;
      const g1 = goals[0] || defaultGoal;
      const g2 = goals[1] || g1;
      return [
        `Begynder: Eleven kan med støtte fortælle om ${g1.toLowerCase()}.`,
        `På vej: Eleven kan selv forklare handlingen og nævne følelser knyttet til ${g1.toLowerCase()}.`,
        `Sikker: Eleven kan genfortælle, begrunde og perspektivere ${g2.toLowerCase()} med egne ord.`
      ];
    },
    makeParentLetter(data, goals) {
      const goalList = (goals.length ? goals : ['Eleverne øver læsning, samtale og kreativ formidling.'])
        .map((goal) => `- ${goal}`)
        .join('\n');
      return `Kære forældre\n\nI denne uge arbejder ${data.grade} i ${data.subject} med billedbogsforløbet "${data.topic}". Vi læser højt, taler om hovedpersonens følelser og skriver korte tekster med tydelige rammer.\n\nMål for ugen:\n${goalList}\n\nDer er også ekstra opgaveforslag til elever, der bliver hurtigt færdige, så de kan bygge videre på historien. I må meget gerne tale med jeres barn om historien hjemme: Hvad skete der? Hvordan havde personen det? Hvad tror I sker bagefter?\n\nVenlig hilsen\nLæreren`;
    }
  }
};

function showToast(message, type = 'info', duration = 3200) {
  if (!toastContainer) {
    return;
  }
  const toast = document.createElement('div');
  const toastId = `toast-${Date.now()}-${toastCounter}`;
  toastCounter += 1;
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.id = toastId;

  const msg = document.createElement('p');
  msg.className = 'toast__message';
  msg.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast__close';
  closeBtn.setAttribute('aria-label', 'Luk notifikation');
  closeBtn.textContent = 'x';

  const remove = () => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  };

  closeBtn.addEventListener('click', remove);
  toast.append(msg, closeBtn);
  toastContainer.appendChild(toast);
  window.setTimeout(remove, duration);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeUsername(value) {
  return (value || '').trim().toLowerCase();
}

function readStoredJson(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed ?? fallback;
  } catch (error) {
    return fallback;
  }
}

function getUsers() {
  return readStoredJson(USERS_KEY, {});
}

function setUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function makeScopedKey(baseKey) {
  if (!currentUser) {
    return null;
  }
  return `${baseKey}_${currentUser}`;
}

function setPlannerLocked(isLocked) {
  if (plannerShell) {
    plannerShell.hidden = isLocked;
  }
}

function updateAuthUi() {
  const loggedIn = Boolean(currentUser);
  setPlannerLocked(!loggedIn);
  if (authPanel) {
    authPanel.hidden = loggedIn;
  }
  if (authStatus) {
    authStatus.textContent = loggedIn
      ? `Logget ind som: ${currentUser}`
      : 'Ikke logget ind.';
  }
  if (plannerLogoutBtn) {
    plannerLogoutBtn.hidden = !loggedIn;
  }
}

function clearAuthInputs() {
  if (authPasswordInput) {
    authPasswordInput.value = '';
  }
}

function applyCurrentUserData() {
  refreshTemplateList();
  refreshSavedWeekBrowser();
  const userSettings = getSavedUiSettings() || {
    brightness: 100,
    contrast: 100,
    textScale: 100
  };
  applyUiSettings(userSettings);
}

function loginUser(username) {
  currentUser = username;
  if (authUsernameInput) {
    authUsernameInput.value = username;
  }
  updateAuthUi();
  applyCurrentUserData();
  clearAuthInputs();
}

function logoutUser() {
  currentUser = null;
  currentPlanObject = null;
  currentPlanMarkdown = '';
  currentSavedPlanName = '';
  currentSavedLessonClass = '';
  if (authUsernameInput) {
    authUsernameInput.value = '';
  }
  updateAuthUi();
  refreshTemplateList();
  refreshSavedWeekBrowser();
  clearAuthInputs();
}

function getTemplates() {
  const scopedKey = makeScopedKey(STORAGE_KEY);
  if (!scopedKey) {
    return [];
  }
  try {
    return JSON.parse(localStorage.getItem(scopedKey)) || [];
  } catch (error) {
    return [];
  }
}

function setTemplates(templates) {
  const scopedKey = makeScopedKey(STORAGE_KEY);
  if (!scopedKey) {
    return;
  }
  localStorage.setItem(scopedKey, JSON.stringify(templates));
}

function getSavedPlans() {
  const scopedKey = makeScopedKey(SAVED_PLANS_KEY);
  if (!scopedKey) {
    return [];
  }
  const plans = readStoredJson(scopedKey, []);
  return Array.isArray(plans) ? plans : [];
}

function setSavedPlans(plans) {
  const scopedKey = makeScopedKey(SAVED_PLANS_KEY);
  if (!scopedKey) {
    return;
  }
  localStorage.setItem(scopedKey, JSON.stringify(plans));
}

function getSavedUiSettings() {
  const scopedKey = makeScopedKey(UI_SETTINGS_KEY);
  if (!scopedKey) {
    return null;
  }
  try {
    const parsed = JSON.parse(localStorage.getItem(scopedKey));
    if (!parsed) {
      return null;
    }
    return {
      brightness: clamp(Number(parsed.brightness) || 100, 70, 130),
      contrast: clamp(Number(parsed.contrast) || 100, 80, 130),
      textScale: clamp(Number(parsed.textScale) || 100, 90, 120)
    };
  } catch (error) {
    return null;
  }
}

function saveUiSettings(settings) {
  const scopedKey = makeScopedKey(UI_SETTINGS_KEY);
  if (!scopedKey) {
    return;
  }
  localStorage.setItem(scopedKey, JSON.stringify(settings));
}

function readUiSettingsFromInputs() {
  return {
    brightness: clamp(Number(brightnessInput?.value) || 100, 70, 130),
    contrast: clamp(Number(contrastInput?.value) || 100, 80, 130),
    textScale: clamp(Number(textScaleInput?.value) || 100, 90, 120)
  };
}

function applyUiSettings(settings) {
  if (brightnessInput) {
    brightnessInput.value = String(settings.brightness);
  }
  if (contrastInput) {
    contrastInput.value = String(settings.contrast);
  }
  if (textScaleInput) {
    textScaleInput.value = String(settings.textScale);
  }

  if (brightnessValue) {
    brightnessValue.textContent = `${settings.brightness}%`;
  }
  if (contrastValue) {
    contrastValue.textContent = `${settings.contrast}%`;
  }
  if (textScaleValue) {
    textScaleValue.textContent = `${settings.textScale}%`;
  }

  document.documentElement.style.setProperty('--ui-brightness', (settings.brightness / 100).toFixed(2));
  document.documentElement.style.setProperty('--ui-contrast', (settings.contrast / 100).toFixed(2));
  document.documentElement.style.setProperty('--ui-scale', (settings.textScale / 100).toFixed(2));
}

function bindUiSettings() {
  [brightnessInput, contrastInput, textScaleInput]
    .filter(Boolean)
    .forEach((input) => {
      input.addEventListener('input', () => {
        const settings = readUiSettingsFromInputs();
        applyUiSettings(settings);
        saveUiSettings(settings);
      });
    });
}

function refreshTemplateList() {
  const templates = getTemplates();
  templateList.innerHTML = `<option value="">${currentUser ? 'Vælg skabelon' : 'Log ind for at se skabeloner'}</option>`;
  if (!currentUser) {
    return;
  }
  templates.forEach((tpl, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = tpl.name;
    templateList.appendChild(option);
  });
}

function parseGoals(goalsText) {
  return goalsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatDate(date) {
  return date.toLocaleDateString('da-DK', { day: '2-digit', month: '2-digit' });
}

function addDays(baseDate, days) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d;
}

function normalizeLessonCount(value) {
  const count = Number(value);
  if (!Number.isFinite(count)) {
    return 1;
  }
  return Math.max(1, Math.min(20, count));
}

function timeToMinutes(time) {
  if (!time || !time.includes(':')) {
    return null;
  }
  const [hours, minutes] = time.split(':').map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }
  return hours * 60 + minutes;
}

function minutesToTime(totalMinutes) {
  const safe = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60);
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function addMinutesToTime(time, minutesToAdd) {
  const base = timeToMinutes(time);
  if (base === null) {
    return '';
  }
  return minutesToTime(base + minutesToAdd);
}

function getSlotValuesFromData(data, lessonCount) {
  const slots = [];
  for (let i = 0; i < lessonCount; i += 1) {
    slots.push({
      day: data[`lessonDay_${i}`] || '',
      start: data[`lessonStart_${i}`] || ''
    });
  }
  return slots;
}

function getCurrentSlotValues(lessonCount) {
  const values = [];
  for (let i = 0; i < lessonCount; i += 1) {
    const day = form.elements.namedItem(`lessonDay_${i}`)?.value || '';
    const start = form.elements.namedItem(`lessonStart_${i}`)?.value || '';
    values.push({ day, start });
  }
  return values;
}

function buildDefaultSlot(index, lessonMinutes) {
  const start = '08:00';
  return {
    day: dayNames[index % dayNames.length],
    start,
    end: addMinutesToTime(start, lessonMinutes)
  };
}

function syncLessonSlots(prefillData = null) {
  const lessonCount = normalizeLessonCount(form.elements.namedItem('lessons')?.value || 1);
  const lessonMinutes = Math.max(20, Number(form.elements.namedItem('lessonMinutes')?.value) || 45);
  const currentValues = prefillData
    ? getSlotValuesFromData(prefillData, lessonCount)
    : getCurrentSlotValues(lessonCount);

  lessonSlotsContainer.innerHTML = '';

  for (let i = 0; i < lessonCount; i += 1) {
    const row = document.createElement('div');
    row.className = 'lesson-slot-row';

    const label = document.createElement('span');
    label.textContent = `Lektion ${i + 1}`;

    const daySelect = document.createElement('select');
    daySelect.name = `lessonDay_${i}`;
    dayNames.forEach((day) => {
      const option = document.createElement('option');
      option.value = day;
      option.textContent = day;
      daySelect.appendChild(option);
    });

    const startInput = document.createElement('input');
    startInput.type = 'time';
    startInput.name = `lessonStart_${i}`;

    const endInput = document.createElement('input');
    endInput.type = 'time';
    endInput.name = `lessonEnd_${i}`;
    endInput.readOnly = true;
    endInput.setAttribute('aria-readonly', 'true');
    endInput.title = 'Beregnes automatisk ud fra starttid + minutter pr. lektion';

    const fallback = buildDefaultSlot(i, lessonMinutes);
    const preferred = currentValues[i] || fallback;

    daySelect.value = preferred.day || fallback.day;
    startInput.value = preferred.start || fallback.start;
    endInput.value = startInput.value ? addMinutesToTime(startInput.value, lessonMinutes) : '';

    startInput.addEventListener('input', () => {
      const activeMinutes = Math.max(20, Number(form.elements.namedItem('lessonMinutes')?.value) || 45);
      endInput.value = startInput.value ? addMinutesToTime(startInput.value, activeMinutes) : '';
    });

    row.append(label, daySelect, startInput, endInput);
    lessonSlotsContainer.appendChild(row);
  }
}

function updateMergeBreakPanel(options = {}) {
  const { showEnableToast = false } = options;
  if (!allowMergedBreaksInput || !mergeBreakPanel || !mergeBreakMinutesInput) {
    return;
  }

  const enabled = Boolean(allowMergedBreaksInput.checked);
  mergeBreakPanel.hidden = !enabled;
  mergeBreakMinutesInput.disabled = !enabled;

  if (enabled) {
    const currentValue = clamp(Number(mergeBreakMinutesInput.value) || 0, 0, 30);
    if (currentValue <= 0) {
      mergeBreakMinutesInput.value = '5';
    }
    if (showEnableToast) {
      showToast('Pauseindstillinger er åbnet. Vælg fx 5-10 min ved test.', 'info', 2600);
    }
  } else {
    mergeBreakMinutesInput.value = '0';
  }
}

function resolveLessonSchedule(data, lessonIndex, weekStart, lessonMinutes) {
  const day = data[`lessonDay_${lessonIndex}`] || dayNames[lessonIndex % dayNames.length];
  const dayOffset = dayOffsets[day] ?? (lessonIndex % dayNames.length);
  const start = data[`lessonStart_${lessonIndex}`] || '';
  const end = start ? addMinutesToTime(start, lessonMinutes) : '';
  const timeLabel = start && end ? `${start}-${end}` : start || end || '';

  return {
    day,
    date: formatDate(addDays(weekStart, dayOffset)),
    start,
    end,
    timeLabel
  };
}

function getLessonTitle(lessonIndices) {
  const first = lessonIndices[0];
  const last = lessonIndices[lessonIndices.length - 1];
  if (first === last) {
    return `Lektion ${first}`;
  }
  return `Lektion ${first}-${last} (sammenhængende)`;
}

function getCalendarRange(lessons) {
  let earliest = Number.POSITIVE_INFINITY;
  let latest = Number.NEGATIVE_INFINITY;

  lessons.forEach((lesson) => {
    const start = timeToMinutes(lesson.start);
    const end = timeToMinutes(lesson.end);
    if (start === null || end === null) {
      return;
    }
    earliest = Math.min(earliest, start);
    latest = Math.max(latest, end);
  });

  if (!Number.isFinite(earliest) || !Number.isFinite(latest)) {
    earliest = 8 * 60;
    latest = 14 * 60;
  }

  earliest = Math.floor((earliest - 30) / 30) * 30;
  latest = Math.ceil((latest + 30) / 30) * 30;

  if (latest - earliest < 180) {
    latest = earliest + 180;
  }

  const totalMinutes = latest - earliest;
  const trackHeight = clamp(Math.round(totalMinutes * 0.9), 340, 760);
  const pixelsPerMinute = trackHeight / totalMinutes;

  return {
    earliest,
    latest,
    totalMinutes,
    trackHeight,
    pixelsPerMinute
  };
}

function getLessonClassLabel(lesson, fallbackGrade = '') {
  const directClass = String(lesson?.lessonClass || '').trim();
  if (directClass) {
    return directClass;
  }
  return String(fallbackGrade || '').trim() || 'Ukendt klasse';
}

function renderWeekCalendar(lessons, fallbackGrade = '') {
  const range = getCalendarRange(lessons);
  const byDay = Object.fromEntries(dayNames.map((day) => [day, []]));

  lessons.forEach((lesson) => {
    if (!byDay[lesson.day]) {
      return;
    }
    byDay[lesson.day].push(lesson);
  });

  dayNames.forEach((day) => {
    byDay[day].sort((a, b) => {
      const startA = timeToMinutes(a.start) ?? Number.MAX_SAFE_INTEGER;
      const startB = timeToMinutes(b.start) ?? Number.MAX_SAFE_INTEGER;
      return startA - startB;
    });
  });

  const timeMarks = [];
  for (let minute = range.earliest; minute <= range.latest; minute += 60) {
    const top = Math.round((minute - range.earliest) * range.pixelsPerMinute);
    timeMarks.push(
      `<div class="calendar-time-mark" style="top:${top}px">${minutesToTime(minute)}</div>`
    );
  }

  const dayColumns = dayNames
    .map((day) => {
      const eventsHtml = byDay[day]
        .map((lesson, index) => {
          const start = timeToMinutes(lesson.start);
          const end = timeToMinutes(lesson.end);
          const hasTime = start !== null && end !== null && end > start;
          const top = hasTime
            ? Math.round((start - range.earliest) * range.pixelsPerMinute)
            : 8 + index * 70;
          const height = hasTime
            ? Math.max(44, Math.round((end - start) * range.pixelsPerMinute))
            : 60;
          const delay = Math.min(index * 55, 280);
          const pauseNote = lesson.lessonIndices.length > 1 && lesson.totalPlannedPause > 0
            ? `<span class="calendar-event__pause">Pause i midten: ${lesson.midBlockBreakLabel || `${lesson.totalPlannedPause} min`}</span>`
            : '';
          const classLabel = getLessonClassLabel(lesson, fallbackGrade);
          const eventKey = lessonEventKey(lesson);
          const eventStateClass = lesson.isMergedAddition ? ' calendar-event--added' : '';

          return `
            <article
              class="calendar-event${eventStateClass}"
              role="button"
              tabindex="0"
              data-lesson-key="${eventKey}"
              aria-label="${getLessonTitle(lesson.lessonIndices)}, ${lesson.day}${lesson.timeLabel ? `, ${lesson.timeLabel}` : ''}, klasse ${classLabel}"
              style="top:${top}px;height:${height}px;animation-delay:${delay}ms"
            >
              <p class="calendar-event__title">${getLessonTitle(lesson.lessonIndices)}</p>
              <p class="calendar-event__class">${classLabel}</p>
              <p class="calendar-event__time">${lesson.timeLabel || 'Tid ikke sat'}</p>
              ${pauseNote}
            </article>
          `;
        })
        .join('');

      return `
        <section class="calendar-day-column">
          <h4>${day}</h4>
          <div class="calendar-day-track" style="height:${range.trackHeight}px;--hour-step:${Math.round(60 * range.pixelsPerMinute)}px">
            ${eventsHtml || '<p class="calendar-empty">Ingen lektioner</p>'}
          </div>
        </section>
      `;
    })
    .join('');

  return `
    <div class="week-calendar" aria-label="Ugekalender">
      <div class="week-calendar__grid">
        <aside class="calendar-time-column">
          <div class="calendar-time-track" style="height:${range.trackHeight}px">
            ${timeMarks.join('')}
          </div>
        </aside>
        ${dayColumns}
      </div>
    </div>
  `;
}

function canMergeConsecutiveLessons(previousLesson, nextLesson) {
  if (previousLesson.day !== nextLesson.day || previousLesson.date !== nextLesson.date) {
    return false;
  }
  if (!previousLesson.end || !nextLesson.start) {
    return false;
  }
  const previousEnd = timeToMinutes(previousLesson.end);
  const nextStart = timeToMinutes(nextLesson.start);
  if (previousEnd === null || nextStart === null) {
    return false;
  }
  const gapMinutes = nextStart - previousEnd;
  return gapMinutes === 0;
}

function getMergedPauseSummary(lessonCountInBlock, lessonMinutes, allowMergedBreaks, mergeBreakMinutes) {
  const blockLessonCount = Math.max(1, lessonCountInBlock);
  const transitions = Math.max(0, blockLessonCount - 1);
  const pausePerTransition = allowMergedBreaks ? clamp(Number(mergeBreakMinutes) || 5, 1, 30) : 0;
  const totalPlannedPause = transitions * pausePerTransition;
  const totalScheduledMinutes = blockLessonCount * lessonMinutes;
  const effectiveTeachingMinutes = Math.max(0, totalScheduledMinutes - totalPlannedPause);
  const averagePerLesson = Math.max(0, Math.round((effectiveTeachingMinutes / blockLessonCount) * 10) / 10);
  return {
    transitions,
    pausePerTransition,
    totalPlannedPause,
    totalScheduledMinutes,
    effectiveTeachingMinutes,
    averagePerLesson
  };
}

function getMidBlockPauseWindow(startTime, endTime, totalPauseMinutes) {
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  const pauseLength = Math.max(0, Number(totalPauseMinutes) || 0);
  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes || pauseLength <= 0) {
    return null;
  }

  const blockDuration = endMinutes - startMinutes;
  const safePause = Math.min(pauseLength, Math.max(1, blockDuration - 2));
  const blockMidpoint = startMinutes + Math.floor(blockDuration / 2);
  let pauseStart = blockMidpoint - Math.floor(safePause / 2);
  let pauseEnd = pauseStart + safePause;

  if (pauseStart <= startMinutes) {
    pauseStart = startMinutes + 1;
    pauseEnd = pauseStart + safePause;
  }
  if (pauseEnd >= endMinutes) {
    pauseEnd = endMinutes - 1;
    pauseStart = pauseEnd - safePause;
  }
  if (pauseStart <= startMinutes || pauseEnd >= endMinutes || pauseEnd <= pauseStart) {
    return null;
  }

  return {
    start: minutesToTime(pauseStart),
    end: minutesToTime(pauseEnd),
    label: `${minutesToTime(pauseStart)}-${minutesToTime(pauseEnd)}`,
    minutes: safePause
  };
}

function makeDefaultEvaluationRubric(goals) {
  const defaultGoal = 'Dagens mål';
  const g1 = goals[0] || defaultGoal;
  const g2 = goals[1] || goals[0] || defaultGoal;

  return [
    `Begynder: Eleven kan med støtte komme i gang med ${g1.toLowerCase()}.`,
    `På vej: Eleven kan selvstændigt arbejde med ${g1.toLowerCase()} og forklare dele af processen.`,
    `Sikker: Eleven kan anvende ${g2.toLowerCase()} i nye opgaver og begrunde valg tydeligt.`
  ];
}

function makeDefaultParentLetter(data, goals) {
  return `Kære forældre\n\nI denne uge arbejder ${data.grade} i ${data.subject} med emnet "${data.topic}". Fokus er ${data.focus || 'faglig forståelse, sprog og samarbejde'}.\n\nMål for ugen:\n${(goals.length ? goals : ['Eleverne udvikler sikkerhed i emnet.'])
    .map((goal) => `- ${goal}`)
    .join('\n')}\n\nDer er i timerne ekstra forslag til elever, der bliver hurtigt færdige, så alle kan arbejde videre på en meningsfuld måde. Tal gerne med jeres barn om, hvad de har lært i timen, og bed dem forklare en opgave med egne ord.\n\nVenlig hilsen\nLæreren`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function makeDefaultSavedPlanName(plan) {
  const weekStart = plan?.meta?.weekStart ? new Date(plan.meta.weekStart) : new Date();
  const dateLabel = formatDate(weekStart);
  const subject = plan?.meta?.subject || 'Fag';
  const topic = plan?.meta?.topic || 'Ugeplan';
  return `${subject} - ${topic} (uge ${dateLabel})`;
}

function normalizeWeekStartValue(rawDate) {
  if (!rawDate) {
    return '';
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function getPlanWeekKey(plan) {
  return normalizeWeekStartValue(plan?.meta?.weekStart);
}

function getSavedPlanWeekKey(entry) {
  return normalizeWeekStartValue(entry?.weekStart || entry?.plan?.meta?.weekStart);
}

function getSavedPlansForWeek(weekKey) {
  if (!weekKey) {
    return [];
  }
  return getSavedPlans().filter((entry) => getSavedPlanWeekKey(entry) === weekKey);
}

function setSavedWeekStatus(message) {
  if (!savedWeekStatus) {
    return;
  }
  savedWeekStatus.textContent = message || '';
}

function getSavedWeekPickerValue() {
  return normalizeWeekStartValue(savedWeekPicker?.value);
}

function refreshSavedWeekBrowser() {
  if (!(savedWeekList instanceof HTMLSelectElement)) {
    return;
  }

  const weekFromForm = normalizeWeekStartValue(form.elements.namedItem('weekStart')?.value);
  if (savedWeekPicker instanceof HTMLInputElement) {
    const current = normalizeWeekStartValue(savedWeekPicker.value);
    if (!current && weekFromForm) {
      savedWeekPicker.value = weekFromForm;
    }
  }

  const weekKey = getSavedWeekPickerValue() || weekFromForm;
  const entries = weekKey ? getSavedPlansForWeek(weekKey) : [];
  const selectedBefore = savedWeekList.value;

  savedWeekList.innerHTML = '';
  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = entries.length
    ? 'Vælg gemt lektionssæt'
    : 'Ingen gemte lektionssæt';
  savedWeekList.appendChild(defaultOption);

  entries.forEach((entry) => {
    const option = document.createElement('option');
    option.value = entry.name || '';
    option.textContent = entry.name || 'Uden navn';
    savedWeekList.appendChild(option);
  });

  if (selectedBefore && entries.some((entry) => entry.name === selectedBefore)) {
    savedWeekList.value = selectedBefore;
  } else {
    savedWeekList.value = '';
  }

  if (loadSavedWeekPlanBtn instanceof HTMLButtonElement) {
    loadSavedWeekPlanBtn.disabled = entries.length === 0;
  }

  if (!currentUser) {
    setSavedWeekStatus('Log ind for at se gemte ugeplaner.');
    return;
  }
  if (!weekKey) {
    setSavedWeekStatus('Vælg en uge for at se gemte lektionssæt.');
    return;
  }
  if (!entries.length) {
    setSavedWeekStatus('Ingen gemte lektionssæt for den uge endnu.');
    return;
  }
  setSavedWeekStatus(`${entries.length} gemte lektionssæt fundet for den valgte uge.`);
}

function countLessonUnits(lessons) {
  return (Array.isArray(lessons) ? lessons : []).reduce((sum, lesson) => {
    if (Array.isArray(lesson.lessonIndices) && lesson.lessonIndices.length) {
      return sum + lesson.lessonIndices.length;
    }
    return sum + 1;
  }, 0);
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function lessonStorageKey(lesson) {
  const lessonDate = lesson.date || '';
  const lessonDay = lesson.day || '';
  const start = lesson.start || '';
  const end = lesson.end || '';
  return `${lessonDate}|${lessonDay}|${start}|${end}`;
}

function lessonEventKey(lesson) {
  const indices = Array.isArray(lesson?.lessonIndices) ? lesson.lessonIndices.join('-') : '';
  return `${lessonStorageKey(lesson)}|${indices}`;
}

function compareLessonsBySchedule(a, b) {
  const dayA = dayOffsets[a.day] ?? 99;
  const dayB = dayOffsets[b.day] ?? 99;
  if (dayA !== dayB) {
    return dayA - dayB;
  }
  const startA = timeToMinutes(a.start);
  const startB = timeToMinutes(b.start);
  if (startA === null && startB === null) {
    return 0;
  }
  if (startA === null) {
    return 1;
  }
  if (startB === null) {
    return -1;
  }
  if (startA !== startB) {
    return startA - startB;
  }
  const endA = timeToMinutes(a.end);
  const endB = timeToMinutes(b.end);
  return (endA ?? Number.MAX_SAFE_INTEGER) - (endB ?? Number.MAX_SAFE_INTEGER);
}

function mergePlanLessons(existingLessons, incomingLessons) {
  const lessonMap = new Map();
  const existing = Array.isArray(existingLessons) ? existingLessons : [];
  const incoming = Array.isArray(incomingLessons) ? incomingLessons : [];
  const existingKeys = new Set();

  existing.forEach((lesson) => {
    const key = lessonStorageKey(lesson);
    existingKeys.add(key);
    lessonMap.set(key, cloneJson(lesson));
  });

  incoming.forEach((lesson) => {
    const key = lessonStorageKey(lesson);
    const mergedLesson = cloneJson(lesson);
    if (!existingKeys.has(key)) {
      mergedLesson.isMergedAddition = true;
    }
    lessonMap.set(key, mergedLesson);
  });

  return Array.from(lessonMap.values()).sort(compareLessonsBySchedule);
}

function mergeWeeklyPlan(existingPlan, incomingPlan) {
  if (!existingPlan) {
    return cloneJson(incomingPlan);
  }
  if (!incomingPlan) {
    return cloneJson(existingPlan);
  }

  const mergedLessons = mergePlanLessons(existingPlan.lessons, incomingPlan.lessons);
  const mergedGoals = Array.from(new Set([
    ...(existingPlan.goals || []),
    ...(incomingPlan.goals || [])
  ]));
  const weekStart = getPlanWeekKey(incomingPlan) || getPlanWeekKey(existingPlan);
  const existingGrade = String(existingPlan?.meta?.grade || '').trim();
  const incomingGrade = String(incomingPlan?.meta?.grade || '').trim();
  const mergedGrade = (existingGrade && incomingGrade && existingGrade !== incomingGrade)
    ? 'Flere klasser'
    : (incomingGrade || existingGrade);
  const mergedMeta = {
    ...(existingPlan.meta || {}),
    ...(incomingPlan.meta || {}),
    weekStart,
    grade: mergedGrade,
    lessons: String(countLessonUnits(mergedLessons))
  };

  return {
    meta: mergedMeta,
    goals: mergedGoals,
    lessons: mergedLessons,
    rubric: (incomingPlan.rubric && incomingPlan.rubric.length) ? incomingPlan.rubric : (existingPlan.rubric || []),
    parentLetter: incomingPlan.parentLetter || existingPlan.parentLetter || ''
  };
}

function renderSavedLessonsPanel(selectedName = '', selectedClass = '') {
  const weekKey = getPlanWeekKey(currentPlanObject);
  const savedPlans = getSavedPlansForWeek(weekKey);
  const selected = selectedName || '';
  const options = savedPlans
    .map((entry) => {
      const safeName = escapeHtml(entry.name || 'Plan');
      const isSelected = entry.name === selected ? ' selected' : '';
      return `<option value="${safeName}"${isSelected}>${safeName}</option>`;
    })
    .join('');
  const placeholder = escapeHtml(makeDefaultSavedPlanName(currentPlanObject));
  const weekLabel = weekKey ? formatDate(new Date(weekKey)) : '';
  return `
    <section class="saved-lessons-panel" aria-label="Gemte lektioner">
      <h3>Gemte lektioner</h3>
      <p class="hint">${weekKey ? `Viser lektionssæt for uge med start ${weekLabel}.` : 'Generer en plan først for at gemme på den valgte uge.'}</p>
      <div class="saved-lessons-grid">
        <label>
          Navn på lektionssæt
          <input id="saved-plan-name" type="text" placeholder="${placeholder}" value="${escapeHtml(selected)}">
        </label>
        <label>
          Klasse for nye lektioner
          <input id="saved-plan-class" type="text" placeholder="fx 3.A eller 6B" value="${escapeHtml(selectedClass)}" required>
        </label>
        <label>
          Gemte lektionssæt
          <select id="saved-plan-list">
            <option value="">Vælg gemt lektionssæt</option>
            ${options}
          </select>
        </label>
      </div>
      <div class="saved-lessons-actions">
        <button type="button" id="save-generated-plan">Gem lektioner</button>
        <button type="button" id="load-generated-plan">Indlæs lektioner</button>
        <button type="button" id="delete-generated-plan">Slet gemt lektionssæt</button>
      </div>
    </section>
  `;
}

function buildPlan(data) {
  const subjectPack = subjectActivities[data.subject] || subjectActivities.Dansk;
  const normalizedGrade = (data.grade || '').toLowerCase();
  const useThirdGradeStorybook = data.subject === 'Dansk' && normalizedGrade.includes('3');
  const style = useThirdGradeStorybook ? teachingStyles.thirdGradeStorybook : teachingStyles.standard;
  const goals = parseGoals(data.goals);
  const lessonCount = normalizeLessonCount(data.lessons);
  const lessonMinutes = Math.max(20, Number(data.lessonMinutes) || 45);
  const allowMergedBreaks = data.allowMergedBreaks === 'on';
  const mergeBreakMinutes = allowMergedBreaks
    ? clamp(Number(data.mergeBreakMinutes) || 5, 1, 30)
    : 0;
  const rawLessons = [];
  const weekStart = new Date(data.weekStart);

  for (let i = 0; i < lessonCount; i += 1) {
    const lessonNumber = i + 1;
    const schedule = resolveLessonSchedule(data, i, weekStart, lessonMinutes);
    rawLessons.push({
      lessonIndices: [lessonNumber],
      day: schedule.day,
      date: schedule.date,
      start: schedule.start,
      end: schedule.end,
      timeLabel: schedule.timeLabel,
      lessonClass: String(data.grade || '').trim(),
      objectives: [goals[i % Math.max(1, goals.length)] || `Eleverne arbejder målrettet med ${data.topic.toLowerCase()}.`],
      structure: style.buildStructure(data, lessonNumber, subjectPack),
      mainTask: style.makeMainTask(data.topic, data.subject, lessonNumber),
      fastFinishers: style.makeFastFinisherTasks(data.topic, lessonNumber),
      mergedBreakMinutes: 0,
      mergedTransitions: 0,
      totalPlannedPause: 0,
      totalScheduledMinutes: lessonMinutes,
      effectiveTeachingMinutes: lessonMinutes,
      averageEffectiveLessonMinutes: lessonMinutes
    });
  }

  const lessons = [];
  rawLessons.forEach((lesson) => {
    const previousLesson = lessons[lessons.length - 1];
    if (previousLesson && canMergeConsecutiveLessons(previousLesson, lesson)) {
      previousLesson.lessonIndices.push(...lesson.lessonIndices);
      previousLesson.end = lesson.end;
      previousLesson.timeLabel = previousLesson.start && previousLesson.end
        ? `${previousLesson.start}-${previousLesson.end}`
        : previousLesson.timeLabel;
      previousLesson.objectives.push(...lesson.objectives);
      previousLesson.fastFinishers = Array.from(new Set([
        ...previousLesson.fastFinishers,
        ...lesson.fastFinishers
      ])).slice(0, 4);
      previousLesson.mergedTransitions += 1;
      return;
    }
    lessons.push(lesson);
  });

  lessons.forEach((lesson) => {
    const pauseSummary = getMergedPauseSummary(
      lesson.lessonIndices.length,
      lessonMinutes,
      allowMergedBreaks,
      mergeBreakMinutes
    );
    lesson.mergedBreakMinutes = pauseSummary.pausePerTransition;
    lesson.totalPlannedPause = pauseSummary.totalPlannedPause;
    lesson.totalScheduledMinutes = pauseSummary.totalScheduledMinutes;
    lesson.effectiveTeachingMinutes = pauseSummary.effectiveTeachingMinutes;
    lesson.averageEffectiveLessonMinutes = pauseSummary.averagePerLesson;
    lesson.midBlockBreakLabel = '';

    if (lesson.lessonIndices.length > 1 && allowMergedBreaks) {
      const pauseWindow = getMidBlockPauseWindow(lesson.start, lesson.end, lesson.totalPlannedPause);
      lesson.midBlockBreakLabel = pauseWindow ? pauseWindow.label : '';
      lesson.structure.splice(
        Math.max(1, lesson.structure.length - 1),
        0,
        pauseWindow
          ? `Planlagt pause i midten af blokken: ${pauseWindow.label} (${pauseWindow.minutes} min, god idé ved tunge lektioner, fx test).`
          : `Planlagt pause i midten af blokken: ${lesson.totalPlannedPause} min (god idé ved tunge lektioner, fx test).`,
        `Pause tages fra lektionstiden i begge dellektioner. Effektiv undervisningstid i blokken: ca. ${lesson.effectiveTeachingMinutes} min (fra ${lesson.totalScheduledMinutes} min).`
      );
    }
  });

  const rubric = style.makeEvaluationRubric(goals, data.topic);
  const parentLetter = style.makeParentLetter(data, goals);

  return {
    meta: data,
    goals,
    lessons,
    rubric,
    parentLetter
  };
}

function planToMarkdown(plan) {
  const lines = [];
  lines.push(`# Ugeplan: ${plan.meta.subject} - ${plan.meta.grade}`);
  lines.push('');
  lines.push(`**Emne:** ${plan.meta.topic}`);
  lines.push(`**Ugestart:** ${formatDate(new Date(plan.meta.weekStart))}`);
  lines.push(`**Lektioner:** ${plan.meta.lessons} x ${plan.meta.lessonMinutes} min`);
  lines.push(`**Pause i sammenslåede lektioner:** ${plan.meta.allowMergedBreaks === 'on' ? `Ja, ${clamp(Number(plan.meta.mergeBreakMinutes) || 5, 1, 30)} min mellem dellektioner` : 'Nej'}`);
  if (plan.meta.focus) {
    lines.push(`**Fokus:** ${plan.meta.focus}`);
  }
  if (plan.meta.classNeeds) {
    lines.push(`**Klassens behov:** ${plan.meta.classNeeds}`);
  }
  lines.push('');

  lines.push('## Læringsmål');
  (plan.goals.length ? plan.goals : ['Eleverne arbejder med ugens emne på varierede måder.'])
    .forEach((goal) => lines.push(`- ${goal}`));
  lines.push('');

  lines.push('## Lektioner');
  plan.lessons.forEach((lesson) => {
    const lessonTitle = getLessonTitle(lesson.lessonIndices);
    const schedule = lesson.timeLabel
      ? `${lesson.day} ${lesson.date} kl. ${lesson.timeLabel}`
      : `${lesson.day} ${lesson.date}`;
    const classLabel = getLessonClassLabel(lesson, plan.meta.grade);
    lines.push(`### ${lessonTitle} (${schedule})`);
    lines.push(`- Klasse: ${classLabel}`);
    if (lesson.objectives.length === 1) {
      lines.push(`- Mål: ${lesson.objectives[0]}`);
    } else {
      lines.push('- Mål:');
      lesson.objectives.forEach((objective) => lines.push(`  - ${objective}`));
    }
    if (lesson.lessonIndices.length > 1) {
      if (plan.meta.allowMergedBreaks === 'on') {
        lines.push(`- Planlagt pause i midten af blokken: ${lesson.midBlockBreakLabel || `${lesson.totalPlannedPause} min`} (i alt ${lesson.totalPlannedPause} min).`);
        lines.push(`- Effektiv undervisningstid efter pauser: ca. ${lesson.effectiveTeachingMinutes} min (fra ${lesson.totalScheduledMinutes} min).`);
      }
    }
    lines.push(`- Dagens opgave: ${lesson.mainTask}`);
    lines.push('- Struktur:');
    lesson.structure.forEach((item) => lines.push(`  - ${item}`));
    lines.push('- Hurtigt færdig? Prøv:');
    lesson.fastFinishers.forEach((item) => lines.push(`  - ${item}`));
    lines.push('');
  });

  lines.push('## Evalueringsrubrik');
  plan.rubric.forEach((row) => lines.push(`- ${row}`));
  lines.push('');

  lines.push('## Forældrebrev');
  lines.push(plan.parentLetter);

  return lines.join('\n');
}

function renderPlan(plan) {
  const calendarHtml = renderWeekCalendar(plan.lessons, plan.meta.grade);
  const lessonsByKey = new Map();
  plan.lessons.forEach((lesson) => {
    lessonsByKey.set(lessonEventKey(lesson), lesson);
  });

  output.innerHTML = `
    <h2>Ugeplan: ${plan.meta.subject} - ${plan.meta.grade}</h2>
    <p><strong>Emne:</strong> ${plan.meta.topic}</p>
    <p><strong>Pause i sammenslåede lektioner:</strong> ${plan.meta.allowMergedBreaks === 'on' ? `Ja, ${clamp(Number(plan.meta.mergeBreakMinutes) || 5, 1, 30)} min mellem dellektioner` : 'Nej'}</p>
    <p><strong>Fokus:</strong> ${plan.meta.focus || 'Ikke angivet'}</p>

    <section id="week-plan-view">
      <h3>Ugekalender</h3>
      ${calendarHtml}
    </section>

    <section class="lesson-detail-view" id="lesson-detail-view" hidden>
      <div class="lesson-detail-header">
        <button type="button" class="lesson-detail__close" id="lesson-detail-close" aria-label="Luk lektionsdetaljer">Luk</button>
        <h3 id="lesson-detail-title">Lektionsdetaljer</h3>
      </div>
      <div class="lesson-detail__content" id="lesson-detail-content">
        <p>Tryk på en lektion i ugekalenderen for at åbne indholdet.</p>
      </div>
    </section>

    ${renderSavedLessonsPanel(currentSavedPlanName, currentSavedLessonClass || plan.meta.grade || '')}

    <section class="parent-letter-panel">
      <div class="parent-letter-header">
        <h3>Forældrebrev</h3>
        <button type="button" id="parent-letter-send" class="primary parent-letter-send">Send ud til forældre</button>
      </div>
      <p class="hint parent-letter-hint">Du kan redigere teksten her. Knap til udsendelse er klar til senere opdatering.</p>
      <label class="parent-letter-editor-label" for="parent-letter-editor">Redigér forældrebrev</label>
      <textarea id="parent-letter-editor" class="parent-letter-editor" rows="10">${escapeHtml(plan.parentLetter || '')}</textarea>
    </section>
  `;

  const weekPlanView = output.querySelector('#week-plan-view');
  const lessonDetailView = output.querySelector('#lesson-detail-view');
  const lessonDetailCloseBtn = output.querySelector('#lesson-detail-close');
  const lessonDetailContent = output.querySelector('#lesson-detail-content');
  if (!(weekPlanView instanceof HTMLElement) || !(lessonDetailView instanceof HTMLElement) || !(lessonDetailContent instanceof HTMLElement)) {
    return;
  }

  const closeLessonDetail = () => {
    lessonDetailView.hidden = true;
    weekPlanView.hidden = false;
  };
  const openLessonDetail = (lesson) => {
    const lessonTitle = getLessonTitle(lesson.lessonIndices);
    const goalsForModal = (plan.goals.length ? plan.goals : ['Eleverne arbejder med ugens emne på varierede måder.']);
    const rubricForModal = (plan.rubric.length ? plan.rubric : ['Eleven deltager aktivt og viser forståelse for ugens mål.']);
    const objectiveHtml = lesson.objectives.length === 1
      ? `<p><strong>Mål:</strong> ${lesson.objectives[0]}</p>`
      : `<p><strong>Mål:</strong></p><ul>${lesson.objectives.map((objective) => `<li>${objective}</li>`).join('')}</ul>`;
    const mergedBreakHtml = lesson.lessonIndices.length > 1
      ? `<div class="lesson-break-note">
          <p><strong>Pause i blokken:</strong> ${plan.meta.allowMergedBreaks === 'on'
            ? `${lesson.midBlockBreakLabel ? `${lesson.midBlockBreakLabel} i midten` : 'i midten af blokken'} (i alt ${lesson.totalPlannedPause} min).`
            : 'Ikke aktiveret'}</p>
          ${plan.meta.allowMergedBreaks === 'on'
            ? `<p><strong>Effektiv undervisningstid:</strong> ca. ${lesson.effectiveTeachingMinutes} min i blokken (gennemsnitligt ${lesson.averageEffectiveLessonMinutes} min pr. dellektion).</p>`
            : ''}
        </div>`
      : '';

    const classLabel = getLessonClassLabel(lesson, plan.meta.grade);
    lessonDetailContent.innerHTML = `
      <h3 id="lesson-detail-title">${escapeHtml(lessonTitle)} · ${escapeHtml(lesson.day)} ${escapeHtml(lesson.date)}${lesson.timeLabel ? ` · ${escapeHtml(lesson.timeLabel)}` : ''}</h3>
      <p><strong>Klasse:</strong> ${escapeHtml(classLabel)}</p>
      ${objectiveHtml}
      ${mergedBreakHtml}
      <p><strong>Dagens opgave:</strong> ${lesson.mainTask}</p>
      <ul>
        ${lesson.structure.map((part) => `<li>${part}</li>`).join('')}
      </ul>
      <section class="lesson-detail-section">
        <h4>Læringsmål</h4>
        <ul>
          ${goalsForModal.map((goal) => `<li>${goal}</li>`).join('')}
        </ul>
      </section>
      <section class="lesson-detail-section">
        <h4>Evalueringsrubrik</h4>
        <ul>
          ${rubricForModal.map((row) => `<li>${row}</li>`).join('')}
        </ul>
      </section>
      <div class="levels">
        <p><strong>Hurtigt færdig? Prøv:</strong></p>
        <ul>
          ${lesson.fastFinishers.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    `;
    weekPlanView.hidden = true;
    lessonDetailView.hidden = false;
  };

  if (lessonDetailCloseBtn instanceof HTMLButtonElement) {
    lessonDetailCloseBtn.addEventListener('click', closeLessonDetail);
  }

  const calendarEvents = output.querySelectorAll('.calendar-event[data-lesson-key]');
  calendarEvents.forEach((eventNode) => {
    if (!(eventNode instanceof HTMLElement)) {
      return;
    }
    const eventKey = eventNode.dataset.lessonKey || '';
    const lesson = lessonsByKey.get(eventKey);
    if (!lesson) {
      return;
    }
    eventNode.addEventListener('click', () => openLessonDetail(lesson));
    eventNode.addEventListener('keydown', (keyboardEvent) => {
      if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
        keyboardEvent.preventDefault();
        openLessonDetail(lesson);
      }
    });
  });

  const parentLetterEditor = output.querySelector('#parent-letter-editor');
  if (parentLetterEditor instanceof HTMLTextAreaElement) {
    parentLetterEditor.addEventListener('input', () => {
      plan.parentLetter = parentLetterEditor.value;
      if (currentPlanObject) {
        currentPlanObject.parentLetter = parentLetterEditor.value;
      }
      currentPlanMarkdown = planToMarkdown(currentPlanObject || plan);
    });
  }

  const parentLetterSendBtn = output.querySelector('#parent-letter-send');
  if (parentLetterSendBtn instanceof HTMLButtonElement) {
    parentLetterSendBtn.addEventListener('click', () => {
      showToast('Send ud til forældre kommer i en senere opdatering.', 'info');
    });
  }
}

function getFormData() {
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  const mergedBreaksField = form.elements.namedItem('allowMergedBreaks');
  data.allowMergedBreaks = mergedBreaksField && mergedBreaksField.checked ? 'on' : 'off';
  return data;
}

function setFormData(data) {
  Object.entries(data).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field && field.type !== 'button' && !field.readOnly) {
      if (field.type === 'checkbox') {
        field.checked = value === true || value === 'true' || value === 'on' || value === '1';
      } else {
        field.value = value;
      }
    }
  });
}

function requireAuth() {
  if (currentUser) {
    return true;
  }
  showToast('Log ind først for at bruge planværktøjet.', 'error');
  return false;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!requireAuth()) {
    return;
  }
  const data = getFormData();
  const plan = buildPlan(data);
  currentPlanObject = plan;
  currentSavedPlanName = '';
  currentSavedLessonClass = String(plan?.meta?.grade || '').trim();
  currentPlanMarkdown = planToMarkdown(plan);
  renderPlan(plan);
});

output.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const buttonId = target.id;
  if (!buttonId) {
    return;
  }
  if (!['save-generated-plan', 'load-generated-plan', 'delete-generated-plan'].includes(buttonId)) {
    return;
  }
  if (!requireAuth()) {
    return;
  }

  if (buttonId === 'save-generated-plan') {
    if (!currentPlanObject) {
      showToast('Generer en plan først.', 'error');
      return;
    }
    const weekKey = getPlanWeekKey(currentPlanObject);
    if (!weekKey) {
      showToast('Vælg en gyldig ugestart før du gemmer.', 'error');
      return;
    }
    const nameInput = output.querySelector('#saved-plan-name');
    const classInput = output.querySelector('#saved-plan-class');
    const rawName = nameInput instanceof HTMLInputElement ? nameInput.value.trim() : '';
    const lessonClass = classInput instanceof HTMLInputElement ? classInput.value.trim() : '';
    if (!lessonClass) {
      showToast('Skriv klasse for de lektioner, du vil gemme.', 'error');
      return;
    }
    const name = rawName || makeDefaultSavedPlanName(currentPlanObject);
    const planToSave = cloneJson(currentPlanObject);
    planToSave.meta = {
      ...planToSave.meta,
      grade: lessonClass
    };
    planToSave.lessons = (Array.isArray(planToSave.lessons) ? planToSave.lessons : []).map((lesson) => ({
      ...lesson,
      lessonClass
    }));
    const savedPlans = getSavedPlans();
    const payload = {
      name,
      weekStart: weekKey,
      savedAt: new Date().toISOString(),
      plan: planToSave
    };
    const existingIndex = savedPlans.findIndex(
      (entry) => entry.name === name && getSavedPlanWeekKey(entry) === weekKey
    );
    let appended = false;
    if (existingIndex >= 0) {
      payload.plan = mergeWeeklyPlan(savedPlans[existingIndex].plan, payload.plan);
      savedPlans[existingIndex] = payload;
      appended = true;
    } else {
      savedPlans.push(payload);
    }
    setSavedPlans(savedPlans);
    currentPlanObject = payload.plan;
    currentSavedPlanName = name;
    currentSavedLessonClass = lessonClass;
    currentPlanMarkdown = planToMarkdown(currentPlanObject);
    renderPlan(currentPlanObject);
    refreshSavedWeekBrowser();
    showToast(
      appended
        ? `Nye lektioner er lagt oveni "${name}" for den valgte uge.`
        : 'Lektioner gemt under ugeplanen.',
      'success'
    );
    return;
  }

  if (buttonId === 'load-generated-plan') {
    const list = output.querySelector('#saved-plan-list');
    const selectedName = list instanceof HTMLSelectElement ? list.value : '';
    if (!selectedName) {
      showToast('Vælg et gemt lektionssæt først.', 'error');
      return;
    }
    const activeWeek = getPlanWeekKey(currentPlanObject)
      || normalizeWeekStartValue(form.elements.namedItem('weekStart')?.value);
    const selectedPlan = getSavedPlans().find(
      (entry) => entry.name === selectedName && getSavedPlanWeekKey(entry) === activeWeek
    );
    if (!selectedPlan || !selectedPlan.plan) {
      showToast('Kunne ikke finde det gemte lektionssæt.', 'error');
      return;
    }
    currentPlanObject = selectedPlan.plan;
    currentSavedPlanName = selectedPlan.name;
    currentSavedLessonClass = String(selectedPlan?.plan?.meta?.grade || '').trim();
    currentPlanMarkdown = planToMarkdown(currentPlanObject);
    const weekField = form.elements.namedItem('weekStart');
    const loadedWeek = normalizeWeekStartValue(currentPlanObject?.meta?.weekStart);
    if (weekField && loadedWeek) {
      weekField.value = loadedWeek;
    }
    renderPlan(currentPlanObject);
    refreshSavedWeekBrowser();
    showToast(`Lektionssæt indlæst: ${selectedPlan.name}`, 'info');
    return;
  }

  if (!currentPlanObject) {
    showToast('Generer eller indlæs en plan først.', 'error');
    return;
  }

  const list = output.querySelector('#saved-plan-list');
  const selectedName = list instanceof HTMLSelectElement ? list.value : '';
  const nameToDelete = selectedName || currentSavedPlanName;
  if (!nameToDelete) {
    showToast('Vælg et gemt lektionssæt, der skal slettes.', 'error');
    return;
  }
  const activeWeek = getPlanWeekKey(currentPlanObject)
    || normalizeWeekStartValue(form.elements.namedItem('weekStart')?.value);
  const remainingPlans = getSavedPlans().filter((entry) => (
    !(entry.name === nameToDelete && getSavedPlanWeekKey(entry) === activeWeek)
  ));
  setSavedPlans(remainingPlans);
  if (currentSavedPlanName === nameToDelete) {
    currentSavedPlanName = '';
  }
  renderPlan(currentPlanObject);
  refreshSavedWeekBrowser();
  showToast(`Slettet: ${nameToDelete}`, 'info');
});

if (refreshSavedWeekBtn) {
  refreshSavedWeekBtn.addEventListener('click', () => {
    if (!requireAuth()) {
      return;
    }
    refreshSavedWeekBrowser();
    showToast('Liste over gemte ugeplaner er opdateret.', 'info');
  });
}

if (savedWeekPicker) {
  savedWeekPicker.addEventListener('change', () => {
    if (!requireAuth()) {
      return;
    }
    refreshSavedWeekBrowser();
  });
}

if (loadSavedWeekPlanBtn) {
  loadSavedWeekPlanBtn.addEventListener('click', () => {
    if (!requireAuth()) {
      return;
    }
    if (!(savedWeekList instanceof HTMLSelectElement)) {
      return;
    }
    const selectedName = savedWeekList.value;
    if (!selectedName) {
      showToast('Vælg et gemt lektionssæt først.', 'error');
      return;
    }
    const weekKey = getSavedWeekPickerValue()
      || normalizeWeekStartValue(form.elements.namedItem('weekStart')?.value);
    const selectedPlan = getSavedPlans().find(
      (entry) => entry.name === selectedName && getSavedPlanWeekKey(entry) === weekKey
    );
    if (!selectedPlan || !selectedPlan.plan) {
      showToast('Kunne ikke finde den valgte ugeplan.', 'error');
      return;
    }

    currentPlanObject = selectedPlan.plan;
    currentSavedPlanName = selectedPlan.name;
    currentSavedLessonClass = String(selectedPlan?.plan?.meta?.grade || '').trim();
    currentPlanMarkdown = planToMarkdown(currentPlanObject);

    const weekField = form.elements.namedItem('weekStart');
    const loadedWeek = normalizeWeekStartValue(currentPlanObject?.meta?.weekStart);
    if (weekField && loadedWeek) {
      weekField.value = loadedWeek;
    }
    if (savedWeekPicker instanceof HTMLInputElement && loadedWeek) {
      savedWeekPicker.value = loadedWeek;
    }

    renderPlan(currentPlanObject);
    refreshSavedWeekBrowser();
    showToast(`Ugeplan indlæst: ${selectedPlan.name}`, 'success');
  });
}

if (jumpSavedWeekBtn) {
  jumpSavedWeekBtn.addEventListener('click', () => {
    if (!requireAuth()) {
      return;
    }
    const formWeek = normalizeWeekStartValue(form.elements.namedItem('weekStart')?.value);
    if (savedWeekPicker instanceof HTMLInputElement && formWeek) {
      savedWeekPicker.value = formWeek;
      refreshSavedWeekBrowser();
    }
    if (savedBrowserPanel) {
      savedBrowserPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (savedWeekList instanceof HTMLSelectElement) {
      savedWeekList.focus();
    }
  });
}

saveTemplateBtn.addEventListener('click', () => {
  if (!requireAuth()) {
    return;
  }
  const data = getFormData();
  const name = data.templateName?.trim();
  if (!name) {
    showToast('Skriv et skabelonnavn først.', 'error');
    return;
  }

  const templates = getTemplates();
  const existingIndex = templates.findIndex((tpl) => tpl.name === name);
  const templatePayload = { name, data };

  if (existingIndex >= 0) {
    templates[existingIndex] = templatePayload;
  } else {
    templates.push(templatePayload);
  }

  setTemplates(templates);
  refreshTemplateList();
  templateList.value = String(templates.findIndex((tpl) => tpl.name === name));
  showToast('Skabelon gemt.', 'success');
});

loadTemplateBtn.addEventListener('click', () => {
  if (!requireAuth()) {
    return;
  }
  const selectedIndex = templateList.value;
  if (selectedIndex === '') {
    showToast('Vælg en skabelon først.', 'error');
    return;
  }

  const templates = getTemplates();
  const template = templates[Number(selectedIndex)];
  if (!template) {
    showToast('Skabelon blev ikke fundet.', 'error');
    return;
  }

  setFormData(template.data);
  syncLessonSlots(template.data);
  setFormData(template.data);
  updateMergeBreakPanel();

  const settings = {
    brightness: clamp(Number(template.data.uiBrightness) || 100, 70, 130),
    contrast: clamp(Number(template.data.uiContrast) || 100, 80, 130),
    textScale: clamp(Number(template.data.uiTextScale) || 100, 90, 120)
  };
  applyUiSettings(settings);
  saveUiSettings(settings);

  showToast(`Skabelon indlæst: ${template.name}`, 'info');
});

downloadBtn.addEventListener('click', () => {
  if (!requireAuth()) {
    return;
  }
  if (!currentPlanMarkdown) {
    showToast('Generer en plan først.', 'error');
    return;
  }

  const blob = new Blob([currentPlanMarkdown], { type: 'text/markdown;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `ugeplan-${Date.now()}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
  showToast('Markdown downloadet.', 'success');
});

printBtn.addEventListener('click', () => {
  if (!requireAuth()) {
    return;
  }
  if (!currentPlanMarkdown) {
    showToast('Generer en plan først.', 'error');
    return;
  }
  showToast('Åbner print-visning.', 'info');
  window.print();
});

(function init() {
  const dateField = form.elements.namedItem('weekStart');
  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  if (dateField && !dateField.value) {
    dateField.value = iso;
  }

  const lessonsField = form.elements.namedItem('lessons');
  const lessonMinutesField = form.elements.namedItem('lessonMinutes');
  if (lessonsField) {
    lessonsField.addEventListener('input', () => syncLessonSlots());
  }
  if (lessonMinutesField) {
    lessonMinutesField.addEventListener('input', () => syncLessonSlots());
  }
  if (allowMergedBreaksInput) {
    allowMergedBreaksInput.addEventListener('change', () => {
      updateMergeBreakPanel({ showEnableToast: allowMergedBreaksInput.checked });
    });
  }

  if (authRegisterBtn) {
    authRegisterBtn.addEventListener('click', () => {
      const username = normalizeUsername(authUsernameInput?.value);
      const password = (authPasswordInput?.value || '').trim();
      if (!username || !password) {
        showToast('Skriv både brugernavn og adgangskode.', 'error');
        return;
      }

      const users = getUsers();
      if (users[username]) {
        showToast('Brugernavnet findes allerede. Log ind i stedet.', 'error');
        return;
      }

      users[username] = {
        password,
        createdAt: new Date().toISOString()
      };
      setUsers(users);
      loginUser(username);
      showToast('Bruger oprettet og logget ind.', 'success');
    });
  }

  if (authLoginBtn) {
    authLoginBtn.addEventListener('click', () => {
      const username = normalizeUsername(authUsernameInput?.value);
      const password = (authPasswordInput?.value || '').trim();
      if (!username || !password) {
        showToast('Skriv både brugernavn og adgangskode.', 'error');
        return;
      }

      const users = getUsers();
      if (!users[username] || users[username].password !== password) {
        showToast('Forkert brugernavn eller adgangskode.', 'error');
        return;
      }

      loginUser(username);
      showToast('Logget ind.', 'success');
    });
  }

  if (plannerLogoutBtn) {
    plannerLogoutBtn.addEventListener('click', () => {
      logoutUser();
      showToast('Logget ud.', 'info');
    });
  }

  if (authPasswordInput) {
    authPasswordInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        authLoginBtn?.click();
      }
    });
  }

  const initialUiSettings = {
    brightness: 100,
    contrast: 100,
    textScale: 100
  };
  applyUiSettings(initialUiSettings);
  bindUiSettings();
  updateMergeBreakPanel();
  syncLessonSlots();
  updateAuthUi();
  refreshTemplateList();
})();
