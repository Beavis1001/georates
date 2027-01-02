# CLAUDE.md – georates (Frontend)

> **ENTWURF (21.09.2026)** aus einer Session ohne Live-Zugang zu Vercel, Proxy und Booking. Christophers
> Claude-Session: bitte jede Aussage gegen den Code pruefen, Fehlendes ergaenzen (vor allem alles, was nur
> der Betreiber weiss: Deploy-Ablauf, Vercel-Einstellungen, Umgang mit dem Proxy-Account, Auswertung der
> Log-Tabelle), Falsches streichen - und danach diesen Kasten entfernen.

Arbeitsregeln fuer Claude-Code-Sessions in diesem Repo. Wird bei jedem Sessionstart gelesen.
Offene Punkte stehen in `OFFEN.md` im Repo `georates-price-api`, nicht hier.

## Was das ist

Statische Seite georates.tech auf GitHub Pages (Branch `main`, kein Build-Schritt, kein Framework).
Ruft die Preis-API im Repo `georates-price-api` (Vercel) auf. Betreiber: Christopher (GitHub Beavis1001).

| Datei | Aufgabe |
|---|---|
| `index.html` | Startseite: Formular in zwei Schritten, Ergebnis, Best-of, Ein-Klick-Abschnitt. Nur Markup und CSS, KEIN Inline-JS |
| `logo.png`, `logo@2x.png`, `favicon*.png`, `favicon.ico`, `icon-*.png`, `apple-touch-icon.png` | Bildmarke und Wortmarke (seit 21.09.2026). Icons sind aus der hochaufgeloesten Bildmarke eng beschnitten gerendert; Favicon randlos, maskable und Apple mit weissem Grund und Rand |
| `app.js` | Gesamte Logik der Startseite: Zimmer laden, Link-Pruefung, Preis-Check mit Stream, Ergebnis, Laenderauswahl, Permalink, Best-of, Share-Target/Bookmarklet |
| `pwa.js` | Service-Worker-Registrierung und Installations-Hinweis, auf allen Seiten |
| `i18n.js` | Laufzeit + deutsches Woerterbuch inline; `i18n/<code>.json` fuer en, es, fr, it, nl werden nachgeladen |
| `tokens.css` | Einzige Quelle der Farb- und Schrift-Tokens; `app.css` (Tools), `legal.css` (Rechtstexte, Ratgeber) bauen darauf |
| `budget.html`, `packliste.html`, `gruppenkosten.html` + `budget.js`, `packliste.js`, `gruppenkosten.js` | Rechner, laufen komplett im Browser; Logik seit 21.09.2026 ausgelagert, dieselbe strenge CSP wie die Startseite |
| `booking-laenderpreise.html`, `hotel-vpn-guenstiger-buchen.html`, `booking-aus-japan-buchen.html`, `booking-indien.html`, `booking-usa.html`, `booking-laender-ranking.html`, `booking-tuerkei.html`, `booking-aegypten.html`, `hotel-vpn-eu-geoblocking.html`, `booking-kolumbien.html`, `booking-genius-rabatt.html`, `booking-mobile-rate.html`, `booking-bezahlt-rabatt.html`, `booking-steuern-gebuehren.html`, `booking-landeswaehrung-bezahlen.html`, `kreditkarte-ohne-auslandseinsatzentgelt.html`, `revolut-oder-wise-hotel.html`, `bestes-vpn-hotel-buchen.html`, `booking-vpn-legal.html`, `booking-nicht-erstattbar.html`, `hotel-direkt-oder-booking.html`, `cahootravel-alternative.html`, `geoprice-alternative.html`, `booking-preisvergleich-tools.html`, `pricemice-alternative.html`, `booking-georgien.html`, `booking-hotelketten-laenderpreise.html`, `booking-deutschland-am-guenstigsten.html`, `laenderpreis-report-q4-2026.html`, `booking-thailand-guenstiger.html`, `booking-tuerkische-riviera-guenstiger.html` | SEO-Ratgeber in allen Sprachen (`SEITEN`). Laendertabelle und die Gesamtzahlen auf Ranking, Ueberblick, Japan, USA, Indien, VPN-Ablauf und den Tool-Seiten: nur Abfragen ab 19.11.2026 (Parser v11, Cache leer). Letzte Abfrage 13.12.2026: 24 mit berechenbarer Ersparnis, 10 davon mindestens 1 %, Median 0,65 %. Indien 6 Mal (Median 5,05 %), sonst Einzeltreffer. Schnitt und Maximum stehen nicht in der Tabelle. Vier aufgeloeste Funde (zwei New York, Tunesien, Thailand) sind herausgerechnet. Preise sind die der Hotelseite; Reinigung und Touristensteuer erst im Buchungsschritt sieht der Vergleich nicht. Dieselben Definitionen gelten fuer die aelteren Ratgeber (Tuerkei, Aegypten, EU-Geoblocking, Kolumbien, Genius, Handy-Rate, Bezahlt-Rabatt, Steuern, Landeswaehrung, Kreditkarte, Revolut/Wise, VPN-Auswahl, VPN-Recht, nicht erstattbar, Direktbuchung): Article-Datum und sichtbare Standzeile 13.12.2026. Einzeltreffer werden nicht als Median oder Maximum ausgewiesen; duenne Quoten stehen mit Fallzahl. Anbieterangaben Karte und VPN bleiben vom 30.11.2026, AGB-Zitat 15.09.2025 (abgerufen 07.12.2026), Stiftung Warentest test 1/2020 (veroeffentlicht 27.12.2019). Die 113 bei ExpressVPN sind Laender auf der Serverliste, nicht die GeoRates-Zaehlung. Karten und VPNs sind nicht getestet; Affiliate-Plaetze bleiben HTML-Kommentare. Das Bezahlt-Kennzeichen haengt an der Abfrage, nicht am Land. Die Tuerkei gehoert nicht zu den 15 Messlaendern (seit 17.11.2026 Georgien statt Indonesien). AGB-Zitate: deutsche Booking-Fassung vom 15.09.2025 (abgerufen 07.12.2026). Stiftung Warentest test 1/2020 (veroeffentlicht 27.12.2019). Anbieterangaben CahooTravel, GeoPrice, PriceMice und Arbitrica nicht selbst getestet (PriceMice-Seite 10.12.2026, die drei Tool-Seiten 14.12.2026). Georgien, Hotelketten und Deutschland-am-guenstigsten: Fenster 19.11.–20.12.2026, 40 berechenbare Abfragen, Article-Datum und sichtbare Standzeile 21.12.2026. Georgien: 33 Sitzungen mit Preis, 31 direkte DE-Vergleiche, Median 0,22 %, 0 stabile Alleinsiege. Hotelketten: 9 Abfragen grosser internationaler Ketten, 0 stabile Treffer, kein Ketten-Median. Deutschland: 24 von 40 ohne Fund ab 1 % (60,0 %), 11 stabile Funde (27,5 %). Einzeltreffer nicht als Median ausweisen. Q4-Report, Thailand und Tuerkische Riviera: Fenster 19.11.–27.12.2026, 48 berechenbare Abfragen, Article-Datum und sichtbare Standzeile 28.12.2026. Q4 vorlaeufig bis 27.12. Report: 31 von 48 ohne Fund ab 1 % (64,6 %), 12 stabile Treffer (25,0 %), Median 0,30 %. Thailand: 4 Abfragen, 2 Hotels, 2 berechenbar, kein Thailand-Median. Tuerkische Riviera: ein doppelt gemessenes All-Inclusive-Hotel am 27.12.2026, 0 % Ersparnis, keine Riviera-Quote. Einzeltreffer nicht als Median ausweisen. |
| `sw.js`, `manifest.webmanifest` | PWA; Manifest hat `share_target` fuer Booking-Links aus dem Teilen-Menue |
| `test/check.js` | i18n-Vollstaendigkeit, fremde Hosts, Inline-Skripte und CSP auf allen Seiten, Syntax, Leck-Check |
| `test/e2e.js` | Playwright im echten Chromium mit gemockter API: Zwei-Schritte-Formular, Stream, Streuung, Enter-Verhalten, Rechner. `test/package.json` nur dafuer |

