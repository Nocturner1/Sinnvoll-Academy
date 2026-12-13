"""Erzeugt pools.json aus den Fragen-Entwürfen, den Längen-Korrekturen und den
nach dem Faktencheck ersetzten/ergänzten Fragen. pools.json ist danach die Quelle."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from pools_bs import BS
from pools_ki import KI
from overrides import OV

# Fragen, die nach dem Abgleich mit den Lektionen ersetzt werden (nicht durch den Inhalt gedeckt)
REPLACE = {
 ("BS", "t1", 8): ("Ein Gast kritisiert beim Check-out das Frühstück. Was tust du?",
   ["Kurz nachfragen, entschuldigen und die Lösung dokumentieren", "Erklären, dass das Frühstück von den meisten Gästen gelobt wird", "Danken und die Kritik ohne Notiz einfach weiterziehen lassen", "Auf die Bewertungsplattform verweisen, dort wird es erfasst"],
   "Check-out-Standard: Bei Kritik kurz nachfragen, entschuldigen, Lösung dokumentieren."),
 ("BS", "t2", 4): ("Welcher Betreff passt zu einer Angebots-E-Mail?",
   ["«Anfrage 12.–14. Mai | Doppelzimmer»", "«Ihre Anfrage bei uns – vielen herzlichen Dank»", "«Angebot»", "«Re: Re: Fwd: Zimmer?»"],
   "Betreff klar: Datum + Thema."),
 ("BS", "t3", 8): ("Wie machst du den Schlusscheck nach der Zimmerreinigung?",
   ["Blick von der Tür: symmetrisch, keine Fingerabdrücke, Licht aus", "Kurz das Bett prüfen, der Rest wurde ja bereits gereinigt", "Den Gast bei der Anreise fragen, ob ihm etwas aufgefallen ist", "Fotos machen und an die Rezeption zur Kontrolle schicken"],
   "Der Schlusscheck aus Gästesicht: Blick von der Tür aus."),
 ("BS", "t6", 7): ("Welche Grunddaten nimmst du bei einer Eventanfrage auf?",
   ["Datum, Zeiten, Personen, Anlass, Firma, Kontakt, Rechnungsadresse", "Nur Datum und Personenzahl, der Rest klärt sich dann vor Ort", "Budget und Wunschmenü, damit du gleich ein Angebot machen kannst", "Nur den Firmennamen und die Telefonnummer der Assistenz"],
   "Grunddaten: Datum(e), Start/Ende, Personenanzahl, Anlass, Firma, Kontaktperson, Rechnungsadresse."),
}

ADD = {
 ("BS", "t1"): [
  ("Was prüfst du vor dem Check-out auf der Rechnung?",
   ["Logis, F&B, Zusatzleistungen, Steuern, City Tax, Rabatte, Packages", "Nur den Gesamtbetrag, die Details hat das System bereits geprüft", "Nur die Minibar, weil dort am häufigsten Fehler entstehen", "Nur die City Tax, der Rest wird automatisch korrekt verbucht"],
   "Eine geprüfte Rechnung verhindert Reklamationen nach der Abreise."),
  ("Wann bietest du beim Check-in einen Upsell an?",
   ["Nur wenn er passt, z. B. Late Check-out oder Upgrade", "Immer, jeder Gast soll alle Zusatzangebote einmal hören", "Nie, Zusatzverkäufe sind Aufgabe des Sales-Teams", "Erst beim Check-out, wenn der Gast entspannt ist"],
   "Standard: Upsell nur, wenn er zum Gast passt."),
 ],
 ("BS", "t2"): [
  ("Du hast dem Gast am Telefon zwei passende Optionen genannt. Wie schliesst du ab?",
   ["Aktiv fragen: «Soll ich dir das so fix einbuchen?»", "Abwarten, bis der Gast selbst sagt, dass er buchen will", "Das Gespräch beenden und ein Angebot per Post senden", "Den Gast bitten, online selbst zu buchen, falls er will"],
   "Abschluss aktiv: Eine klare Frage führt zur Buchung."),
 ],
 ("BS", "t3"): [
  ("Du hast ein Zimmer fertig gereinigt. Was tust du mit dem Zimmerstatus?",
   ["Zeitnah aktualisieren (clean, inspected oder defekt)", "Erst am Schichtende alle Zimmer gesammelt melden", "Nichts, die Rezeption sieht das bei der Zuteilung", "Nur melden, wenn ein Gast bereits an der Rezeption wartet"],
   "Zwischenmeldungen: Zimmerstatus zeitnah aktualisieren, damit die Rezeption zuteilen kann."),
 ],
 ("BS", "t4"): [
  ("Was erledigst du vor dem Service?",
   ["Station kennen, Tische prüfen, Briefing lesen, Kasse bereit", "Nur die Tische eindecken, das Briefing folgt im Service", "Die Bestellungen der Stammgäste schon vorbereiten", "Die Getränkekarte lernen und dann kurz Pause machen"],
   "Vorbereitung: Station, Tische (Sauberkeit, Besteck, Gläser), Briefing (Specials, Allergene, Ausverkäufe), Zahlterminal und Kasse."),
  ("Ein Gast möchte sein Gericht ohne Zwiebeln und mit extra Sauce. Was gilt?",
   ["Den Wunsch wiederholen und nur zusagen, wenn du sicher bist", "Sofort zusagen, die Küche macht das in der Regel problemlos", "Ablehnen, Änderungen an Gerichten sind grundsätzlich nicht möglich", "Notieren und dem Gast sagen, er merke es dann beim Essen"],
   "Bestellaufnahme: Sonderwünsche sauber wiederholen und nur zusagen, wenn du sicher bist."),
 ],
 ("BS", "t5"): [
  ("Mehrere Gäste stehen am Desk, ein Gast fragt nach seinem Schlüssel. Was beachtest du?",
   ["Die Zimmernummer nicht laut sagen, wenn andere mithören", "Die Zimmernummer laut wiederholen, damit nichts verwechselt wird", "Den Gast bitten, seine Zimmernummer laut zu nennen", "Den Schlüssel ohne weitere Prüfung über den Desk reichen"],
   "Datenschutz: keine Zimmernummern laut sagen, wenn viele Leute mithören können."),
 ],
 ("BS", "t7"): [
  ("Simple Booking ist ausgefallen, und ein Gast will sofort buchen. Was ist richtig?",
   ["Ausnahmsweise direkt in Mews anlegen und es intern melden", "Den Gast bitten, morgen nochmals anzurufen, wenn das System läuft", "In Mews anlegen, ohne es weiterzugeben", "Die Buchung auf Papier notieren und später erfassen"],
   "Nur im Ausnahmefall (Systemausfall) direkt in Mews – dann intern melden."),
  ("Ein Gast schickt über Booking.com einen Sonderwunsch. Wohin damit?",
   ["Als kurze Notiz im Aufenthalt ins PMS übertragen", "In die Antwort an den Gast, sonst nirgends", "Auf einen Zettel am Desk für die nächste Schicht", "Nirgends, Booking.com leitet ihn automatisch weiter"],
   "Sonderwünsche gehören als kurze Notiz in den Aufenthalt im PMS."),
 ],
}

EXPLAIN = {
 ("BS", "t4", 5): "Formulierung im Standard: «Wenn du etwas Frisches möchtest, würde ich dir [Gericht] empfehlen.»",
 ("BS", "t4", 7): "Merksatz im Standard: Immer in Wegen arbeiten – 1 Weg = 1 Zielkette.",
 ("BS", "t7", 6): "Fehler und Abweichungen laufen als Helpdesk-Ticket – mit Buchungsnummer, Zeitpunkt und Screenshots.",
 ("BS", "t3", 5): "Geruch, Abfluss, Rauch: bei Auffälligkeit melden.",
 ("KI", "m3", 4): "Neue Mitarbeitende: Schulung innerhalb der ersten 30 Tage, vor dem ersten KI-Einsatz – mit Nachweis.",
}

def build(name, P):
    out = {}
    for mk, qs in P.items():
        lst = []
        for i, (q, o, x) in enumerate(qs):
            key = (name, mk, i)
            if key in REPLACE:
                q, o, x = REPLACE[key]
            elif key in OV:
                o = OV[key]
            x = EXPLAIN.get(key, x)
            lst.append({"q": q, "o": o, "x": x})
        for q, o, x in ADD.get((name, mk), []):
            lst.append({"q": q, "o": o, "x": x})
        for j, item in enumerate(lst):
            item["id"] = f"{mk}-{j+1:02d}"
        out[mk] = lst
    return out

pools = {"betriebsstandards": build("BS", BS), "ki": build("KI", KI)}
# Qualitätsprüfung: 4 Optionen, keine Duplikate, richtige Antwort nicht systematisch die längste
for cid, P in pools.items():
    tot = longest = 0
    for mk, qs in P.items():
        for it in qs:
            o = it["o"]; assert len(o) == 4 and len(set(o)) == 4, it
            L = [len(s) for s in o]; tot += 1
            if L[0] == max(L) and L.count(max(L)) == 1: longest += 1
    print(cid, "Fragen:", tot, "| richtige = längste:", longest, {k: len(v) for k, v in P.items()})
json.dump(pools, open(os.path.join(os.path.dirname(__file__), "pools.json"), "w"), ensure_ascii=False, indent=1)

# --- Längen-Rang ausgleichen: die richtige Antwort soll weder fast immer die längste
#     noch fast immer die zweitlängste sein. Schlüssel: Fragen-ID -> {Optionsindex: neuer Text}
FIX = {
 "t1-01": {1: "Die Belegung der nächsten Woche im Channel Manager"},
 "t1-07": {1: "Erst beim Check-out, um ihn nicht zu stören"},
 "t4-08": {1: "Möglichst viele Wege in kurzer Zeit gehen"},
 "t5-06": {1: "Neu starten und niemandem etwas davon sagen"},
 "t6-05": {1: "Nur, ob der Raum offen und geheizt ist"},
 "t7-06": {1: "Nichts, die Stornierung läuft automatisch"},
 "t7-08": {1: "Nur das System und die Dringlichkeit"},
 "t1-02": {2: "Die Buchung als No-Show markieren, falls er sich nicht vorher meldet", 3: "Den Zimmerschlüssel gut sichtbar und offen auf dem Desk bereitlegen"},
 "t1-04": {2: "Keine Infos, er kann ja später jederzeit an der Rezeption anrufen", 3: "Nur die Rechnungsdetails und die Stornobedingungen des Aufenthalts"},
 "t1-05": {2: "Nie, Upgrades entscheidet ausschliesslich die Direktion des Hotels"},
 "t3-07": {2: "Dem nächsten Gast im Zimmer übergeben, er kann es ja weitergeben"},
 "t4-06": {2: "Keine Empfehlung, der Gast soll ganz in Ruhe selbst wählen", 3: "Das teuerste Gericht der Karte empfehlen, das lohnt sich"},
 "t4-07": {2: "Den Koch an den Tisch holen und selbst nichts weiter dazu sagen"},
 "t5-04": {2: "Wenn ein Gast ausdrücklich nach der Direktion oder dem Inhaber fragt"},
 "t5-05": {3: "Die Gäste vorsorglich und ohne Rückfrage an einen anderen Betrieb verweisen"},
 "t5-08": {2: "Einen Gast bitten, kurz auf den Desk und das Telefon aufzupassen", 3: "Die Meldescheine stapeln, damit es am Desk ordentlich aussieht"},
 "t6-07": {2: "Feedback nur einholen, wenn es Probleme gab, sonst einfach abschliessen"},
 "t7-07": {2: "Abwarten, das gleicht sich über Nacht zwischen den Systemen von selbst ab"},
 "t7-09": {2: "In Mews anlegen und es nicht weitergeben, damit kein Aufwand entsteht", 3: "Die Buchung auf Papier notieren und irgendwann später im System erfassen"},
 "t2-08": {2: "Drei Zeilen, ohne Bedingungen und ohne Abschlussfrage"},
 "t3-08": {2: "Ausgabe nur, wenn der Gegenstand einen hohen Wert hat"},
 "t4-03": {2: "Gleich die Bestellung für alle Gänge auf einmal aufnehmen"},
 "t2-06": {2: "Die komplette Preisliste aller Kategorien und Pakete"},
 "m1-01": {1: "Es schlägt jede Antwort in einer geprüften Faktendatenbank nach"},
 "m1-04": {1: "Die KI verweigert die Antwort auf eine heikle Frage"},
 "m2-02": {1: "Nur wenn der Betrieb Mitglied eines EU-Verbands ist"},
 "m2-05": {1: "KI, die Speisekarten ins Englische übersetzt"},
 "m3-05": {1: "Saisonkräfte sind von Art. 4 ausgenommen"},
 "m4-02": {1: "Die private App liefert schlechtere Antworten"},
 "m5-08": {1: "Nichts sagen, damit der Gast den Wechsel nicht merkt"},
 "m6-05": {1: "Innerhalb von 24 Stunden, unabhängig vom Risiko"},
 "m7-07": {1: "Sie gehen direkt raus, wenn die KI sie geprüft hat"},
 "m4-05": {1: "Einmal jährlich im Rahmen des Jahresabschlusses"},
 "m1-02": {2: "Den Text verwerfen, weil KI grundsätzlich keine Gästemails schreiben darf"},
 "m2-07": {2: "Pauschal 35 Mio. €, unabhängig von der Grösse des Betriebs", 3: "Es gibt für KMU im AI Act grundsätzlich keine Bussgelder"},
 "m2-08": {2: "Der AI Act gilt in der Schweiz direkt, genau wie in der EU", 3: "Für KI gelten in der Schweiz derzeit überhaupt keine Regeln"},
 "m3-03": {2: "Nur Führungskräfte werden geschult, sie geben es dann weiter", 3: "Jede Rolle wählt ihre Inhalte frei und selbst aus"},
 "m3-04": {2: "Nur das Datum der Schulung und die Unterschrift der Leitung"},
 "m3-07": {2: "Die Verantwortung liegt dann vollständig und allein beim Anbieter"},
 "m4-01": {2: "Weil sonst die Lizenzen der eingesetzten Tools ungültig werden"},
 "m4-03": {3: "Bietet der Anbieter zusätzlich auch eine App für das Handy an?"},
 "m4-06": {2: "Das Tool sofort verbieten und danach nicht weiter nachfragen"},
 "m4-07": {2: "Komplett verboten, auch für allgemeine Recherche ohne Bezug", 3: "Erlaubt, wenn die eingegebenen Daten danach gelöscht werden"},
 "m5-02": {2: "Der Chat wird automatisch der Aufsichtsbehörde gemeldet", 3: "Der Gast muss vorher die AGB und den Datenschutz bestätigen"},
 "m5-05": {2: "Die Gäste selbst, weil sie den Chat freiwillig und kostenlos benutzen"},
 "m6-02": {2: "Den Bot löschen und den Vorfall intern nicht weitergeben, um Ärger zu vermeiden"},
 "m6-04": {2: "Einen öffentlichen Post zum Vorfall auf Instagram und Facebook vorbereiten"},
 "m6-06": {2: "Die Abteilung führt eine eigene, private Liste ihrer Tools", 3: "Der Anbieter des Tools entscheidet selbst über die Freigabe"},
 "m7-01": {2: "Daten sind egal, solange am Ende das Ergebnis stimmt"},
 "m7-02": {3: "Die KI darf für Küchenmitteilungen grundsätzlich nie genutzt werden"},
 "m7-03": {2: "Anonymisierte Prompts sind immer kürzer und darum genauer"},
 "m7-05": {2: "Die gewünschte Wortanzahl des fertigen Textes", 3: "Die Sprache, in der die Antwort verfasst wird"},
 "m7-06": {2: "Die Zielgruppe des Textes und den gewünschten Stil", 3: "Die gewünschte Länge und das Format der Antwort"},
 "m7-08": {2: "Ein günstiger Preis, viele gute Bewertungen und ein bekannter Markenname"},
 "m1-06": {2: "Darauf, dass die KI möglichst keine Fachbegriffe verwendet"},
}
import collections
for cid, P in pools.items():
    c = collections.Counter()
    for mk, qs in P.items():
        for it in qs:
            for i, t in FIX.get(it["id"], {}).items():
                assert i > 0
                it["o"][i] = t
            assert len(set(it["o"])) == 4
            L = [len(s) for s in it["o"]]
            c[sorted(range(4), key=lambda i: (-L[i], i)).index(0) + 1] += 1
    print(cid, "Längen-Rang der richtigen Antwort:", dict(sorted(c.items())))
json.dump(pools, open(os.path.join(os.path.dirname(__file__), "pools.json"), "w"), ensure_ascii=False, indent=1)
