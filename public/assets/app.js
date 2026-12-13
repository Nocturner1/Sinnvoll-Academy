/* Sinnvoll Academy v2
 * Eine Oberfläche für alle Kurse. Inhalte kommen aus assets/data.js (window.ACADEMY_DATA),
 * die Konfiguration aus assets/config.js (window.ACADEMY_CONFIG).
 * Speicherung über den Store-Adapter: heute im Browser, später zentral (Sinnvoll-Server, SSO).
 */
(function () {
  'use strict';

  const D = window.ACADEMY_DATA;
  const CFG = Object.assign({ storage: 'local', apiBase: null, sso: null, contact: '' }, window.ACADEMY_CONFIG || {});
  const main = document.getElementById('main');
  const topbar = document.getElementById('topbar');
  const foot = document.getElementById('foot');

  /* ------------------------------------------------------------------ Texte */
  const I18N = {
    de: {
      skip: 'Zum Inhalt springen', brandA: 'Sinnvoll', brandB: 'Academy',
      loginTitle: 'Willkommen in der Sinnvoll Academy',
      loginLead: 'Kurze, praxisnahe Schulungen für alle Teams der Sinnvoll Gastro – am Handy, Tablet oder Computer.',
      loginForm: 'Anmelden', fName: 'Vor- und Nachname', fNameHint: 'So erscheint dein Name auf dem Zertifikat.',
      fBetrieb: 'Betrieb', fBereich: 'Bereich', fLang: 'Sprache', choose: 'Bitte wählen', start: 'Los geht’s',
      ssoNote: 'Die Anmeldung über Beekeeper oder LumApps ist in Vorbereitung. Bis dahin meldest du dich hier mit deinem Namen an.',
      savedTitle: 'Auf diesem Gerät gespeichert', resume: 'Weiter', remove: 'Entfernen',
      errName: 'Bitte gib deinen Vor- und Nachnamen ein.', errBetrieb: 'Bitte wähle deinen Betrieb.', errBereich: 'Bitte wähle deinen Bereich.',
      errStorage: 'Dein Browser erlaubt kein Speichern. Der Fortschritt geht beim Schliessen verloren.',
      privacyTitle: 'Datenschutz: Was wird gespeichert?',
      hello: 'Hallo {name}', homeLead: 'Wähle einen Kurs. Dein Fortschritt wird automatisch gespeichert.',
      localNote: 'Dein Fortschritt wird vorerst nur auf diesem Gerät gespeichert. Sobald die Academy auf dem Sinnvoll-Server läuft, siehst du ihn auf allen Geräten.',
      modulesN: '{n} Module', stOpen: 'Noch nicht begonnen', stRun: 'In Arbeit', stDone: 'Abgeschlossen', stDue: 'Auffrischung fällig',
      ctaStart: 'Kurs starten', ctaContinue: 'Weiterlernen', ctaCert: 'Zertifikat ansehen', ctaRefresh: 'Auffrischung starten',
      progress: '{a} von {b} Modulen bestanden', yourCerts: 'Deine Zertifikate', issued: 'ausgestellt am {d}',
      allCourses: 'Alle Kurse', courseModules: 'Module', lessonsN: '{n} Lektionen', lesson1: '1 Lektion', minN: 'ca. {n} Min.',
      mPassed: 'Bestanden · {p} %', mRun: 'Begonnen', mOpen: 'Offen', mLocked: 'Gesperrt',
      examTitle: 'Abschlussprüfung', examDesc: '{n} Fragen aus allen Modulen · bestanden ab {p} %',
      examLocked: 'Wird freigeschaltet, sobald alle Modul-Quizze bestanden sind.', examPassed: 'Bestanden · {p} %',
      certTitle: 'Zertifikat', certLockedBS: 'Erhältst du, sobald alle Module bestanden sind.',
      certLockedKI: 'Erhältst du, sobald alle Module und die Abschlussprüfung bestanden sind.', certReady: 'Bereit zum Drucken oder Speichern als PDF.',
      tkTitle: 'Compliance-Toolkit', tkDesc: 'KI-Inventar, Incident-Log, Schulungsnachweis und Freigabe-Checkliste als Vorlagen zum Ausfüllen.',
      back: 'Zurück', next: 'Weiter', toQuiz: 'Zum Quiz', toCourse: 'Zur Kursübersicht',
      lessonOf: 'Lektion {a} von {b}', keypoints: 'Das Wichtigste in Kürze', quiz: 'Quiz',
      quizIntro: '{n} Fragen · bestanden ab {k} richtigen Antworten',
      rule1: 'Bei jedem Versuch kommen andere Fragen in anderer Reihenfolge.', rule2: 'Ausgewertet wird erst am Schluss – du kannst Antworten bis dahin ändern.',
      rule3: 'Du kannst so oft wiederholen, wie du willst.', quizStart: 'Quiz starten', examStart: 'Prüfung starten',
      qOf: 'Frage {a} von {b}', finish: 'Auswerten', pickOne: 'Bitte wähle eine Antwort.',
      passed: 'Bestanden', failed: 'Noch nicht bestanden', score: '{a} von {b} richtig ({p} %)',
      wrongIntro: 'Diese Fragen waren nicht richtig:', wrongHint: 'Lies die passenden Lektionen nochmals und starte dann einen neuen Versuch – mit neuen Fragen.',
      retry: 'Neuer Versuch', review: 'Auflösung', yourAnswer: 'Deine Antwort: {a}', rightAnswer: 'Richtig: {a}',
      quizDe: 'Die Quizfragen gibt es vorerst nur auf Deutsch.', relearn: 'Nochmals lesen: {m}',
      courseDoneTitle: 'Kurs abgeschlossen', courseDoneText: 'Gratuliere! Dein Zertifikat ist bereit.',
      certHeading: 'Zertifikat', certCompleted: 'hat den folgenden Kurs erfolgreich abgeschlossen:',
      certBetrieb: 'Betrieb', certDate: 'Abgeschlossen am', certNo: 'Zertifikats-Nr.', certSign: 'Unterschrift Geschäftsleitung, Sinnvoll Gastro',
      certPrint: 'Drucken oder als PDF speichern', certRefreshBy: 'Auffrischung empfohlen bis {d}',
      certLocal: 'Das Zertifikat wird auf deinem Gerät erstellt. Eine zentrale Prüfung der Zertifikats-Nummer ist möglich, sobald die Academy auf dem Sinnvoll-Server läuft.',
      certMissing: 'Für diesen Kurs gibt es noch kein Zertifikat.',
      refreshConfirm: 'Auffrischung starten? Dein bisheriges Zertifikat bleibt im Verlauf gespeichert, die Quizze beginnen neu.',
      refreshNote: 'Seit deinem Abschluss ist fast ein Jahr vergangen. Frische dein Wissen auf – Regeln und Tools ändern sich.',
      profile: 'Profil', save: 'Speichern', saved: 'Gespeichert', logout: 'Abmelden', deleteData: 'Daten auf diesem Gerät löschen',
      nameLocked: 'Der Name ist gesperrt, weil bereits ein Zertifikat auf diesen Namen ausgestellt wurde.',
      confirmDelete: 'Alle Daten von {name} auf diesem Gerät löschen? Das kann nicht rückgängig gemacht werden.',
      confirmRemove: 'Profil {name} von diesem Gerät entfernen?',
      deleted: 'Daten gelöscht', history: 'Frühere Abschlüsse',
      footVersion: 'Sinnvoll Gastro · Academy {v} · Rechtsstand {d}', privacy: 'Datenschutz',
      copy: 'Kopieren', copied: 'Kopiert', onlyDe: 'Dieser Kurs ist nur auf Deutsch verfügbar.',
      tkAdd: 'Eintrag hinzufügen', tkDel: 'Eintrag löschen', tkCsv: 'Als CSV exportieren', tkEmpty: 'Noch keine Einträge.',
      tkConfirmDel: 'Diesen Eintrag löschen?', tkLocal: 'Die Einträge werden auf diesem Gerät gespeichert. Exportiere sie regelmässig als CSV.',
      tkEntry: 'Eintrag {n}', notFound: 'Diese Seite gibt es nicht.', toHome: 'Zur Startseite', profileTitle: 'Dein Profil',
      language: 'Sprache', modulePassedToast: 'Modul bestanden', courseProgress: 'Fortschritt'
    },
    en: {
      skip: 'Skip to content', brandA: 'Sinnvoll', brandB: 'Academy',
      loginTitle: 'Welcome to the Sinnvoll Academy',
      loginLead: 'Short, practical training for every Sinnvoll Gastro team – on your phone, tablet or computer.',
      loginForm: 'Sign in', fName: 'First and last name', fNameHint: 'This is how your name will appear on the certificate.',
      fBetrieb: 'Business', fBereich: 'Department', fLang: 'Language', choose: 'Please choose', start: 'Let’s go',
      ssoNote: 'Sign-in via Beekeeper or LumApps is being prepared. Until then, sign in here with your name.',
      savedTitle: 'Saved on this device', resume: 'Continue', remove: 'Remove',
      errName: 'Please enter your first and last name.', errBetrieb: 'Please choose your business.', errBereich: 'Please choose your department.',
      errStorage: 'Your browser does not allow saving. Progress will be lost when you close it.',
      privacyTitle: 'Privacy: what is stored?',
      hello: 'Hello {name}', homeLead: 'Choose a course. Your progress is saved automatically.',
      localNote: 'For now your progress is stored on this device only. Once the academy runs on the Sinnvoll server, you will see it on every device.',
      modulesN: '{n} modules', stOpen: 'Not started', stRun: 'In progress', stDone: 'Completed', stDue: 'Refresher due',
      ctaStart: 'Start course', ctaContinue: 'Continue', ctaCert: 'View certificate', ctaRefresh: 'Start refresher',
      progress: '{a} of {b} modules passed', yourCerts: 'Your certificates', issued: 'issued on {d}',
      allCourses: 'All courses', courseModules: 'Modules', lessonsN: '{n} lessons', lesson1: '1 lesson', minN: 'approx. {n} min',
      mPassed: 'Passed · {p} %', mRun: 'Started', mOpen: 'Open', mLocked: 'Locked',
      examTitle: 'Final exam', examDesc: '{n} questions from all modules · pass mark {p} %',
      examLocked: 'Unlocks once all module quizzes are passed.', examPassed: 'Passed · {p} %',
      certTitle: 'Certificate', certLockedBS: 'Available once all modules are passed.',
      certLockedKI: 'Available once all modules and the final exam are passed.', certReady: 'Ready to print or save as PDF.',
      tkTitle: 'Compliance toolkit', tkDesc: 'AI inventory, incident log, training record and approval checklist as templates.',
      back: 'Back', next: 'Next', toQuiz: 'To the quiz', toCourse: 'Course overview',
      lessonOf: 'Lesson {a} of {b}', keypoints: 'Key points', quiz: 'Quiz',
      quizIntro: '{n} questions · pass with {k} correct answers',
      rule1: 'Each attempt draws different questions in a different order.', rule2: 'Answers are only scored at the end – you can change them until then.',
      rule3: 'You can repeat as often as you like.', quizStart: 'Start quiz', examStart: 'Start exam',
      qOf: 'Question {a} of {b}', finish: 'Submit', pickOne: 'Please choose an answer.',
      passed: 'Passed', failed: 'Not passed yet', score: '{a} of {b} correct ({p} %)',
      wrongIntro: 'These questions were not correct:', wrongHint: 'Read the related lessons again, then start a new attempt – with new questions.',
      retry: 'New attempt', review: 'Answers', yourAnswer: 'Your answer: {a}', rightAnswer: 'Correct: {a}',
      quizDe: 'Quiz questions are currently available in German only.', relearn: 'Read again: {m}',
      courseDoneTitle: 'Course completed', courseDoneText: 'Congratulations! Your certificate is ready.',
      certHeading: 'Certificate', certCompleted: 'has successfully completed the following course:',
      certBetrieb: 'Business', certDate: 'Completed on', certNo: 'Certificate no.', certSign: 'Signature, Management, Sinnvoll Gastro',
      certPrint: 'Print or save as PDF', certRefreshBy: 'Refresher recommended by {d}',
      certLocal: 'The certificate is created on your device. Central verification of the certificate number becomes possible once the academy runs on the Sinnvoll server.',
      certMissing: 'There is no certificate for this course yet.',
      refreshConfirm: 'Start the refresher? Your previous certificate stays in your history, the quizzes start again.',
      refreshNote: 'Almost a year has passed since you completed this course. Refresh your knowledge – rules and tools change.',
      profile: 'Profile', save: 'Save', saved: 'Saved', logout: 'Sign out', deleteData: 'Delete data on this device',
      nameLocked: 'Your name is locked because a certificate has already been issued in this name.',
      confirmDelete: 'Delete all data of {name} on this device? This cannot be undone.',
      confirmRemove: 'Remove profile {name} from this device?',
      deleted: 'Data deleted', history: 'Earlier completions',
      footVersion: 'Sinnvoll Gastro · Academy {v} · legal status {d}', privacy: 'Privacy',
      copy: 'Copy', copied: 'Copied', onlyDe: 'This course is only available in German.',
      tkAdd: 'Add entry', tkDel: 'Delete entry', tkCsv: 'Export as CSV', tkEmpty: 'No entries yet.',
      tkConfirmDel: 'Delete this entry?', tkLocal: 'Entries are stored on this device. Export them regularly as CSV.',
      tkEntry: 'Entry {n}', notFound: 'This page does not exist.', toHome: 'Go to start page', profileTitle: 'Your profile',
      language: 'Language', modulePassedToast: 'Module passed', courseProgress: 'Progress'
    }
  };
  let LANG = 'de';
  const t = (k, v) => {
    let s = (I18N[LANG] && I18N[LANG][k] != null) ? I18N[LANG][k] : (I18N.de[k] != null ? I18N.de[k] : k);
    if (v) s = s.replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : ''));
    return s;
  };
  const L = (o) => (o ? (o[LANG] != null ? o[LANG] : o.de) : '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => { try { return new Date(iso).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { return iso; } };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  const ICON = {
    info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    retry: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    seal: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="9" r="6" stroke="currentColor" stroke-width="2"/><path d="M8.5 14l-1.5 7 5-2.5 5 2.5-1.5-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2"/></svg>'
  };

  /* --------------------------------------------------------------- Speicher
   * Store-Adapter. Heute: Browser (localStorage, mit Rückfall auf Arbeitsspeicher).
   * Später: Store.api mit derselben Schnittstelle gegen den Sinnvoll-Server
   * (Login über Beekeeper/LumApps, zentrale Auswertung für HR, GL und Betriebsleitungen).
   */
  const STORE_KEY = 'sinnvoll_academy_v2';
  const Store = {
    _mem: null, _warned: false,
    load() {
      try { const raw = localStorage.getItem(STORE_KEY); if (raw) { const db = JSON.parse(raw); if (db && db.profiles) return db; } } catch (e) { /* nicht verfügbar */ }
      return this._mem || { v: 2, active: null, profiles: {} };
    },
    save(db) {
      this._mem = db;
      try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); return true; }
      catch (e) { if (!this._warned) { this._warned = true; toast(t('errStorage')); } return false; }
    }
    // api: { async load(), async save(db), async report(event) } – folgt mit dem Server
  };
  let db = Store.load();
  const persist = () => Store.save(db);
  const me = () => (db.active && db.profiles[db.active]) || null;

  function legacyPrefill() {
    try {
      const v1 = JSON.parse(localStorage.getItem('sva_v1') || 'null');
      const p = v1 && v1.profiles && v1.active && v1.profiles[v1.active];
      if (!p) return {};
      return { name: typeof p === 'object' ? p.name : String(p).split('|')[0], betrieb: typeof p === 'object' ? p.prop : '' };
    } catch (e) { return {}; }
  }

  /* --------------------------------------------------------- Kursstatus */
  const course = (id) => D.courses.find((c) => c.id === id);
  const moduleOf = (c, mid) => c.modules.find((m) => m.id === mid);
  function cs(c) {
    const p = me();
    if (!p.courses[c.id]) p.courses[c.id] = { modules: {}, exam: null, completedAt: null, certId: null, history: [] };
    return p.courses[c.id];
  }
  function ms(c, m) {
    const s = cs(c);
    if (!s.modules[m.id]) s.modules[m.id] = { seen: [], quiz: null };
    return s.modules[m.id];
  }
  const peekMs = (c, m) => { const p = me(); return (p.courses[c.id] && p.courses[c.id].modules[m.id]) || null; };
  const modPassed = (c, m) => { const s = peekMs(c, m); return !!(s && s.quiz && s.quiz.passed); };
  const passedCount = (c) => c.modules.filter((m) => modPassed(c, m)).length;
  const allPassed = (c) => passedCount(c) === c.modules.length;
  const examSize = (c) => (c.exam ? c.exam.perModule * c.modules.length : 0);
  function modStatus(c, m) {
    const s = peekMs(c, m);
    if (s && s.quiz && s.quiz.passed) return 'done';
    if (s && ((s.seen && s.seen.length) || s.quiz)) return 'run';
    return 'open';
  }
  function refreshDue(c) {
    const s = me().courses[c.id];
    const v = c.certificate.validityDays;
    return !!(v && s && s.completedAt && (Date.now() - Date.parse(s.completedAt)) / 864e5 >= v - 35);
  }
  function courseState(c) {
    const s = me().courses[c.id];
    if (s && s.completedAt) return refreshDue(c) ? 'due' : 'done';
    if (c.modules.some((m) => modStatus(c, m) !== 'open')) return 'run';
    return 'open';
  }
  function courseProgress(c) {
    // Fortschritt: bestandene Module (+ Prüfung, falls vorhanden)
    const total = c.modules.length + (c.exam ? 1 : 0);
    const s = me().courses[c.id];
    const done = passedCount(c) + (c.exam && s && s.exam && s.exam.passed ? 1 : 0);
    return { done, total, pct: pct(done, total) };
  }
  function resumeHref(c) {
    const st = courseState(c);
    if (st === 'done' || st === 'due') return `#/kurs/${c.id}/zertifikat`;
    for (const m of c.modules) {
      if (modPassed(c, m)) continue;
      const s = peekMs(c, m);
      const seen = (s && s.seen) || [];
      const idx = m.lessons.findIndex((l) => !seen.includes(l.id));
      return idx === -1 ? `#/kurs/${c.id}/${m.id}/quiz` : `#/kurs/${c.id}/${m.id}/${idx + 1}`;
    }
    if (c.exam) return `#/kurs/${c.id}/pruefung`;
    return `#/kurs/${c.id}`;
  }
  function makeCertId(c) {
    const d = new Date();
    const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let r = '';
    const bytes = (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint8Array(5)) : Array.from({ length: 5 }, () => Math.floor(Math.random() * 256));
    for (const b of bytes) r += abc[b % abc.length];
    return `SVA-${c.code}-${ymd}-${r}`;
  }
  function checkCompletion(c) {
    const s = cs(c);
    if (s.completedAt || !allPassed(c) || (c.exam && !(s.exam && s.exam.passed))) return false;
    s.completedAt = new Date().toISOString();
    s.certId = makeCertId(c);
    return true;
  }
  function startRefresh(c) {
    const s = cs(c);
    if (s.completedAt) s.history.push({ completedAt: s.completedAt, certId: s.certId });
    s.completedAt = null; s.certId = null; s.exam = null;
    Object.values(s.modules).forEach((m) => { m.quiz = null; });
    persist();
  }
  const hasCert = () => Object.values(me().courses || {}).some((s) => s.certId || (s.history && s.history.length));

  /* -------------------------------------------------------------- Helfer */
  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  }
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  const firstName = (n) => String(n || '').trim().split(/\s+/)[0];
  const initials = (n) => String(n || '').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const bar = (p, label) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="${esc(label)}"><span style="width:${p}%"></span></div>`;
  const chip = (cls, txt) => `<span class="chip ${cls}">${txt}</span>`;
  const note = (txt, cls = '') => `<div class="note ${cls}">${ICON.info}<p>${txt}</p></div>`;

  function locationOptions(sel) {
    return D.locations.map((g) => `<optgroup label="${esc(g.group)}">${g.items.map((i) => `<option${i === sel ? ' selected' : ''}>${esc(i)}</option>`).join('')}</optgroup>`).join('');
  }
  function areaOptions(sel) { return D.areas.map((a) => `<option${a === sel ? ' selected' : ''}>${esc(a)}</option>`).join(''); }

  function privacyHtml() {
    const contact = CFG.contact ? ` <a href="mailto:${esc(CFG.contact)}">${esc(CFG.contact)}</a>` : '';
    if (LANG === 'en') {
      return `<p>The Sinnvoll Academy is an internal training platform of Sinnvoll Gastro Gruppe, Lucerne.</p>
      <ul><li>Stored: your name, business, department, language, lesson and quiz progress, and certificates.</li>
      <li>Where: currently only in this browser on this device. Nothing is sent to a server or to third parties. No tracking, no cookies, no external fonts.</li>
      <li>Later: once the academy runs on the Sinnvoll server, progress will be stored centrally so that HR, management and your business manager can see your training records. You will be informed before this happens.</li>
      <li>Delete: use “Delete data on this device” in your profile.</li></ul>
      <p>Questions:${contact}</p>`;
    }
    return `<p>Die Sinnvoll Academy ist eine interne Schulungsplattform der Sinnvoll Gastro Gruppe, Luzern.</p>
    <ul><li>Gespeichert werden: dein Name, Betrieb, Bereich, Sprache, dein Lern- und Quizfortschritt und deine Zertifikate.</li>
    <li>Wo: vorerst nur in diesem Browser auf diesem Gerät. Es wird nichts an einen Server oder an Dritte gesendet. Kein Tracking, keine Cookies, keine externen Schriften.</li>
    <li>Später: Sobald die Academy auf dem Sinnvoll-Server läuft, wird der Fortschritt zentral gespeichert, damit HR, Geschäftsleitung und deine Betriebsleitung deine Schulungsnachweise sehen. Darüber wirst du vorher informiert.</li>
    <li>Löschen: über «Daten auf diesem Gerät löschen» in deinem Profil.</li></ul>
    <p>Fragen:${contact}</p>`;
  }

  /* ------------------------------------------------------------ Rahmen */
  function renderTopbar() {
    const p = me();
    topbar.innerHTML = `<div class="wrap">
      <a class="brand" href="#/" aria-label="Sinnvoll Academy – ${esc(t('allCourses'))}">${esc(t('brandA'))} <b>${esc(t('brandB'))}</b></a>
      <div class="langs" role="group" aria-label="${esc(t('language'))}">
        <button type="button" data-act="lang" data-lang="de" aria-pressed="${LANG === 'de'}" lang="de">DE</button>
        <button type="button" data-act="lang" data-lang="en" aria-pressed="${LANG === 'en'}" lang="en">EN</button>
      </div>
      ${p ? `<a class="user" href="#/profil"><span class="avatar" aria-hidden="true">${esc(initials(p.name))}</span><span class="user-name">${esc(firstName(p.name))}</span><span class="sr-only"> – ${esc(t('profile'))}</span></a>` : ''}
    </div>`;
    document.querySelector('.skip').textContent = t('skip');
    foot.innerHTML = `<div class="wrap"><span>${esc(t('footVersion', { v: D.version, d: L(D.legalDate) }))}</span><a href="#/datenschutz">${esc(t('privacy'))}</a></div>`;
    document.documentElement.lang = LANG;
  }

  function view(title, html, after) {
    renderTopbar();
    main.innerHTML = html;
    document.title = title ? `${title} – Sinnvoll Academy` : 'Sinnvoll Academy';
    window.scrollTo(0, 0);
    const h = main.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); if (focusOnRender) h.focus({ preventScroll: true }); }
    focusOnRender = true;
    if (after) after();
  }
  let focusOnRender = false; // erste Anzeige: Fokus nicht verschieben

  /* ------------------------------------------------------------- Login */
  function viewLogin(errors = {}, values = null) {
    const pre = values || legacyPrefill();
    const profiles = Object.values(db.profiles);
    const courseList = D.courses.map((c) => `<li><span class="code">${esc(c.code)}</span><div><strong>${esc(L(c.title))}</strong><span>${esc(t('modulesN', { n: c.modules.length }))} · ${esc(L(c.minutes))}</span></div></li>`).join('');
    const err = (k) => (errors[k] ? `<p class="err" id="err-${k}">${esc(errors[k])}</p>` : '');
    const inv = (k) => (errors[k] ? ` aria-invalid="true" aria-describedby="err-${k}"` : '');
    view(t('loginForm'), `
      <div class="login">
        <section class="login-brand on-dark">
          <p class="eyebrow">Sinnvoll Gastro</p>
          <h1>${esc(t('loginTitle'))}</h1>
          <p class="lead">${esc(t('loginLead'))}</p>
          <ul class="login-courses">${courseList}</ul>
        </section>
        <section class="login-form">
          <div class="card">
            <h2>${esc(t('loginForm'))}</h2>
            <form data-form="login" novalidate>
              <div class="field">
                <label for="f-name">${esc(t('fName'))}</label>
                <input id="f-name" name="name" type="text" autocomplete="name" value="${esc(pre.name || '')}"${inv('name')} aria-describedby="${errors.name ? 'err-name ' : ''}h-name" required>
                <span class="hint" id="h-name">${esc(t('fNameHint'))}</span>${err('name')}
              </div>
              <div class="field">
                <label for="f-betrieb">${esc(t('fBetrieb'))}</label>
                <select id="f-betrieb" name="betrieb"${inv('betrieb')} required><option value="">${esc(t('choose'))}</option>${locationOptions(pre.betrieb)}</select>${err('betrieb')}
              </div>
              <div class="field">
                <label for="f-bereich">${esc(t('fBereich'))}</label>
                <select id="f-bereich" name="bereich"${inv('bereich')} required><option value="">${esc(t('choose'))}</option>${areaOptions(pre.bereich)}</select>${err('bereich')}
              </div>
              <fieldset class="field">
                <legend class="label">${esc(t('fLang'))}</legend>
                <div class="seg">
                  <label><input type="radio" name="lang" value="de"${LANG === 'de' ? ' checked' : ''}><span lang="de">Deutsch</span></label>
                  <label><input type="radio" name="lang" value="en"${LANG === 'en' ? ' checked' : ''}><span lang="en">English</span></label>
                </div>
              </fieldset>
              <button class="btn" type="submit" style="width:100%">${esc(t('start'))}</button>
              <p class="small muted" style="margin:14px 0 0">${esc(t('ssoNote'))}</p>
            </form>
            ${profiles.length ? `<div class="saved"><h2>${esc(t('savedTitle'))}</h2><ul>${profiles.map((p) => `
              <li><div><strong>${esc(p.name)}</strong><span>${esc(p.betrieb)}</span></div>
              <button class="btn btn-s btn-dark" type="button" data-act="use-profile" data-key="${esc(p.key)}">${esc(t('resume'))}</button>
              <button class="btn btn-s btn-ghost" type="button" data-act="remove-profile" data-key="${esc(p.key)}" aria-label="${esc(t('remove'))}: ${esc(p.name)}">${esc(t('remove'))}</button></li>`).join('')}</ul></div>` : ''}
            <details class="privacy"><summary>${esc(t('privacyTitle'))}</summary>${privacyHtml()}</details>
          </div>
        </section>
      </div>`, () => { const first = main.querySelector('[aria-invalid="true"]'); if (first) first.focus(); });
  }

  function submitLogin(form) {
    const f = new FormData(form);
    const v = { name: String(f.get('name') || '').trim().replace(/\s+/g, ' '), betrieb: f.get('betrieb') || '', bereich: f.get('bereich') || '', lang: f.get('lang') || 'de' };
    const e = {};
    if (v.name.split(' ').length < 2 || v.name.length < 4) e.name = t('errName');
    if (!v.betrieb) e.betrieb = t('errBetrieb');
    if (!v.bereich) e.bereich = t('errBereich');
    if (Object.keys(e).length) { LANG = v.lang; return viewLogin(e, v); }
    const key = slug(v.name) + '|' + slug(v.betrieb);
    const existing = db.profiles[key];
    db.profiles[key] = Object.assign(existing || { key, created: new Date().toISOString(), courses: {}, toolkit: {} }, { name: existing && hasCertFor(existing) ? existing.name : v.name, betrieb: v.betrieb, bereich: v.bereich, lang: v.lang });
    db.active = key;
    LANG = v.lang;
    persist();
    location.hash = '#/';
    render();
  }
  const hasCertFor = (p) => Object.values(p.courses || {}).some((s) => s.certId || (s.history && s.history.length));

  /* -------------------------------------------------------------- Start */
  function viewHome() {
    const p = me();
    const cards = D.courses.map((c) => {
      const st = courseState(c);
      const pr = courseProgress(c);
      const stChip = { open: chip('', t('stOpen')), run: chip('chip-run', t('stRun')), done: chip('chip-ok', t('stDone')), due: chip('chip-due', t('stDue')) }[st];
      const cta = st === 'open' ? t('ctaStart') : st === 'run' ? t('ctaContinue') : st === 'due' ? t('ctaRefresh') : t('ctaCert');
      const href = st === 'due' ? `#/kurs/${c.id}` : st === 'open' ? `#/kurs/${c.id}` : resumeHref(c);
      return `<article class="card course-card ${c.id === 'ki' ? 'ki' : ''}">
        <p class="eyebrow">${esc(c.code)} · ${esc(t('modulesN', { n: c.modules.length }))}</p>
        <h2>${esc(L(c.title))}</h2>
        <p class="desc">${esc(L(c.subtitle))}</p>
        <p class="meta"><span>${esc(L(c.minutes))}</span><span>${c.langs.map((x) => x.toUpperCase()).join(' / ')}</span></p>
        <div class="prog"><div class="prog-label"><span>${esc(t('progress', { a: passedCount(c), b: c.modules.length }))}</span><span>${pr.pct} %</span></div>${bar(pr.pct, L(c.title) + ': ' + t('courseProgress'))}</div>
        <div class="actions">${stChip}<a class="btn" href="${href}">${esc(cta)}<span class="sr-only">: ${esc(L(c.title))}</span></a></div>
      </article>`;
    }).join('');
    const certs = D.courses.filter((c) => me().courses[c.id] && me().courses[c.id].certId);
    view(t('allCourses'), `
      <section class="page"><div class="wrap">
        <div class="page-head" style="padding-top:4px">
          <p class="eyebrow">${esc(p.betrieb)} · ${esc(p.bereich)}</p>
          <h1>${esc(t('hello', { name: firstName(p.name) }))}</h1>
          <p class="lead">${esc(t('homeLead'))}</p>
        </div>
        <div class="courses">${cards}</div>
        ${certs.length ? `<section class="certs"><h2>${esc(t('yourCerts'))}</h2><ul class="cert-list">${certs.map((c) => {
          const s = me().courses[c.id];
          return `<li class="card"><span class="seal">${ICON.seal}</span><div><strong>${esc(L(c.certificate.title))}</strong><span>${esc(t('issued', { d: fmtDate(s.completedAt) }))} · ${esc(s.certId)}</span></div><a class="btn btn-s btn-ghost" href="#/kurs/${c.id}/zertifikat">${esc(t('ctaCert'))}<span class="sr-only">: ${esc(L(c.title))}</span></a></li>`;
        }).join('')}</ul></section>` : ''}
        <div style="margin-top:28px">${note(esc(t('localNote')))}</div>
      </div></section>`);
  }

  /* -------------------------------------------------------------- Kurs */
  function viewCourse(c) {
    const st = courseState(c);
    const pr = courseProgress(c);
    const s = me().courses[c.id] || {};
    const mods = c.modules.map((m) => {
      const ms_ = peekMs(c, m);
      const status = modStatus(c, m);
      const stChip = status === 'done' ? chip('chip-ok', esc(t('mPassed', { p: ms_.quiz.best }))) : status === 'run' ? chip('chip-run', esc(t('mRun'))) : chip('', esc(t('mOpen')));
      const seen = (ms_ && ms_.seen) || [];
      const nextIdx = m.lessons.findIndex((l) => !seen.includes(l.id));
      const href = status === 'done' || nextIdx === -1 ? `#/kurs/${c.id}/${m.id}/${status === 'done' ? 1 : 'quiz'}` : `#/kurs/${c.id}/${m.id}/${nextIdx + 1}`;
      return `<li><a class="card mod-card ${status}" href="${href}">
        <span class="code" aria-hidden="true">${esc(m.code)}</span>
        <span class="body"><h3><span class="sr-only">${esc(m.code)}: </span>${esc(L(m.title))}</h3><p>${esc(L(m.desc))}</p>
        <span class="foot-row"><span>${esc(m.lessons.length === 1 ? t('lesson1') : t('lessonsN', { n: m.lessons.length }))} · ${esc(t('minN', { n: m.minutes }))}</span>${stChip}</span></span></a></li>`;
    }).join('');
    const examOk = allPassed(c);
    const exam = c.exam ? (() => {
      const passed = s.exam && s.exam.passed;
      const inner = `<span class="code" aria-hidden="true">✓</span><span class="body"><h3>${esc(t('examTitle'))}</h3><p>${esc(examOk ? t('examDesc', { n: examSize(c), p: Math.round(c.exam.pass * 100) }) : t('examLocked'))}</p>
        <span class="foot-row"><span>${esc(t('examDesc', { n: examSize(c), p: Math.round(c.exam.pass * 100) }).split(' · ')[0])}</span>${passed ? chip('chip-ok', esc(t('examPassed', { p: s.exam.best }))) : examOk ? chip('chip-run', esc(t('mOpen'))) : chip('chip-lock', ICON.lock + esc(t('mLocked')))}</span></span>`;
      return examOk ? `<li><a class="card mod-card ${passed ? 'done' : ''}" href="#/kurs/${c.id}/pruefung">${inner}</a></li>` : `<li><div class="card mod-card locked" aria-disabled="true">${inner}</div></li>`;
    })() : '';
    const certOk = !!s.certId;
    const cert = `<li>${certOk ? `<a class="card mod-card done" href="#/kurs/${c.id}/zertifikat">` : '<div class="card mod-card locked">'}
      <span class="code" aria-hidden="true">${ICON.seal}</span><span class="body"><h3>${esc(t('certTitle'))}</h3><p>${esc(certOk ? t('certReady') : (c.exam ? t('certLockedKI') : t('certLockedBS')))}</p>
      <span class="foot-row"><span>${certOk ? esc(s.certId) : ''}</span>${certOk ? chip('chip-ok', esc(t('stDone'))) : chip('chip-lock', ICON.lock + esc(t('mLocked')))}</span></span>${certOk ? '</a>' : '</div>'}</li>`;
    const toolkit = c.toolkit ? `<li><a class="card mod-card" href="#/kurs/${c.id}/toolkit/inv"><span class="code" aria-hidden="true">⚒</span><span class="body"><h3>${esc(t('tkTitle'))}</h3><p>${esc(t('tkDesc'))}</p><span class="foot-row"><span>4 ${LANG === 'en' ? 'templates' : 'Vorlagen'}</span></span></span></a></li>` : '';
    const cta = st === 'open' ? t('ctaStart') : st === 'run' ? t('ctaContinue') : t('ctaCert');
    view(L(c.title), `
      <section class="hero on-dark"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">${esc(t('allCourses'))}</a></nav>
        <div class="hero-grid">
          <div><p class="eyebrow">${esc(c.code)} · ${esc(t('modulesN', { n: c.modules.length }))}</p><h1>${esc(L(c.title))}</h1><p class="lead">${esc(L(c.subtitle))}</p>
            <p class="meta"><span>${esc(L(c.minutes))}</span><span>${c.langs.map((x) => x.toUpperCase()).join(' / ')}</span></p></div>
          <div class="hero-stats"><div class="prog-label"><span>${esc(t('progress', { a: passedCount(c), b: c.modules.length }))}</span><span class="big">${pr.pct}%</span></div>${bar(pr.pct, t('courseProgress'))}
            ${st === 'due' ? `<button class="btn" type="button" data-act="refresh" data-c="${c.id}">${esc(t('ctaRefresh'))}</button>` : `<a class="btn" href="${resumeHref(c)}">${esc(cta)}</a>`}</div>
        </div>
      </div></section>
      <section class="page" style="padding-top:8px"><div class="wrap">
        ${st === 'due' ? `<div style="margin-top:22px">${note(esc(t('refreshNote')), 'note-warn')}</div>` : ''}
        ${LANG !== 'de' && !c.langs.includes(LANG) ? `<div class="lang-note">${note(esc(t('onlyDe')))}</div>` : ''}
        ${LANG !== 'de' && c.langs.includes(LANG) && c.quizLang === 'de' ? `<div class="lang-note">${note(esc(t('quizDe')))}</div>` : ''}
        <h2 class="section-title">${esc(t('courseModules'))}</h2>
        <ul class="mods">${mods}${exam}${cert}${toolkit}</ul>
      </div></section>`);
  }

  /* ----------------------------------------------------------- Lektion */
  function sideNav(c, m, current) {
    const s = peekMs(c, m) || { seen: [] };
    const items = m.lessons.map((l, i) => {
      const cls = s.seen.includes(l.id) ? 'seen' : '';
      return `<li><a class="${cls}" href="#/kurs/${c.id}/${m.id}/${i + 1}"${current === i ? ' aria-current="page"' : ''}><span class="sn" aria-hidden="true">${i + 1}</span><span class="sl">${esc(L(l.title))}</span><span class="sr-only">${esc(t('lessonOf', { a: i + 1, b: m.lessons.length }))}: ${esc(L(l.title))}</span></a></li>`;
    }).join('');
    const qcls = modPassed(c, m) ? 'passed' : '';
    return `<nav class="side" aria-label="${esc(m.code)} ${esc(L(m.title))}"><div class="side-inner">
      <a class="back" href="#/kurs/${c.id}">← ${esc(L(c.title))}</a>
      <div class="mod-head"><span class="code">${esc(m.code)}</span><h2>${esc(L(m.title))}</h2></div>
      <ol class="stepnav">${items}<li class="qstep"><a class="${qcls}" href="#/kurs/${c.id}/${m.id}/quiz"${current === 'quiz' ? ' aria-current="page"' : ''}><span class="sn" aria-hidden="true">${modPassed(c, m) ? '✓' : 'Q'}</span><span class="sl">${esc(t('quiz'))}</span><span class="sr-only">${esc(t('quiz'))}</span></a></li></ol>
    </div></nav>`;
  }

  function viewLesson(c, m, n) {
    const i = Math.min(Math.max(parseInt(n, 10) || 1, 1), m.lessons.length) - 1;
    const l = m.lessons[i];
    const s = ms(c, m);
    if (!s.seen.includes(l.id)) { s.seen.push(l.id); persist(); }
    const isLast = i === m.lessons.length - 1;
    const prev = i > 0 ? `#/kurs/${c.id}/${m.id}/${i}` : `#/kurs/${c.id}`;
    const next = isLast ? `#/kurs/${c.id}/${m.id}/quiz` : `#/kurs/${c.id}/${m.id}/${i + 2}`;
    const kp = isLast && m.keypoints ? `<aside class="keypoints on-dark" aria-labelledby="kp-h"><h2 id="kp-h">${esc(t('keypoints'))}</h2><ul>${L(m.keypoints).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></aside>` : '';
    const contentLang = l.html[LANG] != null ? LANG : 'de';
    view(`${L(l.title)} · ${m.code}`, `
      <div class="lesson-wrap">
        ${sideNav(c, m, i)}
        <article class="lesson"${contentLang !== LANG ? ' lang="de"' : ''}>
          <p class="eyebrow">${esc(m.code)} · ${esc(t('lessonOf', { a: i + 1, b: m.lessons.length }))}</p>
          <h1>${esc(L(l.title))}</h1>
          ${contentLang !== LANG ? `<div style="margin:0 0 18px" lang="${LANG}">${note(esc(t('onlyDe')))}</div>` : ''}
          <div class="prose">${l.html[contentLang]}</div>
          ${kp}
          <nav class="pager" aria-label="${esc(t('lessonOf', { a: i + 1, b: m.lessons.length }))}">
            <a class="btn btn-ghost" href="${prev}">← ${esc(i > 0 ? t('back') : t('toCourse'))}</a>
            <a class="btn" href="${next}">${esc(isLast ? t('toQuiz') : t('next'))} →</a>
          </nav>
        </article>
      </div>`, enhanceProse);
  }

  function enhanceProse() {
    main.querySelectorAll('.copybox').forEach((box) => {
      const label = box.querySelector('.cb-label');
      const text = Array.from(box.childNodes).filter((n) => n !== label).map((n) => n.textContent).join('').trim();
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-s btn-ghost copybtn'; b.textContent = t('copy');
      b.setAttribute('aria-label', `${t('copy')}: ${label ? label.textContent : ''}`);
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(text); }
        catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) { /* */ } ta.remove(); }
        b.textContent = t('copied'); setTimeout(() => { b.textContent = t('copy'); }, 1600);
      });
      box.appendChild(b);
    });
  }

  /* -------------------------------------------------------------- Quiz */
  let QS = null; // laufende Quiz-Sitzung (nur im Arbeitsspeicher)

  function drawQuiz(c, mid) {
    let items;
    if (mid === 'exam') items = c.modules.flatMap((m) => shuffle(m.quiz.pool).slice(0, c.exam.perModule).map((q) => Object.assign({ mid: m.id }, q)));
    else { const m = moduleOf(c, mid); items = shuffle(m.quiz.pool).slice(0, m.quiz.draw).map((q) => Object.assign({ mid }, q)); }
    items = shuffle(items).map((q) => ({ id: q.id, mid: q.mid, q: q.q, x: q.x, opts: shuffle(q.o.map((txt, k) => ({ t: txt, ok: k === 0 }))) }));
    return { key: `${c.id}/${mid}`, items, i: 0, ans: items.map(() => null), phase: 'q', result: null };
  }

  function quizMeta(c, mid) {
    if (mid === 'exam') return { n: examSize(c), pass: c.exam.pass, title: t('examTitle'), code: c.code };
    const m = moduleOf(c, mid);
    return { n: Math.min(m.quiz.draw, m.quiz.pool.length), pass: m.quiz.pass, title: `${t('quiz')} · ${L(m.title)}`, code: m.code };
  }

  function viewQuiz(c, mid) {
    const m = mid === 'exam' ? null : moduleOf(c, mid);
    if (mid === 'exam' && !allPassed(c)) { location.replace(`#/kurs/${c.id}`); return; }
    const meta = quizMeta(c, mid);
    const need = Math.ceil(meta.n * meta.pass);
    const deNote = LANG !== c.quizLang ? `<div style="margin:0 0 18px" lang="${LANG}">${note(esc(t('quizDe')))}</div>` : '';
    const wrapStart = m ? `<div class="lesson-wrap">${sideNav(c, m, 'quiz')}<div class="lesson">` : `<section class="quiz"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/kurs/${c.id}">← ${esc(L(c.title))}</a></nav>`;
    const wrapEnd = m ? '</div></div>' : '</div></section>';

    if (!QS || QS.key !== `${c.id}/${mid}`) {
      const prevQ = mid === 'exam' ? (me().courses[c.id] || {}).exam : (peekMs(c, m) || {}).quiz;
      view(meta.title, `${wrapStart}
        <div class="card quiz-card">
          <p class="eyebrow">${esc(meta.code)} · ${esc(mid === 'exam' ? t('examTitle') : t('quiz'))}</p>
          <h1>${esc(mid === 'exam' ? t('examTitle') : L(m.title))}</h1>
          ${deNote}
          <p class="lead">${esc(t('quizIntro', { n: meta.n, k: need }))} (${Math.round(meta.pass * 100)} %)</p>
          <ul class="rules"><li>${esc(t('rule1'))}</li><li>${esc(t('rule2'))}</li><li>${esc(t('rule3'))}</li></ul>
          ${prevQ && prevQ.passed ? `<p>${chip('chip-ok', esc(t('mPassed', { p: prevQ.best })))}</p>` : ''}
          <button class="btn" type="button" data-act="quiz-start" data-c="${c.id}" data-m="${mid}">${esc(mid === 'exam' ? t('examStart') : t('quizStart'))}</button>
        </div>${wrapEnd}`);
      return;
    }

    if (QS.phase === 'q') {
      const it = QS.items[QS.i];
      const sel = QS.ans[QS.i];
      const p = pct(QS.i, QS.items.length);
      view(meta.title, `${wrapStart}
        <div class="card quiz-card">
          <div class="qtop"><span class="eyebrow" style="margin:0">${esc(meta.code)} · ${esc(mid === 'exam' ? t('examTitle') : t('quiz'))}</span><span>${esc(t('qOf', { a: QS.i + 1, b: QS.items.length }))}</span></div>
          <div class="qbar">${bar(p, t('qOf', { a: QS.i + 1, b: QS.items.length }))}</div>
          <h1 class="sr-only">${esc(meta.title)} – ${esc(t('qOf', { a: QS.i + 1, b: QS.items.length }))}</h1>
          <form data-form="quiz" novalidate>
            <fieldset lang="${c.quizLang}">
              <legend class="qtext">${esc(it.q)}</legend>
              <div class="opts">${it.opts.map((o, k) => `<label class="opt${sel === k ? ' sel' : ''}"><input type="radio" name="opt" value="${k}"${sel === k ? ' checked' : ''}><span class="mark" aria-hidden="true"></span><span>${esc(o.t)}</span></label>`).join('')}</div>
            </fieldset>
            <p class="err" id="qerr" aria-live="polite"></p>
            <div class="qnav">
              ${QS.i > 0 ? `<button class="btn btn-ghost" type="button" data-act="quiz-prev">← ${esc(t('back'))}</button>` : '<span></span>'}
              <button class="btn" type="submit">${esc(QS.i === QS.items.length - 1 ? t('finish') : t('next'))} ${QS.i === QS.items.length - 1 ? '' : '→'}</button>
            </div>
          </form>
        </div>${wrapEnd}`, () => { const f = main.querySelector('.opt input:checked') || main.querySelector('.opt input'); if (f && focusAfterQ) f.focus(); focusAfterQ = false; });
      return;
    }

    // Ergebnis
    const r = QS.result;
    const passHtml = r.pass ? `
      <div class="result-head"><span class="result-badge">${ICON.check}</span><div><h1>${esc(t('passed'))}</h1><p>${esc(t('score', { a: r.correct, b: r.total, p: r.pct }))}</p></div></div>
      ${r.courseDone ? `<div style="margin:14px 0">${note(`<strong>${esc(t('courseDoneTitle'))}.</strong> ${esc(t('courseDoneText'))}`)}</div>` : ''}
      <div class="row" style="margin:18px 0 6px">
        ${r.courseDone ? `<a class="btn" href="#/kurs/${c.id}/zertifikat">${esc(t('ctaCert'))}</a>` : `<a class="btn" href="${resumeHref(c)}">${esc(t('ctaContinue'))} →</a>`}
        <a class="btn btn-ghost" href="#/kurs/${c.id}">${esc(t('toCourse'))}</a>
      </div>
      <h2 style="margin-top:28px;font-size:1.3rem">${esc(t('review'))}</h2>
      <ol class="review" lang="${c.quizLang}">${QS.items.map((it, k) => {
        const chosen = it.opts[QS.ans[k]]; const right = it.opts.find((o) => o.ok);
        return `<li><p class="q">${k + 1}. ${esc(it.q)}</p><p class="a">✓ ${esc(right.t)}</p>${chosen && !chosen.ok ? `<p class="y">✗ ${esc(chosen.t)}</p>` : ''}${it.x ? `<p class="x">${esc(it.x)}</p>` : ''}</li>`;
      }).join('')}</ol>` : `
      <div class="result-head"><span class="result-badge fail">${ICON.retry}</span><div><h1>${esc(t('failed'))}</h1><p>${esc(t('score', { a: r.correct, b: r.total, p: r.pct }))}</p></div></div>
      <p style="margin-top:16px">${esc(t('wrongIntro'))}</p>
      <ul class="wrong-list" lang="${c.quizLang}">${r.wrong.map((k) => `<li><span class="n">${k + 1}.</span>${esc(QS.items[k].q)}</li>`).join('')}</ul>
      <p>${esc(t('wrongHint'))}</p>
      ${mid === 'exam' ? `<ul class="small" style="margin:0 0 16px">${[...new Set(r.wrong.map((k) => QS.items[k].mid))].map((x) => { const mm = moduleOf(c, x); return `<li><a href="#/kurs/${c.id}/${mm.id}/1">${esc(t('relearn', { m: `${mm.code} ${L(mm.title)}` }))}</a></li>`; }).join('')}</ul>` : ''}
      <div class="row" style="margin-top:12px">
        <button class="btn" type="button" data-act="quiz-start" data-c="${c.id}" data-m="${mid}">${esc(t('retry'))}</button>
        ${m ? `<a class="btn btn-ghost" href="#/kurs/${c.id}/${m.id}/1">${esc(t('relearn', { m: m.code }))}</a>` : ''}
      </div>`;
    view(`${meta.title} – ${r.pass ? t('passed') : t('failed')}`, `${wrapStart}<div class="card quiz-card">${passHtml}</div>${wrapEnd}`);
  }
  let focusAfterQ = false;

  function finishQuiz(c, mid) {
    const total = QS.items.length;
    const wrong = [];
    QS.items.forEach((it, k) => { const o = it.opts[QS.ans[k]]; if (!o || !o.ok) wrong.push(k); });
    const correct = total - wrong.length;
    const p = pct(correct, total);
    const pass = correct / total >= (mid === 'exam' ? c.exam.pass : moduleOf(c, mid).quiz.pass) - 1e-9;
    const s = cs(c);
    const rec = mid === 'exam' ? (s.exam || (s.exam = { attempts: 0, best: 0, passed: false, passedAt: null })) : (ms(c, moduleOf(c, mid)).quiz || (ms(c, moduleOf(c, mid)).quiz = { attempts: 0, best: 0, passed: false, passedAt: null }));
    rec.attempts += 1; rec.last = p; rec.lastAt = new Date().toISOString();
    if (pass) { rec.best = Math.max(rec.best, p); if (!rec.passed) { rec.passed = true; rec.passedAt = rec.lastAt; } }
    const courseDone = pass && checkCompletion(c);
    persist();
    QS.phase = 'r';
    QS.result = { correct, total, pct: p, pass, wrong, courseDone };
    if (pass && !courseDone && mid !== 'exam') toast(t('modulePassedToast'));
  }

  /* -------------------------------------------------------- Zertifikat */
  function viewCert(c) {
    const s = me().courses[c.id];
    const p = me();
    if (!s || !s.certId) {
      view(t('certTitle'), `<section class="page"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/kurs/${c.id}">← ${esc(L(c.title))}</a></nav><h1>${esc(t('certTitle'))}</h1><p>${esc(t('certMissing'))}</p><a class="btn" href="${resumeHref(c)}">${esc(t('ctaContinue'))}</a></div></section>`);
      return;
    }
    const until = c.certificate.validityDays ? new Date(Date.parse(s.completedAt) + c.certificate.validityDays * 864e5).toISOString() : null;
    const certLang = c.langs.includes(LANG) ? LANG : 'de';
    const tt = (k, v) => { const keep = LANG; LANG = certLang; const r = t(k, v); LANG = keep; return r; };
    view(`${t('certTitle')} · ${L(c.title)}`, `
      <section class="cert-page"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb" style="margin-bottom:12px"><a href="#/kurs/${c.id}">← ${esc(L(c.title))}</a></nav>
        <h1 class="sr-only">${esc(t('certTitle'))}: ${esc(L(c.title))}</h1>
        <div class="cert-actions">
          <button class="btn" type="button" data-act="print">${esc(t('certPrint'))}</button>
          ${refreshDue(c) ? `<button class="btn btn-ghost" type="button" data-act="refresh" data-c="${c.id}">${esc(t('ctaRefresh'))}</button>` : ''}
        </div>
        <div class="certificate" lang="${certLang}">
          <div class="cert-top"><span class="cert-brand">Sinnvoll <b>Academy</b></span><span class="cert-id">${esc(tt('certNo'))} ${esc(s.certId)}</span></div>
          <p class="cert-title">${esc(tt('certHeading'))}</p>
          <p class="cert-sub">Sinnvoll Gastro Gruppe</p>
          <p class="cert-name">${esc(p.name)}</p>
          <p class="cert-course">${esc(tt('certCompleted'))}<strong>${esc(c.certificate.title[certLang] || c.certificate.title.de)}</strong></p>
          ${c.certificate.note ? `<p class="cert-note">${esc(c.certificate.note[certLang] || c.certificate.note.de)}${until ? ` ${esc(tt('certRefreshBy', { d: fmtDate(until) }))}.` : ''}</p>` : ''}
          <ul class="cert-mods">${c.modules.map((m) => `<li><b>${esc(m.code)}</b> ${esc(m.title[certLang] || m.title.de)}</li>`).join('')}</ul>
          <div class="cert-bottom">
            <div>${esc(tt('certBetrieb'))}<strong>${esc(p.betrieb)}</strong></div>
            <div>${esc(tt('certDate'))}<strong>${esc(fmtDate(s.completedAt))}</strong></div>
            <div><div class="sig"></div>${esc(tt('certSign'))}</div>
          </div>
        </div>
        <p class="small muted no-print" style="max-width:760px;margin:16px auto 0">${esc(t('certLocal'))}</p>
        ${s.history && s.history.length ? `<div class="no-print" style="max-width:760px;margin:20px auto 0"><h2 style="font-size:1.1rem">${esc(t('history'))}</h2><ul class="small">${s.history.map((h) => `<li>${esc(fmtDate(h.completedAt))} · ${esc(h.certId)}</li>`).join('')}</ul></div>` : ''}
      </div></section>`);
  }

  /* ----------------------------------------------------------- Toolkit */
  function viewToolkit(c, tab) {
    const meta = D.toolkit.meta;
    if (!meta[tab]) tab = 'inv';
    const p = me();
    p.toolkit = p.toolkit || {};
    const rows = p.toolkit[tab] || [];
    const M = meta[tab];
    const opts = D.toolkit.options;
    const field = (r, k) => {
      const id = `tk-${tab}-${r}-${k}`; const type = M.types[k]; const val = (rows[r] || [])[k] || '';
      const attrs = `id="${id}" data-tk="${tab}" data-r="${r}" data-k="${k}"`;
      let ctl;
      if (opts[type]) ctl = `<select ${attrs}><option value=""></option>${opts[type].map((o) => `<option${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
      else if (type === 'area') ctl = `<textarea ${attrs} rows="3">${esc(val)}</textarea>`;
      else ctl = `<input type="text" ${attrs} value="${esc(val)}">`;
      return `<div class="field${type === 'area' ? ' wide' : ''}"><label for="${id}">${esc(M.cols[k])}</label>${ctl}</div>`;
    };
    view(`${t('tkTitle')} · ${M.label}`, `
      <section class="page"><div class="wrap" lang="de">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/kurs/${c.id}">← ${esc(L(c.title))}</a></nav>
        <h1>${esc(t('tkTitle'))}</h1>
        ${LANG !== 'de' ? `<div lang="${LANG}" style="margin-bottom:12px">${note(esc(t('onlyDe')))}</div>` : ''}
        <p class="lead">${esc(t('tkDesc'))}</p>
        <nav class="tabs" aria-label="${esc(t('tkTitle'))}">${Object.keys(meta).map((k) => `<a href="#/kurs/${c.id}/toolkit/${k}"${k === tab ? ' aria-current="page"' : ''}>${esc(meta[k].label)}</a>`).join('')}</nav>
        <h2 style="font-size:1.3rem">${esc(M.label)}</h2>
        ${rows.length ? `<div class="tk-rows">${rows.map((row, r) => `
          <section class="card tk-row" aria-labelledby="tk-h-${r}"><div class="tk-row-head"><strong id="tk-h-${r}">${esc(t('tkEntry', { n: r + 1 }))}${row[0] ? ` · ${esc(row[0])}` : ''}</strong>
          <button class="btn btn-s btn-danger" type="button" data-act="tk-del" data-tab="${tab}" data-r="${r}">${esc(t('tkDel'))}<span class="sr-only"> ${r + 1}</span></button></div>
          <div class="tk-grid">${M.cols.map((_, k) => field(r, k)).join('')}</div></section>`).join('')}</div>` : `<p class="empty">${esc(t('tkEmpty'))}</p>`}
        <div class="row" style="margin:18px 0">
          <button class="btn" type="button" data-act="tk-add" data-tab="${tab}">+ ${esc(t('tkAdd'))}</button>
          <button class="btn btn-ghost" type="button" data-act="tk-csv" data-tab="${tab}"${rows.length ? '' : ' disabled'}>${esc(t('tkCsv'))}</button>
        </div>
        ${note(esc(t('tkLocal')))}
      </div></section>`);
  }

  function exportCsv(tab) {
    const M = D.toolkit.meta[tab];
    const rows = (me().toolkit || {})[tab] || [];
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const csv = '﻿' + [M.cols.map(q).join(';')].concat(rows.map((r) => M.cols.map((_, k) => q(r[k])).join(';'))).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${slug(M.label)}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.textContent = 'CSV'; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ------------------------------------------------------------ Profil */
  function viewProfile() {
    const p = me();
    const locked = hasCert();
    const done = D.courses.filter((c) => p.courses[c.id] && p.courses[c.id].certId);
    view(t('profileTitle'), `
      <section class="page"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">← ${esc(t('allCourses'))}</a></nav>
        <h1>${esc(t('profileTitle'))}</h1>
        <div class="profile-grid">
          <div class="card"><form data-form="profile" novalidate>
            <div class="field"><label for="p-name">${esc(t('fName'))}</label><input id="p-name" name="name" type="text" value="${esc(p.name)}"${locked ? ' readonly aria-describedby="p-name-lock"' : ''}>${locked ? `<span class="hint" id="p-name-lock">${esc(t('nameLocked'))}</span>` : ''}</div>
            <div class="field"><label for="p-betrieb">${esc(t('fBetrieb'))}</label><select id="p-betrieb" name="betrieb">${locationOptions(p.betrieb)}</select></div>
            <div class="field"><label for="p-bereich">${esc(t('fBereich'))}</label><select id="p-bereich" name="bereich">${areaOptions(p.bereich)}</select></div>
            <button class="btn" type="submit">${esc(t('save'))}</button>
          </form></div>
          <div class="card">
            <h2>${esc(t('yourCerts'))}</h2>
            ${done.length ? `<ul class="small">${done.map((c) => `<li><a href="#/kurs/${c.id}/zertifikat">${esc(L(c.certificate.title))}</a> · ${esc(fmtDate(p.courses[c.id].completedAt))}</li>`).join('')}</ul>` : `<p class="muted">–</p>`}
            <div class="row" style="margin-top:20px">
              <button class="btn btn-dark" type="button" data-act="logout">${esc(t('logout'))}</button>
              <button class="btn btn-danger" type="button" data-act="delete-me">${esc(t('deleteData'))}</button>
            </div>
            <details class="privacy"><summary>${esc(t('privacyTitle'))}</summary>${privacyHtml()}</details>
          </div>
        </div>
      </div></section>`);
  }

  function viewPrivacy() {
    view(t('privacy'), `<section class="page"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/">← ${esc(t('allCourses'))}</a></nav><h1>${esc(t('privacyTitle'))}</h1><div class="prose">${privacyHtml()}</div></div></section>`);
  }

  function viewNotFound() {
    view(t('notFound'), `<section class="page"><div class="wrap narrow"><h1>${esc(t('notFound'))}</h1><a class="btn" href="#/">${esc(t('toHome'))}</a></div></section>`);
  }

  /* ------------------------------------------------------------ Router */
  function render() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    const p = me();
    if (p && p.lang) LANG = p.lang;
    if (parts[0] === 'datenschutz') return viewPrivacy();
    if (!p) return viewLogin();
    if (!parts.length) return viewHome();
    if (parts[0] === 'profil') return viewProfile();
    if (parts[0] === 'kurs') {
      const c = course(parts[1]);
      if (!c) return viewNotFound();
      if (!parts[2]) return viewCourse(c);
      if (parts[2] === 'zertifikat') return viewCert(c);
      if (parts[2] === 'pruefung' && c.exam) return viewQuiz(c, 'exam');
      if (parts[2] === 'toolkit' && c.toolkit) return viewToolkit(c, parts[3]);
      const m = moduleOf(c, parts[2]);
      if (!m) return viewNotFound();
      if (parts[3] === 'quiz') return viewQuiz(c, m.id);
      return viewLesson(c, m, parts[3]);
    }
    return viewNotFound();
  }

  /* ------------------------------------------------------- Ereignisse */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const c = el.dataset.c ? course(el.dataset.c) : null;
    switch (act) {
      case 'lang': {
        LANG = el.dataset.lang;
        const p = me(); if (p) { p.lang = LANG; persist(); }
        if (!p) { // Login-Formular: Eingaben behalten
          const f = main.querySelector('form[data-form="login"]');
          const v = f ? { name: f.name.value, betrieb: f.betrieb.value, bereich: f.bereich.value } : null;
          focusOnRender = false; viewLogin({}, v); return;
        }
        focusOnRender = false; render(); break;
      }
      case 'use-profile': db.active = el.dataset.key; persist(); location.hash = '#/'; render(); break;
      case 'remove-profile': {
        const pr = db.profiles[el.dataset.key];
        if (pr && window.confirm(t('confirmRemove', { name: pr.name }))) { delete db.profiles[el.dataset.key]; if (db.active === el.dataset.key) db.active = null; persist(); viewLogin(); }
        break;
      }
      case 'quiz-start': QS = drawQuiz(c, el.dataset.m); focusAfterQ = true; render(); break;
      case 'quiz-prev': if (QS && QS.i > 0) { QS.i -= 1; focusAfterQ = true; render(); } break;
      case 'refresh': if (c && window.confirm(t('refreshConfirm'))) { startRefresh(c); QS = null; location.hash = `#/kurs/${c.id}`; render(); } break;
      case 'print': window.print(); break;
      case 'logout': db.active = null; persist(); QS = null; location.hash = '#/'; render(); break;
      case 'delete-me': {
        const p = me();
        if (p && window.confirm(t('confirmDelete', { name: p.name }))) { delete db.profiles[p.key]; db.active = null; persist(); QS = null; toast(t('deleted')); location.hash = '#/'; render(); }
        break;
      }
      case 'tk-add': { const p = me(); p.toolkit = p.toolkit || {}; (p.toolkit[el.dataset.tab] = p.toolkit[el.dataset.tab] || []).push([]); persist(); focusOnRender = false; render(); const last = main.querySelectorAll('.tk-row'); if (last.length) last[last.length - 1].querySelector('input,select,textarea').focus(); break; }
      case 'tk-del': { if (!window.confirm(t('tkConfirmDel'))) break; const p = me(); p.toolkit[el.dataset.tab].splice(Number(el.dataset.r), 1); persist(); focusOnRender = false; render(); break; }
      case 'tk-csv': exportCsv(el.dataset.tab); break;
      default: break;
    }
  });

  let tkTimer;
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.tk) {
      const p = me(); const tab = el.dataset.tk; const r = Number(el.dataset.r); const k = Number(el.dataset.k);
      p.toolkit[tab][r][k] = el.value;
      clearTimeout(tkTimer); tkTimer = setTimeout(persist, 300);
      if (k === 0) { const h = document.getElementById(`tk-h-${r}`); if (h) h.textContent = t('tkEntry', { n: r + 1 }) + (el.value ? ` · ${el.value}` : ''); }
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.name === 'opt' && QS) {
      QS.ans[QS.i] = Number(el.value);
      main.querySelectorAll('.opt').forEach((o) => o.classList.toggle('sel', o.contains(el)));
      const err = document.getElementById('qerr'); if (err) err.textContent = '';
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    const kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === 'login') return submitLogin(f);
    if (kind === 'quiz') {
      if (QS.ans[QS.i] == null) { document.getElementById('qerr').textContent = t('pickOne'); const first = f.querySelector('input'); if (first) first.focus(); return; }
      const [cid, mid] = QS.key.split('/');
      const c = course(cid);
      if (QS.i < QS.items.length - 1) { QS.i += 1; focusAfterQ = true; } else finishQuiz(c, mid);
      render();
      return;
    }
    if (kind === 'profile') {
      const p = me(); const fd = new FormData(f);
      if (!hasCert()) { const n = String(fd.get('name') || '').trim().replace(/\s+/g, ' '); if (n.split(' ').length >= 2) p.name = n; }
      p.betrieb = fd.get('betrieb'); p.bereich = fd.get('bereich');
      persist(); toast(t('saved')); focusOnRender = false; render();
    }
  });

  window.addEventListener('hashchange', () => {
    // Quiz-Sitzung verwerfen, wenn man das Quiz verlässt
    if (QS) { const h = location.hash; const [cid, mid] = QS.key.split('/'); const here = mid === 'exam' ? `#/kurs/${cid}/pruefung` : `#/kurs/${cid}/${mid}/quiz`; if (h !== here) QS = null; }
    render();
  });

  if (!D || !D.courses) { main.innerHTML = '<p class="noscript">Inhalte konnten nicht geladen werden.</p>'; return; }
  render();
})();