## Befehle

```bash
node tools/build-langs.js                # Sprachfassungen /en /es /fr /it /nl + sitemap.xml erzeugen
node test/check.js                       # vor jedem Push; laeuft auch als GitHub Action
cd test && npm install && npx playwright install chromium && node e2e.js   # E2E, ebenfalls Action
python3 -m http.server 8765              # lokal ansehen; fetch() auf i18n/*.json braucht http, nicht file://
```

Die API laesst sich lokal nicht mitstarten. `test/e2e.js` mockt die Aufrufe an
`georates-price-api.vercel.app` und Turnstile mit Playwright `page.route` (Antwortformate: JSON fuer
`rooms`, NDJSON-Zeilen `meta`, `country`, `update`, `summary` fuer den Preis-Check) und startet einen
eigenen kleinen Server. Neue Ablaufregeln im Formular gehoeren dort als Pruefung hinein; der
Text-Check sieht sie nicht, so ging am 21.09.2026 der Enter-Fehler live.

## Regeln, die nicht verhandelbar sind

1. **Kein Inline-JavaScript, auf keiner Seite.** Jede Seite traegt eine Content-Security-Policy
   mit `script-src 'self'` (die Startseite zusaetzlich `challenges.cloudflare.com`). Neue Logik
   gehoert in eine eigene `.js`-Datei; ein Inline-`<script>` oder ein `'unsafe-inline'` in der CSP
   laesst den Check rot werden und den Browser das Skript stumm blockieren. Externe Skripte, Bilder oder
   Styles von fremden Hosts sind ebenfalls tabu: Die Datenschutzerklaerung verspricht, dass beim
   Seitenaufruf keine Daten an Dritte gehen. Genau daran sind die Footer-Badges gescheitert.
