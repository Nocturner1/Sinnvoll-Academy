"""End-to-End-Test der Sinnvoll Academy v2 (Playwright, lokaler Server).
Prüft: Login, Validierung, Lektionen, Quiz (bestehen/durchfallen, keine Lösungen bei Fehlversuch),
Prüfung, Zertifikat, Toolkit, Sprache, Neuladen, Barrierefreiheit (axe), Konsolenfehler, externe Requests."""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8765
AXE = open("/tmp/fonts/node_modules/axe-core/axe.min.js").read()
SHOTS = os.path.join(ROOT, "build", "shots"); os.makedirs(SHOTS, exist_ok=True)
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=os.path.join(ROOT, "public"), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
URL = f"http://127.0.0.1:{PORT}/"
problems = []
axe_all = {}

def axe(pg, name):
    pg.add_script_tag(content=AXE)
    res = pg.evaluate("async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes.slice(0,2).map(x=>x.target.join(' '))}))}")
    axe_all[name] = res

def answer_quiz(pg, correct=True, n_wrong=0):
    """Beantwortet die laufende Quiz-Sitzung anhand der Daten (richtige Option = o[0] im Pool)."""
    k = 0
    while True:
        pg.wait_for_selector("legend.qtext")
        q = pg.inner_text("legend.qtext")
        opts = pg.eval_on_selector_all(".opt span:last-child", "els=>els.map(e=>e.textContent)")
        right = pg.evaluate("""(q)=>{for(const c of ACADEMY_DATA.courses)for(const m of c.modules)for(const it of m.quiz.pool)if(it.q===q)return it.o[0];return null}""", q)
        assert right in opts, (q, opts)
        pick = opts.index(right) if (correct and k >= n_wrong) else next(i for i, o in enumerate(opts) if o != right)
        pg.click(f".opt >> nth={pick}")
        last = "Auswerten" in pg.inner_text(".qnav .btn[type=submit]") or "Submit" in pg.inner_text(".qnav .btn[type=submit]")
        pg.click(".qnav .btn[type=submit]")
        k += 1
        if last: break
    pg.wait_for_selector(".result-head")
    return k

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    pg = ctx.new_page()
    errs, ext = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.on("dialog", lambda d: d.accept())
    pg.on("request", lambda r: ext.append(r.url) if not r.url.startswith((URL, "data:", "blob:")) else None)

    pg.goto(URL); pg.wait_for_selector("form[data-form=login]")
    pg.screenshot(path=f"{SHOTS}/01_login.png", full_page=True); axe(pg, "login")
    # Validierung
    pg.click("form[data-form=login] button[type=submit]")
    n_err = pg.locator(".err").count()
    if n_err != 3: problems.append(f"Login-Validierung: {n_err} Fehler statt 3")
    focused = pg.evaluate("document.activeElement.id")
    if focused != "f-name": problems.append(f"Fokus nach Fehler auf {focused}")
    pg.fill("#f-name", "Dominik Dieterich"); pg.select_option("#f-betrieb", "Hotel Alpenblick Weggis"); pg.select_option("#f-bereich", "Verkauf & Marketing")
    pg.click("form[data-form=login] button[type=submit]"); pg.wait_for_selector(".courses")
    pg.screenshot(path=f"{SHOTS}/02_home.png", full_page=True); axe(pg, "home")

    # Kurs BS
    pg.click(".course-card >> nth=0 >> a.btn"); pg.wait_for_selector(".mods")
    pg.screenshot(path=f"{SHOTS}/03_course_bs.png", full_page=True); axe(pg, "course")
    pg.click(".mod-card >> nth=0"); pg.wait_for_selector(".lesson h1")
    pg.screenshot(path=f"{SHOTS}/04_lesson.png", full_page=True); axe(pg, "lesson_bs")
    for _ in range(3):
        pg.click(".pager .btn >> nth=1"); pg.wait_for_timeout(80)
    if "/t1/quiz" not in pg.url: problems.append("Weiter-Navigation führt nicht zum Quiz: " + pg.url)
    axe(pg, "quiz_intro")
    # Durchfallen: 2 falsch -> 60 %
    pg.click("[data-act=quiz-start]"); pg.screenshot(path=f"{SHOTS}/05_quiz_q.png", full_page=True); axe(pg, "quiz_question")
    asked = []
    answer_quiz(pg, correct=True, n_wrong=2)
    txt = pg.inner_text("main")
    if "Noch nicht bestanden" not in txt: problems.append("Fehlversuch nicht erkannt")
    # Keine Lösung verraten: richtige Antworttexte der falsch beantworteten Fragen dürfen nicht auf der Seite stehen
    wrong_qs = pg.eval_on_selector_all(".wrong-list li", "els=>els.map(e=>e.textContent.replace(/^\\d+\\./,''))")
    for q in wrong_qs:
        right = pg.evaluate("(q)=>{for(const c of ACADEMY_DATA.courses)for(const m of c.modules)for(const it of m.quiz.pool)if(it.q===q)return it.o[0];return null}", q)
        if right and right in txt: problems.append("Lösung bei Fehlversuch sichtbar: " + right)
    if len(wrong_qs) != 2: problems.append(f"Falsche Fragen gelistet: {len(wrong_qs)}")
    pg.screenshot(path=f"{SHOTS}/06_quiz_fail.png", full_page=True); axe(pg, "quiz_fail")
    # Neuer Versuch -> andere Fragen?
    first = pg.evaluate("[...document.querySelectorAll('.wrong-list li')].map(e=>e.textContent).join('|')")
    pg.click("[data-act=quiz-start]")
    answer_quiz(pg, correct=True)
    if "Bestanden" not in pg.inner_text(".result-head"): problems.append("Bestehen nicht erkannt")
    pg.screenshot(path=f"{SHOTS}/07_quiz_pass.png", full_page=True); axe(pg, "quiz_pass")

    # Restliche BS-Module bestehen
    data = pg.evaluate("ACADEMY_DATA.courses.map(c=>({id:c.id,mods:c.modules.map(m=>m.id)}))")
    for m in data[0]["mods"][1:]:
        pg.goto(f"{URL}#/kurs/betriebsstandards/{m}/quiz"); pg.wait_for_selector("[data-act=quiz-start]")
        pg.click("[data-act=quiz-start]"); answer_quiz(pg)
    if "Kurs abgeschlossen" not in pg.inner_text("main"): problems.append("BS-Kursabschluss nicht angezeigt")
    pg.click("text=Zertifikat ansehen"); pg.wait_for_selector(".certificate")
    pg.screenshot(path=f"{SHOTS}/08_cert_bs.png", full_page=True); axe(pg, "cert")
    cert_id = pg.inner_text(".cert-id")
    pg.emulate_media(media="print"); pg.pdf(path=f"{SHOTS}/cert_bs.pdf", format="A4", landscape=True, print_background=True); pg.emulate_media(media="screen")

    # Neuladen: Zustand bleibt
    pg.reload(); pg.wait_for_selector(".certificate")
    if pg.inner_text(".cert-id") != cert_id: problems.append("Zertifikats-Nr. nach Neuladen verändert")

    # KI-Kurs: Prüfung gesperrt, dann alle Module + Prüfung
    pg.goto(f"{URL}#/kurs/ki/pruefung"); pg.wait_for_timeout(200)
    if "pruefung" in pg.url: problems.append("Prüfung nicht gesperrt")
    pg.goto(f"{URL}#/kurs/ki/m2/1"); pg.wait_for_selector(".lesson h1"); axe(pg, "lesson_ki")
    pg.screenshot(path=f"{SHOTS}/09_lesson_ki.png", full_page=True)
    copy_btns = pg.locator(".copybtn").count()
    for m in data[1]["mods"]:
        pg.goto(f"{URL}#/kurs/ki/{m}/quiz"); pg.wait_for_selector("[data-act=quiz-start]")
        pg.click("[data-act=quiz-start]"); answer_quiz(pg)
    pg.goto(f"{URL}#/kurs/ki"); pg.wait_for_selector(".mods")
    pg.screenshot(path=f"{SHOTS}/10_course_ki.png", full_page=True)
    pg.goto(f"{URL}#/kurs/ki/pruefung"); pg.wait_for_selector("[data-act=quiz-start]")
    pg.click("[data-act=quiz-start]"); n = answer_quiz(pg)
    if n != 14: problems.append(f"Prüfung hat {n} Fragen statt 14")
    pg.click("text=Zertifikat ansehen"); pg.wait_for_selector(".certificate")
    pg.screenshot(path=f"{SHOTS}/11_cert_ki.png", full_page=True)
    ki_note = pg.inner_text(".cert-note")

    # Toolkit
    pg.goto(f"{URL}#/kurs/ki/toolkit/inv"); pg.wait_for_selector(".tabs")
    pg.click("[data-act=tk-add]"); pg.fill("#tk-inv-0-0", "ChatGPT Team"); pg.select_option("#tk-inv-0-5", "Begrenzt"); pg.wait_for_timeout(400)
    pg.reload(); pg.wait_for_selector("#tk-inv-0-0")
    if pg.input_value("#tk-inv-0-0") != "ChatGPT Team": problems.append("Toolkit speichert nicht")
    axe(pg, "toolkit"); pg.screenshot(path=f"{SHOTS}/12_toolkit.png", full_page=True)
    with pg.expect_download() as dl: pg.click("[data-act=tk-csv]")
    csv = open(dl.value.path(), encoding="utf-8-sig").read()
    if "ChatGPT Team" not in csv: problems.append("CSV-Export leer")

    # Englisch
    pg.goto(f"{URL}#/kurs/betriebsstandards/t3/1"); pg.wait_for_selector(".lesson h1")
    pg.click("[data-act=lang][data-lang=en]"); pg.wait_for_timeout(150)
    en_h1 = pg.inner_text(".lesson h1"); en_lang = pg.evaluate("document.documentElement.lang")
    pg.screenshot(path=f"{SHOTS}/13_lesson_en.png", full_page=True); axe(pg, "lesson_en")
    pg.goto(f"{URL}#/kurs/ki/m1/1"); pg.wait_for_selector(".lesson h1")
    ki_en_note = pg.locator(".note").count()
    pg.click("[data-act=lang][data-lang=de]"); pg.wait_for_timeout(100)

    # Profil
    pg.goto(f"{URL}#/profil"); pg.wait_for_selector("form[data-form=profile]")
    ro = pg.get_attribute("#p-name", "readonly"); axe(pg, "profile")

    # Mobile
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page(); mp.on("pageerror", lambda e: errs.append("mobile: " + str(e)))
    state = pg.evaluate("localStorage.getItem('sinnvoll_academy_v2')")
    mp.goto(URL); mp.evaluate("s=>localStorage.setItem('sinnvoll_academy_v2',s)", state)
    for name, h in [("m_home", "#/"), ("m_course", "#/kurs/betriebsstandards"), ("m_lesson", "#/kurs/betriebsstandards/t1/2"), ("m_lesson_ki", "#/kurs/ki/m2/2"), ("m_cert", "#/kurs/ki/zertifikat"), ("m_toolkit", "#/kurs/ki/toolkit/inv")]:
        mp.goto(URL + h); mp.reload(); mp.wait_for_timeout(250)
        mp.screenshot(path=f"{SHOTS}/{name}.png", full_page=False)
        ov = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        if ov > 1: problems.append(f"{name}: horizontal überbreit um {ov}px")
    mp.goto(URL + "#/kurs/betriebsstandards/t2/quiz"); mp.wait_for_selector("[data-act=quiz-start]"); mp.click("[data-act=quiz-start]"); mp.wait_for_timeout(150)
    mp.screenshot(path=f"{SHOTS}/m_quiz.png", full_page=False)
    axe(mp, "mobile_quiz")
    # Login mobil (neues Profil)
    mp.evaluate("localStorage.clear()"); mp.goto(URL); mp.reload(); mp.wait_for_timeout(200); mp.screenshot(path=f"{SHOTS}/m_login.png", full_page=False)

    print("Konsolen-/Seitenfehler:", errs or "keine")
    print("Externe Requests:", ext or "keine")
    print("Kopier-Knöpfe in KI M2 L1:", copy_btns, "| EN-Titel:", en_h1, "| html lang:", en_lang, "| KI-Hinweis auf EN:", ki_en_note)
    print("Name gesperrt nach Zertifikat:", ro is not None, "| KI-Zertifikat Hinweis:", ki_note[:120])
    print("Probleme:", problems or "keine")
    print("axe-Verstösse:")
    for k, v in axe_all.items():
        if v: print(" ", k, json.dumps(v, ensure_ascii=False))
    b.close()
srv.terminate()
