"""Baut die Sinnvoll Academy v2.

Eingaben (build/): sv_raw.json, ai_raw.json, ai_toolkit.json, pools.json
Quellcode (src/): index.html, app.css, app.js
Ausgabe:
  public/            -> wird auf Vercel ausgeliefert (index.html, assets/, fonts/, robots.txt)
  preview/*.html     -> eine einzige Datei mit allem eingebettet (zum Anschauen ohne Server)
"""
import base64, html, json, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda *p: os.path.join(ROOT, "build", *p)
S = lambda *p: os.path.join(ROOT, "src", *p)
P = lambda *p: os.path.join(ROOT, "public", *p)

sv = json.load(open(B("sv_raw.json")))
ai = json.load(open(B("ai_raw.json")))
tk = json.load(open(B("ai_toolkit.json")))
pools = json.load(open(B("pools.json")))


def clean(h):
    """Altes Markup aufräumen: doppelte Titel, Inline-Styles, Tabellen scrollbar machen."""
    h = re.sub(r'<span class="c-tag">.*?</span>', "", h, flags=re.S)
    h = re.sub(r'<h2 class="c-h">.*?</h2>', "", h, flags=re.S)
    h = re.sub(r'\sstyle="[^"]*"', "", h)
    h = re.sub(r"(<table\b.*?</table>)", r'<div class="table-wrap" tabindex="0">\1</div>', h, flags=re.S)
    # Überschriften im Lerninhalt folgen direkt auf den Lektionstitel (h1) -> h2
    h = re.sub(r"<(/?)h[34]\b", r"<\1h2", h)
    h = re.sub(r"\n\s+", "\n", h).strip()
    return h