2. **Jeder sichtbare Text laeuft ueber i18n.** Statischer Text bekommt `data-i18n="<key>"` (oder
   `-placeholder`, `-title`, `-aria`), dynamischer Text in `app.js` laeuft ueber `t('<key>', vars)`.
   Jeder Schluessel muss in `i18n.js` (de) UND in allen fuenf JSON-Dateien stehen, der Check erzwingt
   das. Antwortgruende der API brauchen `err_<reason>`.
3. **Nutzereingaben und API-Antworten immer escapen**, bevor sie in `innerHTML` landen (`escHtml`).
   Gilt auch fuer Zimmernamen, Hotelnamen und `href`-Werte.
4. **Keine echten Suchen im Repo.** Beispiel-Links und Reisedaten werden erfunden; `// leck-check-ok:
   <Begruendung>` fuer bewusste Ausnahmen. Das gilt auch fuer Testdaten und Screenshots.
5. **Frontend und API gehoeren zusammen.** Wer Request-Felder, Antwortgruende oder das Stream-Format
   aendert, aendert beide Repos. Aktuell verlangt die API einen Turnstile-Token auch fuer den
   Zimmer-Abruf; ein Frontend ohne Token bekommt `bot_check_failed`.
6. **Service-Worker-Cache versionieren.** Neue oder umbenannte Dateien in `ASSETS` eintragen und
   `CACHE` in `sw.js` hochzaehlen, sonst liefern installierte Apps alte Dateien aus.
7. **Sprachfassungen nach jeder Textaenderung neu erzeugen.** `index.html`, `budget.html`,
   `gruppenkosten.html`, `packliste.html` und `ratgeber.html` sind die Quelle; `/en/`, `/es/`, `/fr/`, `/it/`,
   `/nl/` und `sitemap.xml` werden daraus von `tools/build-langs.js` erzeugt und mit eingecheckt
   (GitHub Pages liefert das Repo direkt aus, es gibt weiterhin keinen Build beim Deployen).
   Wer eine Quelldatei oder eine Sprachdatei anfasst und das Erzeugen vergisst, laesst
   `test/check.js` rot werden. **Die erzeugten Dateien nie von Hand bearbeiten** - die Aenderung
   waere beim naechsten Lauf weg. Die beiden `ld+json`-Bloecke im Ratgeber werden ebenfalls
   erzeugt (aus den `rat_*`-Schluesseln), damit die FAQ-Auszeichnung wortgleich mit dem
   sichtbaren Text und in derselben Sprache ist - Google beanstandet sonst die Auszeichnung.
   Grund fuer die Adressen: bis 11/2026 gab es nur
   `georates.tech/` mit `lang="de"`; ausserhalb des deutschsprachigen Raums war die Seite
   fuer Suchmaschinen schlicht nicht vorhanden.

## Fachliche Entscheidungen, die man kennen muss

- **Ein Formular, nicht zwei.** Die Kopie am Seitenende wurde durch einen Aufruf ersetzt; Nav-CTA und
  Aufruf zeigen auf `#suche`.
- **Formular in zwei Schritten** (seit 21.09.2026): Schritt 1 = Link, Turnstile, "Zimmer laden".
  Schritt 2 (`#step2`, Zimmer, Verpflegung, Storno, Nutzerpreis, Laenderauswahl, Absenden) bleibt
  `hidden`, bis Zimmer geladen sind oder "Oder Zimmernamen selbst eintragen" (`#manual-entry`)
  geklickt wurde. Der Ausweg zur Handeingabe muss auch nach einem fehlgeschlagenen Abruf sichtbar
  bleiben. Turnstile steht VOR dem Lade-Knopf, weil der Zimmer-Abruf den Token braucht. Enter im
  Link-Feld loest "Zimmer laden" aus, nicht das Absenden: Der Absende-Knopf in Schritt 2 ist auch
  versteckt der Standard-Knopf des Formulars, und Enter fuehrte zu "Bitte ein Zimmer auswaehlen",
  bevor es Zimmer gab. Solange Schritt 2 zu ist, leitet der Submit-Handler auf den Lade-Knopf um.
- **Preisstreuung offen zeigen** (seit 21.09.2026): Deal-Tags je Land (`deals`), beide Ausgangspreise
  bei Streuung (`samples`, `baselineSamples`), "Fund bestaetigt" / rot "nicht stabil"
  (`confirmation`), optionales Feld "Preis, den du gerade siehst" (`userPrice`). Stream-Typ
  `update` ersetzt die Zeile eines Landes in der Live-Tabelle, statt sie anzuhaengen. Prozentwerte
  ueber `pctText()` lokalisieren (2,2 statt 2.2).
- **Smartphone-Zeile** (seit 21.09.2026, nur wenn die API mit `MOBILE_CHECK=1` laeuft): Stream-Typ
  `mobile` und `summary.mobile` tragen denselben Abruf mit Handy-Profil. Sie steht als eigene Zeile
  mit Plakette "Smartphone" direkt unter dem Ausgangsland, NICHT in `results` (Geraet ist kein
  Land) und bekommt einen eigenen Hinweis ohne VPN-Schritt (`idx_res_mobile_*`). Ohne Flag kommt
  nichts davon, das Frontend muss beides koennen.
- **Genius steckt nicht im gemessenen Preis** (16.11.2026): `idx_step2_text` liest den ausgeloggten
  Preis, in allen Laendern gleich gemessen, verlinkt `booking-genius-rabatt.html` und sagt, dass der
  eigene Preis eingeloggt niedriger sein kann – dann gehoert er ins Preisfeld. Nicht behaupten, der
  Preis sei inklusive Genius-Rabatt und jedes Konto bekomme ihn. Dieselbe Aussage steht auf der
  Genius-Seite und in `llms.txt`.
- **Handy-Rate** (15.12.2026): Die 57 Messungen bis 15.11.2026 und die Einzelwerte 3,4 / 5,2 / 7,0 /
  10,0 / 10,1 % stehen nicht mehr auf der Seite. Der geloggte Handy-Prozentsatz ab dem 19.11. ist kein
  sauberer Vergleich mit dem Computer-Preis, deshalb keine neue Quote. Bookings eigene Regel bleibt:
  eine Handy-Rate muss mindestens 10 % betragen.
- **Kolumbien** (15.12.2026): Die 178 Abfragen und „15 gegen 14“ gelten nicht mehr. Im Fenster ab
  dem 19.11.2026 war Kolumbien in 0 von 24 Abfragen das guenstigste Land mit mindestens 1 %. Der
  Vergleich mit Deutschland (25 Abfragen mit beiden Preisen): 6 Mal mindestens 1 % guenstiger, 12 Mal
  innerhalb von 1 %, 7 Mal mindestens 1 % teurer. Kein Median aus null Treffern.