# ---------- Kurs 1: Betriebsstandards (DE/EN) ----------
BS_KEY = {
 "t1": {"de": ["Schicht immer mit Anreisen, Abreisen und Zimmerstatus starten; Late Arrivals auf die Liste und in die Übergabe.",
               "Check-in: Buchung abgleichen, Ausweis und Meldepflicht, Zahlung klären – dann Zimmer und Schlüssel.",
               "Am Desk nur Basisinfos geben, Details per Infokarte oder QR-Code.",
               "Reklamation: zuhören, zusammenfassen, entschuldigen, Lösung, dokumentieren, nach 20–60 Minuten nachfassen.",
               "Upgrades erst bei sicherer Verfügbarkeit; Preisanpassungen in Mews mit Grund und Freigabe."],
        "en": ["Start every shift with arrivals, departures and room status; put late arrivals on the list and into the handover.",
               "Check-in: match the booking, check ID and registration, settle payment – then room and key.",
               "Give only the basics at the desk; details via info card or QR code.",
               "Complaints: listen, summarise, apologise, solve, document, follow up after 20–60 minutes.",
               "Promise upgrades only when availability is certain; record price adjustments in Mews with reason and approval."]},
 "t2": {"de": ["Jedes Gespräch: Begrüssen – Bedarf – Lösung – Abschluss – Dokumentation.",
               "Bedarf zusammenfassen und bestätigen lassen, dann 1–3 Optionen mit klarem Preis.",
               "Aktiv abschliessen: «Soll ich dir das so fix einbuchen?»",
               "Alle Neureservationen in Simple Booking – nie direkt in Mews.",
               "E-Mails: klarer Betreff, eine Empfehlung, 10–15 Zeilen, immer mit Abschlussfrage."],
        "en": ["Every call: greet – needs – solution – close – document.",
               "Summarise the request and have it confirmed, then offer 1–3 options with a clear price.",
               "Close actively: “Shall I book that for you?”",
               "All new reservations go into Simple Booking – never directly into Mews.",
               "Emails: clear subject, one recommendation, 10–15 lines, always end with a closing question."]},
 "t3": {"de": ["Priorität: Anreisen und Early Check-in, dann Abreisen, dann Restant.",
               "Von oben nach unten, von sauber nach schmutzig – der Boden zuletzt.",
               "Zimmerstatus zeitnah aktualisieren, Defekte sofort melden.",
               "Schlusscheck mit dem Blick von der Tür.",
               "Fundsachen: sichern, dokumentieren, Rezeption informieren; Ausgabe nur gegen Identifikation."],
        "en": ["Priority: arrivals and early check-ins, then departures, then stayovers.",
               "Top to bottom, clean to dirty – floor last.",
               "Update room status promptly, report defects immediately.",
               "Final check: look at the room from the door.",
               "Lost property: secure, document, inform reception; hand out only against identification."]},
 "t4": {"de": ["Vor dem Service: Station, Tische, Briefing, Kasse.",
               "Getränke zuerst, Allergien immer aktiv abfragen.",
               "Bei Allergien nie «kein Problem» ohne Check mit der Küche.",
               "Qualitätscheck nach 2–3 Minuten, abräumen erst wenn alle fertig sind.",
               "In Wegen arbeiten: 1 Weg = 1 Zielkette."],
        "en": ["Before service: station, tables, briefing, till.",
               "Drinks first, always ask about allergies.",
               "Never say “no problem” about allergies without checking with the kitchen.",
               "Quality check after 2–3 minutes; clear only when everyone has finished.",
               "Work in routes: one trip = one chain of tasks."]},
 "t5": {"de": ["Übergabe nach Schema: Was? Wo? Wann? Wer? Status? Nächster Schritt?",
               "Sechs Bereiche: Gäste, Zimmer, Technik/IT, Events/F&B, Kasse, Sicherheit.",
               "Sofort eskalieren bei Gefahr, Datenschutzvorfall, grosser Kompensation oder Systemausfall mit Einfluss auf Check-ins.",
               "IT-Störungen: dokumentieren, Ticket erstellen, Workaround kommunizieren.",
               "Datenschutz: keine Zimmernummern laut, keine Auskunft ohne Identitätscheck, Bildschirm sperren."],
        "en": ["Handover pattern: What? Where? When? Who? Status? Next step?",
               "Six areas: guests, rooms, tech/IT, events/F&B, cash, security.",
               "Escalate immediately for danger, data protection incidents, large compensation or outages affecting check-ins.",
               "IT faults: document, open a ticket, communicate the workaround.",
               "Data protection: no room numbers out loud, no details without an identity check, lock your screen."]},
 "t6": {"de": ["Ablauf: Anfrage → Angebot → Bestätigung → Ablaufplan → Durchführung → Abrechnung → Feedback.",
               "Seminare: mindestens 1 Monat Vorlauf.",
               "Erst Bedarf, dann Angebot – nie mit dem Preis beginnen; Aufbau, Abbau und Pausen abfragen.",
               "30-Minuten-Check vor Start: Raum, Technik, Material, Verpflegung, Beschilderung, Kontaktperson.",
               "Nachbearbeitung mit Feedback, Learnings und Wiederbuchung."],
        "en": ["Process: enquiry → offer → confirmation → run sheet → event → invoicing → feedback.",
               "Seminars: at least one month's lead time.",
               "Needs first, then the offer – never start with the price; ask about set-up, take-down and breaks.",
               "30-minute check before start: room, tech, materials, catering, signage, contact person.",
               "Follow-up with feedback, lessons learned and rebooking."]},
 "t7": {"de": ["Für jede Aufgabe das führende System: Simple Booking, Mews, Salto, Aleno, Booking.com.",
               "Neureservationen immer in Simple Booking; Mews nur bei Systemausfall – dann intern melden.",
               "Booking.com täglich: Nachrichten, neue Buchungen, Stornos; Sonderwünsche ins PMS.",
               "VCCs vor der Ankunft belasten.",
               "Fehler als Ticket: Ziel, Fehlertext, seit wann, wer betroffen, IDs, Screenshots."],
        "en": ["Use the leading system for each task: Simple Booking, Mews, Salto, Aleno, Booking.com.",
               "New reservations always in Simple Booking; Mews only during an outage – then report it.",
               "Booking.com daily: messages, new bookings, cancellations; special requests into the PMS.",
               "Charge VCCs before arrival.",
               "Report faults as a ticket: goal, error text, since when, who is affected, IDs, screenshots."]},
}
# Beschreibung T3 versprach Inhalte (Ozongerät), die es in der Lektion nicht gibt
DESC_FIX = {"t3": {"de": "Sauberkeit, Sicherheit und reibungslose Zusammenarbeit – inkl. Lost & Found.",
                   "en": "Cleanliness, safety and smooth teamwork – incl. lost & found."}}