- **Verpflegung steht auf "Egal".** "Fruehstueck" als Standard erzeugte "kein Preis"-Faelle. Nach
  "Zimmer laden" ist das erste Zimmer sofort ausgewaehlt und Verpflegung/Storno werden mit den
  Optionen befuellt, die es fuer dieses Zimmer wirklich gibt; dafuer muss ein `change`-Event
  ausgeloest werden, nicht nur `selectedIndex` gesetzt.
- **Waehrend der Check laeuft, wird nichts bewertet.** Die Live-Tabelle zeigt nur Zahlen und
  Fortschritt; Hervorhebung und Ersparnis kommen erst mit `summary`. Ein Vorsprung unter der Schwelle
  (`relevantThresholdPct`, 1 % oder 3 % bei Umrechnung) wird nicht als Fund dargestellt.
- **Booking-Link aus drei Wegen:** `?link=` (Bookmarklet), `?url=`/`?text=` (Share Target),
  `?r=<id>` (Permalink). Der Link wird uebernommen und aus der Adresszeile entfernt
  (`history.replaceState`), damit er nicht in Verlauf und Screenshots bleibt.
- **Laendernamen** kommen aus `Intl.DisplayNames` in der aktuellen Sprache; die deutsche Liste in
  `app.js` ist nur der Rueckfall.
- **Footer-Links zu den Launch-Plattformen sind Textlinks**, keine Bilder. Bedingung fuer den
  kostenlosen Eintrag dort, aber ohne Requests an fremde Server.
- **SEO-Ratgeber** stehen in `SEITEN` und haben Sprachadressen. Eine Seite ohne Uebersetzung
  gehoert nach `NUR_DEUTSCH`. Nie deutschen Text in `i18n/en.json` (und es/fr/it/nl) kopieren, nur
  damit `test/check.js` schweigt: der Check wertet Langtext als unuebersetzt, wenn er in
  allen fuenf Sprachen gleich ist oder in einer einzelnen Datei woertlich Deutsch bleibt. `data-i18n-lock="de"` ist nur fuer Seiten, die eine Sprache behalten sollen.
  Empfehlungsplaetze fuer VPN und Karte sind HTML-Kommentare, keine sichtbaren Platzhalter und keine Links.
- **Farb-Tokens folgen dem Logo** (`tokens.css`: `--navy-dark #011d3a`, `--accent #028659`); dieselben
  Werte stehen als `theme-color` in allen Seiten und im Manifest. Keine Hex-Farben in HTML/JS
  hartkodieren, immer Tokens.
- **Mobil:** unter 760 px Hamburger-Menue, Wortmarke 28 px, Beispielkarte hinter der Ueberschrift, SVG-Anleitung
  ausgeblendet (Schrift skalierte auf ~7 px). Kein horizontales Scrollen bei 390 px.

## Rechtstexte

`impressum.html`, `datenschutz.html`, `agb.html` sind in sechs Sprachen ueber i18n gepflegt. Wer eine
Datenverarbeitung ergaenzt (neuer Dienst, neuer Zweck, neue Speicherung), ergaenzt die
Datenschutzerklaerung in allen sechs Sprachen und setzt `common_stand_*` auf den neuen Monat.

## Stil

- Kommentare erklaeren das WARUM mit Datum und Anlass. Deutsch, im Code ohne Umlaute; in Texten fuer
  Nutzer mit Umlauten.
- Commit-Nachrichten: erste Zeile was, danach warum. Keine Modellnamen in Commits, Kommentaren oder Doku.

## Diese Datei pflegen

Wenn du in einer Session etwas gelernt hast, das einer neuen Session Zeit gespart oder einen Fehler
verhindert haette, ergaenze es hier im selben Commit. Kurz, mit dem Warum. Keine Chronik; Erledigtes
und Offenes gehoert in `OFFEN.md` im API-Repo. Streiche, was nicht mehr stimmt.