BS_MIN = {"t1": 10, "t2": 5, "t3": 5, "t4": 5, "t5": 5, "t6": 5, "t7": 5}

bs_modules = []
for i, m in enumerate(sv["modules"]):
    mid = f"t{i+1}"
    lessons = []
    for j, l in enumerate(x for x in m["lessons"] if x["type"] == "content"):
        lessons.append({"id": f"{mid}-l{j+1}",
                        "title": {k: l["title"][k] for k in ("de", "en")},
                        "html": {k: clean(l["html"][k]) for k in ("de", "en")}})
        lessons[-1]["html"]["en"] = lessons[-1]["html"]["en"].replace(">Datenschutz<", ">Data protection<")
    bs_modules.append({
        "id": mid, "code": m["badge"],
        "title": {k: m["title"][k] for k in ("de", "en")},
        "desc": DESC_FIX.get(mid, {k: m["desc"][k] for k in ("de", "en")}),
        "minutes": BS_MIN[mid],
        "keypoints": BS_KEY[mid],
        "lessons": lessons,
        "quiz": {"draw": 5, "pass": 0.8, "pool": pools["betriebsstandards"][mid]},
        "checklist": None,  # Trainer-Checkliste: folgt, sobald die Originale vorliegen
    })

course_bs = {
    "id": "betriebsstandards", "code": "BS",
    "title": {"de": "Betriebsstandards", "en": "Operating standards"},
    "subtitle": {"de": "Front Office, Telefon, Housekeeping, Service, Kommunikation, Events und Systeme – so arbeiten wir in allen Sinnvoll-Betrieben.",
                 "en": "Front office, phone, housekeeping, service, communication, events and systems – how we work in every Sinnvoll business."},
    "langs": ["de", "en"], "quizLang": "de",
    "minutes": {"de": "ca. 45 Minuten", "en": "approx. 45 minutes"},
    "modules": bs_modules, "exam": None, "toolkit": False,
    "certificate": {"title": {"de": "Betriebsstandards Sinnvoll Gastro", "en": "Sinnvoll Gastro operating standards"},
                    "note": None, "validityDays": None},
}

# ---------- Kurs 2: KI-Kompetenz & AI Act (DE) ----------
ki_modules = []
for m in ai["MODULES"]:
    lessons = []
    for j, l in enumerate(m["lessons"]):
        body = clean(l["b"])
        if j == 0 and m.get("intro"):
            body = f'<p class="c-lead">{html.escape(m["intro"], quote=False)}</p>\n' + body
        lessons.append({"id": f'{m["id"]}-l{j+1}', "title": {"de": l["t"]}, "html": {"de": body}})
    ki_modules.append({
        "id": m["id"], "code": m["short"],
        "title": {"de": m["title"]}, "desc": {"de": m["teaser"]},
        "minutes": 10, "keypoints": None, "lessons": lessons,
        "quiz": {"draw": 5, "pass": 0.8, "pool": pools["ki"][m["id"]]},
        "checklist": None,
    })

course_ki = {
    "id": "ki", "code": "KI",
    "title": {"de": "KI-Kompetenz & AI Act"},
    "subtitle": {"de": "Wie wir KI im Alltag sicher und sinnvoll nutzen – mit dem Wissen, das der EU AI Act von Betrieben erwartet. Rechtsstand Dezember 2026."},
    "langs": ["de"], "quizLang": "de",
    "minutes": {"de": "ca. 60–90 Minuten"},
    "modules": ki_modules,
    "exam": {"perModule": 2, "pass": 0.8},
    "toolkit": True,
    "certificate": {"title": {"de": "KI-Kompetenz & AI Act"},
                    "note": {"de": "Massnahme zur Förderung der KI-Kompetenz nach Art. 4 EU AI Act (Rechtsstand Dezember 2026)."},
                    "validityDays": 365},
}

TOOLKIT_OPTIONS = {
    "risk": ["Minimal", "Begrenzt", "Hochrisiko", "Verboten"],
    "status": ["In Prüfung", "Freigegeben", "Mit Auflagen", "Abgelehnt", "Ausser Betrieb"],
    "ampel": ["Grün", "Gelb", "Rot"],
    "decide": ["Ausstehend", "Freigegeben", "Mit Auflagen", "Abgelehnt"],
}

LOCATIONS = [
    {"group": "Hotels", "items": ["Hotel Alpenblick Weggis", "Hotel Touring Chiasso", "Landgasthof Drei Könige Entlebuch",
                                  "Casa Palmeri Roma", "Palazzo Palmeri / Noto", "Tenuta Palmeri / Sicilia"]},
    {"group": "Restaurants", "items": ["cantina1313", "feRUS", "FlowFood", "grottino1313", "Kaiserstuhl am Lungernsee",
                                       "Möwe Luzern", "Pizzeria Bären Hasliberg", "Startklar Emmen"]},
]
AREAS = ["Rezeption / Front Office", "Housekeeping", "Service & Bar", "Küche", "Seminare & Events",
         "Verkauf & Marketing", "Administration", "Betriebsleitung", "Geschäftsleitung", "Aushilfe / Temporär"]

data = {"version": "2.0.0", "legalDate": {"de": "Dezember 2026", "en": "December 2026"}, "courses": [course_bs, course_ki],
        "toolkit": {"meta": tk, "options": TOOLKIT_OPTIONS}, "locations": LOCATIONS, "areas": AREAS}

# ---------- Ausgabe ----------
os.makedirs(P("assets"), exist_ok=True)
data_js = "window.ACADEMY_DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(P("assets", "data.js"), "w").write(data_js)
shutil.copy(S("app.css"), P("assets", "app.css"))
shutil.copy(S("app.js"), P("assets", "app.js"))
shutil.copy(S("config.js"), P("assets", "config.js"))
idx = open(S("index.html")).read()
open(P("index.html"), "w").write(idx)
open(P("robots.txt"), "w").write("User-agent: *\nDisallow: /\n")
open(os.path.join(ROOT, "vercel.json"), "w").write(json.dumps({"outputDirectory": "public", "cleanUrls": False,
    "headers": [{"source": "/(.*)", "headers": [
        {"key": "X-Robots-Tag", "value": "noindex, nofollow"},
        {"key": "X-Content-Type-Options", "value": "nosniff"},
        {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"},
        {"key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()"}]},
        {"source": "/assets/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=3600"}]}]}, indent=1))

# Vorschau: alles in einer Datei, Schriften als data-URL
css = open(S("app.css")).read()
for f in os.listdir(P("fonts")):
    b64 = base64.b64encode(open(P("fonts", f), "rb").read()).decode()
    css = css.replace(f"../fonts/{f}", f"data:font/woff2;base64,{b64}")
pv = idx.replace('<link rel="stylesheet" href="assets/app.css">', f"<style>\n{css}\n</style>")
pv = pv.replace('<script src="assets/config.js"></script>', "<script>\n" + open(S("config.js")).read() + "\n</script>")
pv = pv.replace('<script src="assets/data.js"></script>', "<script>\n" + data_js.replace("</", "<\\/") + "</script>")
pv = pv.replace('<script src="assets/app.js"></script>', "<script>\n" + open(S("app.js")).read() + "\n</script>")
assert not re.search(r"(src|href)=\"assets/", pv), "Vorschau enthält noch externe Verweise"
os.makedirs(os.path.join(ROOT, "preview"), exist_ok=True)
open(os.path.join(ROOT, "preview", "Sinnvoll Academy Vorschau.html"), "w").write(pv)

n_q = sum(len(m["quiz"]["pool"]) for c in data["courses"] for m in c["modules"])
print("OK – Kurse:", len(data["courses"]), "| Module:", sum(len(c["modules"]) for c in data["courses"]),
      "| Lektionen:", sum(len(m["lessons"]) for c in data["courses"] for m in c["modules"]), "| Fragen:", n_q,
      "| data.js:", round(len(data_js) / 1024), "KB | Vorschau:", round(len(pv) / 1024), "KB")
