/* GeoRates – erzeugt die Sprachfassungen als eigene Adressen.
 *
 * Warum es das gibt
 * -----------------
 * Die Seite uebersetzt sich im Browser. Fuer Besucher reicht das, fuer Suchmaschinen nicht:
 * es gab nur eine einzige Adresse (georates.tech/) mit lang="de" und deutscher Beschreibung.
 * Damit konnte die Seite ausserhalb des deutschsprachigen Raums gar nicht gefunden werden.
 *
 * Dieses Skript schreibt deshalb zu jeder deutschen Seite eine fertig uebersetzte Fassung
 * unter /en/, /es/, /fr/, /it/ und /nl/ - mit eigener Sprache, eigenem Titel, eigener
 * Beschreibung und hreflang-Verweisen auf alle Geschwister. Deutsch bleibt da, wo es war
 * (/ und /budget.html), damit keine bestehende Adresse kaputtgeht.
 *
 * Die erzeugten Dateien werden mit eingecheckt. GitHub Pages liefert das Repo direkt aus,
 * es gibt also weiterhin keinen Build-Schritt beim Deployen.
 *
 * Aufruf:  node tools/build-langs.js          (schreibt die Dateien)
 *          node tools/build-langs.js --check  (prueft nur, Exit-Code 1 bei Abweichung)
 *
 * Nach jeder Aenderung an einer Seite aus SEITEN oder an den Sprachdateien neu laufen
 * lassen. test/check.js erinnert daran, falls nicht.
 *
 * Nie deutschen Text in i18n/en.json oder auch nur in eine der Geschwister kopieren,
 * nur damit der Schluessel-Abgleich gruen ist. Eine Seite ohne Uebersetzung gehoert
 * nach NUR_DEUTSCH und wird erst nach SEITEN verschoben, wenn die Texte wirklich
 * uebersetzt sind. test/check.js meldet den kopierten Langtext je Datei.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const BASIS = 'https://georates.tech';

const QUELLSPRACHE = 'de';
const SPRACHEN = ['de', 'en', 'es', 'fr', 'it', 'nl'];

// Seiten, die es in allen Sprachen gibt. Die SEO-Ratgeber gehoeren hierher,
// seit die Texte in en/es/fr/it/nl wirklich uebersetzt sind (nicht nur kopiertes Deutsch).
const GUIDE_DE = ['fluege-mit-vpn-guenstiger-buchen.html', 'booking-laenderpreise.html', 'hotel-vpn-guenstiger-buchen.html', 'booking-aus-japan-buchen.html', 'booking-indien.html', 'booking-usa.html', 'booking-laender-ranking.html', 'booking-tuerkei.html', 'booking-aegypten.html', 'hotel-vpn-eu-geoblocking.html', 'booking-kolumbien.html', 'booking-genius-rabatt.html', 'booking-mobile-rate.html', 'booking-bezahlt-rabatt.html', 'booking-steuern-gebuehren.html', 'booking-landeswaehrung-bezahlen.html', 'kreditkarte-ohne-auslandseinsatzentgelt.html', 'revolut-oder-wise-hotel.html', 'bestes-vpn-hotel-buchen.html', 'booking-vpn-legal.html', 'booking-nicht-erstattbar.html', 'hotel-direkt-oder-booking.html', 'cahootravel-alternative.html', 'geoprice-alternative.html', 'booking-preisvergleich-tools.html', 'pricemice-alternative.html', 'booking-georgien.html', 'booking-hotelketten-laenderpreise.html', 'booking-deutschland-am-guenstigsten.html', 'laenderpreis-report-q4-2026.html', 'booking-thailand-guenstiger.html', 'booking-tuerkische-riviera-guenstiger.html'];
const SEITEN = ['index.html', 'budget.html', 'gruppenkosten.html', 'packliste.html', 'ratgeber.html'].concat(GUIDE_DE);

// Seiten, die es nur auf Deutsch als Adresse gibt (Rechtstexte).
// Links darauf zeigen aus jeder Sprachfassung auf die deutsche Datei im Wurzelverzeichnis.
// Wer eine neue deutsche Seite noch nicht uebersetzt hat, haengt sie hier an und
// kopiert den deutschen Text NICHT in die fremden Sprachdateien.
const NUR_DEUTSCH = ['impressum.html', 'datenschutz.html', 'agb.html'];

// Welcher i18n-Schluessel liefert Beschreibung und og-Texte je Seite.
const META = {
  'index.html':         { desc: 'idx_meta_desc',    ogTitle: 'idx_og_title', ogDesc: 'idx_og_desc' },
  'budget.html':        { desc: 'budget_meta_desc', ogTitle: 'budget_title', ogDesc: 'budget_meta_desc' },
  'gruppenkosten.html': { desc: 'gk_meta_desc',     ogTitle: 'gk_title',     ogDesc: 'gk_meta_desc' },
  'packliste.html':     { desc: 'pl_meta_desc',     ogTitle: 'pl_title',     ogDesc: 'pl_meta_desc' },
  'ratgeber.html':      { desc: 'rat_meta_desc',    ogTitle: 'rat_og_title', ogDesc: 'rat_og_desc' },
  'booking-laenderpreise.html':       { desc: 'lp_meta_desc', ogTitle: 'lp_h1', ogDesc: 'lp_meta_desc' },
  'hotel-vpn-guenstiger-buchen.html': { desc: 'vpn_meta_desc', ogTitle: 'vpn_h1', ogDesc: 'vpn_meta_desc' },
  'booking-aus-japan-buchen.html':    { desc: 'jp_meta_desc', ogTitle: 'jp_h1', ogDesc: 'jp_meta_desc' },
  'booking-indien.html':              { desc: 'in_meta_desc', ogTitle: 'in_h1', ogDesc: 'in_meta_desc' },
  'booking-usa.html':                 { desc: 'us_meta_desc', ogTitle: 'us_h1', ogDesc: 'us_meta_desc' },
  'booking-laender-ranking.html':     { desc: 'rk_meta_desc', ogTitle: 'rk_h1', ogDesc: 'rk_meta_desc' },
  'booking-tuerkei.html':             { desc: 'tr_meta_desc', ogTitle: 'tr_h1', ogDesc: 'tr_meta_desc' },
  'booking-aegypten.html':            { desc: 'eg_meta_desc', ogTitle: 'eg_h1', ogDesc: 'eg_meta_desc' },
  'hotel-vpn-eu-geoblocking.html':    { desc: 'eu_meta_desc', ogTitle: 'eu_h1', ogDesc: 'eu_meta_desc' },
  'booking-kolumbien.html':           { desc: 'co_meta_desc', ogTitle: 'co_h1', ogDesc: 'co_meta_desc' },
  'booking-genius-rabatt.html':       { desc: 'ge_meta_desc', ogTitle: 'ge_h1', ogDesc: 'ge_meta_desc' },
  'booking-mobile-rate.html':         { desc: 'mo_meta_desc', ogTitle: 'mo_h1', ogDesc: 'mo_meta_desc' },
  'fluege-mit-vpn-guenstiger-buchen.html': { desc: 'fl_meta_desc', ogTitle: 'fl_h1', ogDesc: 'fl_meta_desc' },
  'booking-bezahlt-rabatt.html':      { desc: 'bz_meta_desc', ogTitle: 'bz_h1', ogDesc: 'bz_meta_desc' },
  'booking-steuern-gebuehren.html':   { desc: 'sg_meta_desc', ogTitle: 'sg_h1', ogDesc: 'sg_meta_desc' },
  'booking-landeswaehrung-bezahlen.html': { desc: 'lw_meta_desc', ogTitle: 'lw_h1', ogDesc: 'lw_meta_desc' },
  'kreditkarte-ohne-auslandseinsatzentgelt.html': { desc: 'kk_meta_desc', ogTitle: 'kk_h1', ogDesc: 'kk_meta_desc' },
  'revolut-oder-wise-hotel.html': { desc: 'rw_meta_desc', ogTitle: 'rw_h1', ogDesc: 'rw_meta_desc' },
  'bestes-vpn-hotel-buchen.html': { desc: 'bv_meta_desc', ogTitle: 'bv_h1', ogDesc: 'bv_meta_desc' },
  'booking-vpn-legal.html': { desc: 'vl_meta_desc', ogTitle: 'vl_h1', ogDesc: 'vl_meta_desc' },
  'booking-nicht-erstattbar.html': { desc: 'ne_meta_desc', ogTitle: 'ne_h1', ogDesc: 'ne_meta_desc' },
  'hotel-direkt-oder-booking.html': { desc: 'hd_meta_desc', ogTitle: 'hd_h1', ogDesc: 'hd_meta_desc' },
  // Tool-Vergleiche, Article-Datum 14.12.2026. Anbieterangaben abgerufen am selben Tag.
  'cahootravel-alternative.html': { desc: 'ca_meta_desc', ogTitle: 'ca_h1', ogDesc: 'ca_meta_desc' },
  'geoprice-alternative.html': { desc: 'gp_meta_desc', ogTitle: 'gp_h1', ogDesc: 'gp_meta_desc' },
  'booking-preisvergleich-tools.html': { desc: 'pt_meta_desc', ogTitle: 'pt_h1', ogDesc: 'pt_meta_desc' },
  'pricemice-alternative.html': { desc: 'pm_meta_desc', ogTitle: 'pm_h1', ogDesc: 'pm_meta_desc' },
  'fluege-mit-vpn-guenstiger-buchen.html': { desc: 'fl_meta_desc', ogTitle: 'fl_h1', ogDesc: 'fl_meta_desc' },
  // Datenfenster 19.11.-20.12.2026, 40 berechenbare Abfragen. Article-Datum 21.12.2026.
  'booking-georgien.html': { desc: 'gg_meta_desc', ogTitle: 'gg_h1', ogDesc: 'gg_meta_desc' },
  'booking-hotelketten-laenderpreise.html': { desc: 'hk_meta_desc', ogTitle: 'hk_h1', ogDesc: 'hk_meta_desc' },
  'booking-deutschland-am-guenstigsten.html': { desc: 'dg_meta_desc', ogTitle: 'dg_h1', ogDesc: 'dg_meta_desc' },
  // Datenfenster 19.11.-27.12.2026, 48 berechenbare Abfragen. Article-Datum 28.12.2026.
  // Q4-Report vorlaeufig bis 27.12.; Thailand n=2 berechenbar, Tuerkische Riviera n=1 doppelt.
  'laenderpreis-report-q4-2026.html': { desc: 'qr_meta_desc', ogTitle: 'qr_h1', ogDesc: 'qr_meta_desc' },
  'booking-thailand-guenstiger.html': { desc: 'th_meta_desc', ogTitle: 'th_h1', ogDesc: 'th_meta_desc' },
  'booking-tuerkische-riviera-guenstiger.html': { desc: 'rv_meta_desc', ogTitle: 'rv_h1', ogDesc: 'rv_meta_desc' }
};

// FAQ je Seite, in der Reihenfolge auf der Seite. Article-Headline und -Beschreibung
// kommen aus ARTICLE, damit die Auszeichnung wortgleich mit dem sichtbaren Text ist.
const ARTICLE = {
  'ratgeber.html': { h1: 'rat_h1', desc: 'rat_og_desc' },
  // Datenfenster 19.11.-13.12.2026, letzte ausgewertete Abfrage.
  'booking-laenderpreise.html': { h1: 'lp_h1', desc: 'lp_meta_desc', dated: true, date: '2026-12-13' },
  'hotel-vpn-guenstiger-buchen.html': { h1: 'vpn_h1', desc: 'vpn_meta_desc', dated: true, date: '2026-12-13' },
  'booking-aus-japan-buchen.html': { h1: 'jp_h1', desc: 'jp_meta_desc', dated: true, date: '2026-12-13' },
  'booking-indien.html': { h1: 'in_h1', desc: 'in_meta_desc', dated: true, date: '2026-12-13' },
  'booking-usa.html': { h1: 'us_h1', desc: 'us_meta_desc', dated: true, date: '2026-12-13' },
  // Dieselbe letzte Abfrage. Schnitt und Maximum stehen nicht in der Tabelle.
  'booking-laender-ranking.html': { h1: 'rk_h1', desc: 'rk_meta_desc', dated: true, date: '2026-12-13' },
  // Neu gerechnet: nur Abfragen ab 19.11.2026, letzte Abfrage 13.12.2026.
  'booking-tuerkei.html': { h1: 'tr_h1', desc: 'tr_meta_desc', dated: true, date: '2026-12-13' },
  'booking-aegypten.html': { h1: 'eg_h1', desc: 'eg_meta_desc', dated: true, date: '2026-12-13' },
  'hotel-vpn-eu-geoblocking.html': { h1: 'eu_h1', desc: 'eu_meta_desc', dated: true, date: '2026-12-13' },
  'booking-kolumbien.html': { h1: 'co_h1', desc: 'co_meta_desc', dated: true, date: '2026-12-13' },
  'booking-genius-rabatt.html': { h1: 'ge_h1', desc: 'ge_meta_desc', dated: true, date: '2026-12-13' },
  'booking-mobile-rate.html': { h1: 'mo_h1', desc: 'mo_meta_desc', dated: true, date: '2026-12-13' },
  'booking-bezahlt-rabatt.html': { h1: 'bz_h1', desc: 'bz_meta_desc', dated: true, date: '2026-12-13' },
  'booking-steuern-gebuehren.html': { h1: 'sg_h1', desc: 'sg_meta_desc', dated: true, date: '2026-12-13' },
  'booking-landeswaehrung-bezahlen.html': { h1: 'lw_h1', desc: 'lw_meta_desc', dated: true, date: '2026-12-13' },
  // Datenfenster dieser drei Seiten endet am 29.11.2026. Die sichtbare Standzeile
  // nennt zusaetzlich die Anbieterangaben vom 30.11.2026. Die 113 sind die Treffer
  // ab 1 % in diesem Fenster; "113 Laender" bei ExpressVPN ist die Serverliste, nicht die Zaehlung.
  // Log nur ab 19.11.2026. Anbieterangaben bei Karte und Revolut/Wise bleiben der 30.11.2026.
  'kreditkarte-ohne-auslandseinsatzentgelt.html': { h1: 'kk_h1', desc: 'kk_meta_desc', dated: true, date: '2026-12-13' },
  'revolut-oder-wise-hotel.html': { h1: 'rw_h1', desc: 'rw_meta_desc', dated: true, date: '2026-12-13' },
  'bestes-vpn-hotel-buchen.html': { h1: 'bv_h1', desc: 'bv_meta_desc', dated: true, date: '2026-12-13' },
  'booking-vpn-legal.html': { h1: 'vl_h1', desc: 'vl_meta_desc', dated: true, date: '2026-12-13' },
  'booking-nicht-erstattbar.html': { h1: 'ne_h1', desc: 'ne_meta_desc', dated: true, date: '2026-12-13' },
  'hotel-direkt-oder-booking.html': { h1: 'hd_h1', desc: 'hd_meta_desc', dated: true, date: '2026-12-13' },
  // Datenfenster 19.09.-13.12.2026. Article-Datum 14.12.2026, gleich der
  // sichtbaren Standzeile. Anbieterangaben (CahooTravel, GeoPrice, PriceMice,
  // Arbitrica) abgerufen am 14.12.2026, nicht selbst getestet.
  'cahootravel-alternative.html': { h1: 'ca_h1', desc: 'ca_meta_desc', dated: true, date: '2026-12-14' },
  'geoprice-alternative.html': { h1: 'gp_h1', desc: 'gp_meta_desc', dated: true, date: '2026-12-14' },
  'booking-preisvergleich-tools.html': { h1: 'pt_h1', desc: 'pt_meta_desc', dated: true, date: '2026-12-14' },
  // Eigene Messreihe an fuenf Fluggesellschaften, erhoben am 22.11.2026 - kein Log-Auszug.
  'fluege-mit-vpn-guenstiger-buchen.html': { h1: 'fl_h1', desc: 'fl_meta_desc', dated: true, date: '2026-11-22' },
  // Anbieterangaben abgerufen am 10.12.2026. Article-Datum gleich diesem Stand.
  'pricemice-alternative.html': { h1: 'pm_h1', desc: 'pm_meta_desc', dated: true, date: '2026-12-10' },
  // Datenfenster 19.11.-20.12.2026, 40 berechenbare Abfragen. Article-Datum gleich
  // der sichtbaren Standzeile 21.12.2026. Einzeltreffer ohne Median.
  'booking-georgien.html': { h1: 'gg_h1', desc: 'gg_meta_desc', dated: true, date: '2026-12-21' },
  'booking-hotelketten-laenderpreise.html': { h1: 'hk_h1', desc: 'hk_meta_desc', dated: true, date: '2026-12-21' },
  'booking-deutschland-am-guenstigsten.html': { h1: 'dg_h1', desc: 'dg_meta_desc', dated: true, date: '2026-12-21' },
  // Datenfenster 19.11.-27.12.2026. Article-Datum gleich der sichtbaren Standzeile 28.12.2026.
  'laenderpreis-report-q4-2026.html': { h1: 'qr_h1', desc: 'qr_meta_desc', dated: true, date: '2026-12-28' },
  'booking-thailand-guenstiger.html': { h1: 'th_h1', desc: 'th_meta_desc', dated: true, date: '2026-12-28' },
  'booking-tuerkische-riviera-guenstiger.html': { h1: 'rv_h1', desc: 'rv_meta_desc', dated: true, date: '2026-12-28' }
};

const FAQ_PAARE = {
  'ratgeber.html': [['rat_faq1_q', 'rat_faq1_a'], ['rat_faq2_q', 'rat_faq2_a'],
                    ['rat_faq3_q', 'rat_faq3_a'], ['rat_faq4_q', 'rat_faq4_a']],
  'booking-laenderpreise.html': [['lp_faq1_q', 'lp_faq1_a'], ['lp_faq2_q', 'lp_faq2_a'],
    ['lp_faq3_q', 'lp_faq3_a'], ['lp_faq4_q', 'lp_faq4_a'], ['lp_faq5_q', 'lp_faq5_a']],
  'hotel-vpn-guenstiger-buchen.html': [['vpn_faq1_q', 'vpn_faq1_a'], ['vpn_faq2_q', 'vpn_faq2_a'],
    ['vpn_faq3_q', 'vpn_faq3_a'], ['vpn_faq4_q', 'vpn_faq4_a'], ['vpn_faq5_q', 'vpn_faq5_a']],
  'booking-aus-japan-buchen.html': [['jp_faq1_q', 'jp_faq1_a'], ['jp_faq2_q', 'jp_faq2_a'],
    ['jp_faq3_q', 'jp_faq3_a'], ['jp_faq4_q', 'jp_faq4_a'], ['jp_faq5_q', 'jp_faq5_a'],
    ['jp_faq6_q', 'jp_faq6_a']],
  'booking-indien.html': [['in_faq1_q', 'in_faq1_a'], ['in_faq2_q', 'in_faq2_a'],
    ['in_faq3_q', 'in_faq3_a'], ['in_faq4_q', 'in_faq4_a'], ['in_faq5_q', 'in_faq5_a']],
  'booking-usa.html': [['us_faq1_q', 'us_faq1_a'], ['us_faq2_q', 'us_faq2_a'],
    ['us_faq3_q', 'us_faq3_a'], ['us_faq4_q', 'us_faq4_a'], ['us_faq5_q', 'us_faq5_a']],
  'booking-laender-ranking.html': [['rk_faq1_q', 'rk_faq1_a'], ['rk_faq2_q', 'rk_faq2_a'],
    ['rk_faq3_q', 'rk_faq3_a'], ['rk_faq4_q', 'rk_faq4_a'], ['rk_faq5_q', 'rk_faq5_a']],
  'booking-tuerkei.html': [['tr_faq1_q', 'tr_faq1_a'], ['tr_faq2_q', 'tr_faq2_a'],
    ['tr_faq3_q', 'tr_faq3_a'], ['tr_faq4_q', 'tr_faq4_a'], ['tr_faq5_q', 'tr_faq5_a'],
    ['tr_faq6_q', 'tr_faq6_a']],
  'booking-aegypten.html': [['eg_faq1_q', 'eg_faq1_a'], ['eg_faq2_q', 'eg_faq2_a'],
    ['eg_faq3_q', 'eg_faq3_a'], ['eg_faq4_q', 'eg_faq4_a'], ['eg_faq5_q', 'eg_faq5_a'],
    ['eg_faq6_q', 'eg_faq6_a']],
  'hotel-vpn-eu-geoblocking.html': [['eu_faq1_q', 'eu_faq1_a'], ['eu_faq2_q', 'eu_faq2_a'],
    ['eu_faq3_q', 'eu_faq3_a'], ['eu_faq4_q', 'eu_faq4_a'], ['eu_faq5_q', 'eu_faq5_a']],
  'booking-kolumbien.html': [['co_faq1_q', 'co_faq1_a'], ['co_faq2_q', 'co_faq2_a'],
    ['co_faq3_q', 'co_faq3_a'], ['co_faq4_q', 'co_faq4_a'], ['co_faq5_q', 'co_faq5_a']],
  'booking-genius-rabatt.html': [['ge_faq1_q', 'ge_faq1_a'], ['ge_faq2_q', 'ge_faq2_a'],
    ['ge_faq3_q', 'ge_faq3_a'], ['ge_faq4_q', 'ge_faq4_a'], ['ge_faq5_q', 'ge_faq5_a']],
  'booking-mobile-rate.html': [['mo_faq1_q', 'mo_faq1_a'], ['mo_faq2_q', 'mo_faq2_a'],
    ['mo_faq3_q', 'mo_faq3_a'], ['mo_faq4_q', 'mo_faq4_a']],
  'booking-bezahlt-rabatt.html': [['bz_faq1_q', 'bz_faq1_a'], ['bz_faq2_q', 'bz_faq2_a'],
    ['bz_faq3_q', 'bz_faq3_a'], ['bz_faq4_q', 'bz_faq4_a'], ['bz_faq5_q', 'bz_faq5_a']],
  'booking-steuern-gebuehren.html': [['sg_faq1_q', 'sg_faq1_a'], ['sg_faq2_q', 'sg_faq2_a'],
    ['sg_faq3_q', 'sg_faq3_a'], ['sg_faq4_q', 'sg_faq4_a']],
  'booking-landeswaehrung-bezahlen.html': [['lw_faq1_q', 'lw_faq1_a'], ['lw_faq2_q', 'lw_faq2_a'],
    ['lw_faq3_q', 'lw_faq3_a'], ['lw_faq4_q', 'lw_faq4_a']],
  'kreditkarte-ohne-auslandseinsatzentgelt.html': [['kk_faq1_q', 'kk_faq1_a'], ['kk_faq2_q', 'kk_faq2_a'],
    ['kk_faq3_q', 'kk_faq3_a'], ['kk_faq4_q', 'kk_faq4_a'], ['kk_faq5_q', 'kk_faq5_a']],
  'revolut-oder-wise-hotel.html': [['rw_faq1_q', 'rw_faq1_a'], ['rw_faq2_q', 'rw_faq2_a'],
    ['rw_faq3_q', 'rw_faq3_a'], ['rw_faq4_q', 'rw_faq4_a'], ['rw_faq5_q', 'rw_faq5_a']],
  'bestes-vpn-hotel-buchen.html': [['bv_faq1_q', 'bv_faq1_a'], ['bv_faq2_q', 'bv_faq2_a'],
    ['bv_faq3_q', 'bv_faq3_a'], ['bv_faq4_q', 'bv_faq4_a'], ['bv_faq5_q', 'bv_faq5_a']],
  'booking-vpn-legal.html': [['vl_faq1_q', 'vl_faq1_a'], ['vl_faq2_q', 'vl_faq2_a'],
    ['vl_faq3_q', 'vl_faq3_a'], ['vl_faq4_q', 'vl_faq4_a'], ['vl_faq5_q', 'vl_faq5_a']],
  'booking-nicht-erstattbar.html': [['ne_faq1_q', 'ne_faq1_a'], ['ne_faq2_q', 'ne_faq2_a'],
    ['ne_faq3_q', 'ne_faq3_a'], ['ne_faq4_q', 'ne_faq4_a'], ['ne_faq5_q', 'ne_faq5_a']],
  'hotel-direkt-oder-booking.html': [['hd_faq1_q', 'hd_faq1_a'], ['hd_faq2_q', 'hd_faq2_a'],
    ['hd_faq3_q', 'hd_faq3_a'], ['hd_faq4_q', 'hd_faq4_a'], ['hd_faq5_q', 'hd_faq5_a']],
  'cahootravel-alternative.html': [['ca_faq1_q', 'ca_faq1_a'], ['ca_faq2_q', 'ca_faq2_a'],
    ['ca_faq3_q', 'ca_faq3_a'], ['ca_faq4_q', 'ca_faq4_a'], ['ca_faq5_q', 'ca_faq5_a']],
  'geoprice-alternative.html': [['gp_faq1_q', 'gp_faq1_a'], ['gp_faq2_q', 'gp_faq2_a'],
    ['gp_faq3_q', 'gp_faq3_a'], ['gp_faq4_q', 'gp_faq4_a'], ['gp_faq5_q', 'gp_faq5_a']],
  'booking-preisvergleich-tools.html': [['pt_faq1_q', 'pt_faq1_a'], ['pt_faq2_q', 'pt_faq2_a'],
    ['pt_faq3_q', 'pt_faq3_a'], ['pt_faq4_q', 'pt_faq4_a'], ['pt_faq5_q', 'pt_faq5_a']],
  'fluege-mit-vpn-guenstiger-buchen.html': [['fl_faq1_q', 'fl_faq1_a'], ['fl_faq2_q', 'fl_faq2_a'],
    ['fl_faq3_q', 'fl_faq3_a'], ['fl_faq4_q', 'fl_faq4_a'], ['fl_faq5_q', 'fl_faq5_a']],
  'pricemice-alternative.html': [['pm_faq1_q', 'pm_faq1_a'], ['pm_faq2_q', 'pm_faq2_a'],
    ['pm_faq3_q', 'pm_faq3_a'], ['pm_faq4_q', 'pm_faq4_a']],
  'booking-georgien.html': [['gg_faq1_q', 'gg_faq1_a'], ['gg_faq2_q', 'gg_faq2_a'],
    ['gg_faq3_q', 'gg_faq3_a'], ['gg_faq4_q', 'gg_faq4_a']],
  'booking-hotelketten-laenderpreise.html': [['hk_faq1_q', 'hk_faq1_a'], ['hk_faq2_q', 'hk_faq2_a'],
    ['hk_faq3_q', 'hk_faq3_a'], ['hk_faq4_q', 'hk_faq4_a']],
  'booking-deutschland-am-guenstigsten.html': [['dg_faq1_q', 'dg_faq1_a'], ['dg_faq2_q', 'dg_faq2_a'],
    ['dg_faq3_q', 'dg_faq3_a'], ['dg_faq4_q', 'dg_faq4_a']],
  'laenderpreis-report-q4-2026.html': [['qr_faq1_q', 'qr_faq1_a'], ['qr_faq2_q', 'qr_faq2_a'],
    ['qr_faq3_q', 'qr_faq3_a'], ['qr_faq4_q', 'qr_faq4_a']],
  'booking-thailand-guenstiger.html': [['th_faq1_q', 'th_faq1_a'], ['th_faq2_q', 'th_faq2_a'],
    ['th_faq3_q', 'th_faq3_a'], ['th_faq4_q', 'th_faq4_a']],
  'booking-tuerkische-riviera-guenstiger.html': [['rv_faq1_q', 'rv_faq1_a'], ['rv_faq2_q', 'rv_faq2_a'],
    ['rv_faq3_q', 'rv_faq3_a'], ['rv_faq4_q', 'rv_faq4_a']]
};

/* ---------------------------------------------------------------- Woerterbuecher */

function ladeWoerterbuecher() {
  const src = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
  const m = src.match(/var translations = \{ de: ([\s\S]*?) \};\n  var loading/);
  if (!m) throw new Error('i18n.js: deutsches Woerterbuch nicht gefunden');
  const woerter = { de: vm.runInNewContext('(' + m[1] + ')') };
  for (const code of SPRACHEN) {
    if (code === 'de') continue;
    woerter[code] = JSON.parse(fs.readFileSync(path.join(root, 'i18n', code + '.json'), 'utf8'));
  }
  return woerter;
}

/* ------------------------------------------------------- HTML: Elemente finden */

// Quotenbewusst das Ende eines oeffnenden Tags suchen: ein '>' innerhalb von "..." oder '...'
// beendet das Tag nicht.
function endeDesTags(html, start) {
  let quote = null;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '>') return i;
  }
  return -1;
}

// Vom Fundort eines Attributs zurueck zum '<' des zugehoerigen Tags.
function anfangDesTags(html, pos) {
  for (let i = pos; i >= 0; i--) if (html[i] === '<') return i;
  return -1;
}

// Inhalt eines Elements: ab Ende des oeffnenden Tags bis zum passenden </tag>,
// verschachtelte gleichnamige Tags mitgezaehlt.
function inhaltsBereich(html, tagName, nachOeffnung) {
  const auf = new RegExp('<' + tagName + '(?=[\\s/>])', 'gi');
  const zu = new RegExp('</' + tagName + '\\s*>', 'gi');
  let tiefe = 1;
  let i = nachOeffnung;
  while (i < html.length) {
    auf.lastIndex = i; zu.lastIndex = i;
    const a = auf.exec(html);
    const z = zu.exec(html);
    if (!z) return null;
    if (a && a.index < z.index) { tiefe++; i = a.index + 1; continue; }
    tiefe--;
    if (tiefe === 0) return { von: nachOeffnung, bis: z.index };
    i = z.index + 1;
  }
  return null;
}

function escAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Strukturierte Daten duerfen kein HTML enthalten und sollen wortgleich mit dem
// sichtbaren Text sein - sonst beanstandet Google die FAQ-Auszeichnung.
function ohneHtml(s) {
  return String(s)
    .replace(/<[^>]+>/g, '')
    .replace(/&rarr;/g, '→').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ').trim();
}

// Article- und FAQPage-Block aus den Schluesseln derselben Sprache bauen.
function strukturierteDaten(html, code, seite, dict, deDict) {
  const art = ARTICLE[seite];
  const paare = FAQ_PAARE[seite];
  if (!art) return html;
  const t = (k) => (dict[k] !== undefined ? dict[k] : deDict[k]);
  const adresse = adresseFuer(code, seite);

  const article = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: ohneHtml(t(art.h1)),
    description: ohneHtml(t(art.desc)),
    inLanguage: code,
    author: { '@type': 'Organization', name: 'GeoRates' },
    publisher: { '@type': 'Organization', name: 'GeoRates' },
    mainEntityOfPage: adresse
  };
  if (art.dated) {
    // Seit 09.11.2026 kann eine Seite ein eigenes Datum tragen. Die aelteren
    // Ratgeber bleiben beim 04.11.2026, dem Datenstand ihrer Auswertung.
    const datum = art.date || '2026-11-04';
    article.datePublished = datum;
    article.dateModified = datum;
  }
  const faq = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: paare.map(([f, a]) => ({
      '@type': 'Question', name: ohneHtml(t(f)),
      acceptedAnswer: { '@type': 'Answer', text: ohneHtml(t(a)) }
    }))
  };

  const setzen = (name, objekt) => {
    const re = new RegExp('(<script type="application/ld\\+json" data-i18n-ld="' + name + '">)[\\s\\S]*?(</script>)');
    if (!re.test(html)) throw new Error(seite + ': ld+json-Block "' + name + '" nicht gefunden');
    html = html.replace(re, (m, auf, zu) => auf + '\n' + JSON.stringify(objekt) + '\n' + zu);
  };
  setzen('article', article);
  setzen('faq', faq);
  return html;
}

/* ------------------------------------------------------------- Uebersetzen */

function uebersetze(html, dict, deDict, seite, code) {
  const fehlend = [];
  const t = (key) => {
    if (dict[key] !== undefined) return dict[key];
    fehlend.push(key);
    return deDict[key] !== undefined ? deDict[key] : key;
  };

  // Ersetzungen sammeln und am Ende von hinten nach vorn anwenden,
  // damit die Positionen gueltig bleiben.
  const ers = [];

  // 1) Textinhalte: data-i18n="KEY"
  const reInhalt = /data-i18n="([^"]+)"/g;
  let m;
  while ((m = reInhalt.exec(html)) !== null) {
    const start = anfangDesTags(html, m.index);
    if (start < 0) throw new Error(seite + ': kein Tag-Anfang zu data-i18n="' + m[1] + '"');
    const tagName = (html.slice(start + 1).match(/^[a-zA-Z0-9-]+/) || [''])[0];
    const ende = endeDesTags(html, start);
    if (ende < 0 || !tagName) throw new Error(seite + ': Tag unvollstaendig bei ' + m[1]);
    if (html[ende - 1] === '/') continue; // selbstschliessend: kein Inhalt
    const bereich = inhaltsBereich(html, tagName, ende + 1);
    if (!bereich) throw new Error(seite + ': kein schliessendes </' + tagName + '> zu ' + m[1]);
    ers.push({ von: bereich.von, bis: bereich.bis, text: t(m[1]) });
  }

  // 2) <title data-i18n-title="KEY">...</title> und title-Attribute
  const reTitle = /data-i18n-title="([^"]+)"/g;
  while ((m = reTitle.exec(html)) !== null) {
    const start = anfangDesTags(html, m.index);
    const tagName = (html.slice(start + 1).match(/^[a-zA-Z0-9-]+/) || [''])[0];
    const ende = endeDesTags(html, start);
    if (tagName.toLowerCase() === 'title') {
      const bereich = inhaltsBereich(html, tagName, ende + 1);
      if (!bereich) throw new Error(seite + ': </title> fehlt');
      ers.push({ von: bereich.von, bis: bereich.bis, text: t(m[1]) });
    } else {
      ers.push({ von: m.index, bis: m.index + m[0].length, text: m[0] + ' title="' + escAttr(t(m[1])) + '"' });
    }
  }

  // 3) Platzhalter und aria-label als Attribute daneben setzen.
  //    Ein evtl. vorhandenes Original-Attribut wird vorher entfernt, sonst gaebe es zwei.
  const attrRegeln = [
    { re: /data-i18n-placeholder="([^"]+)"/g, attr: 'placeholder' },
    { re: /data-i18n-aria="([^"]+)"/g, attr: 'aria-label' }
  ];
  for (const regel of attrRegeln) {
    regel.re.lastIndex = 0;
    while ((m = regel.re.exec(html)) !== null) {
      const start = anfangDesTags(html, m.index);
      const ende = endeDesTags(html, start);
      const offenesTag = html.slice(start, ende + 1);
      const vorhanden = new RegExp('\\s' + regel.attr + '="[^"]*"').exec(offenesTag);
      if (vorhanden) {
        ers.push({ von: start + vorhanden.index, bis: start + vorhanden.index + vorhanden[0].length, text: '' });
      }
      ers.push({ von: m.index, bis: m.index + m[0].length, text: m[0] + ' ' + regel.attr + '="' + escAttr(t(m[1])) + '"' });
    }
  }

  ers.sort((a, b) => b.von - a.von);
  let out = html;
  for (const e of ers) out = out.slice(0, e.von) + e.text + out.slice(e.bis);
  return { html: out, fehlend: [...new Set(fehlend)] };
}

/* ------------------------------------------------------------- Pfade & Kopf */

function adresseFuer(code, seite) {
  const datei = seite === 'index.html' ? '' : seite;
  return code === QUELLSPRACHE ? BASIS + '/' + datei : BASIS + '/' + code + '/' + datei;
}

// Relative Verweise umschreiben, damit sie aus dem Unterordner heraus stimmen.
function pfadeUmschreiben(html, code) {
  let out = html.replace(/(\b(?:href|src)=")([^"#][^"]*)"/g, (ganz, pre, ziel) => {
    // "/" ist die Startseite: in der Sprachfassung die eigene, nicht die deutsche.
    if (ziel === '/' || ziel === '/index.html') return pre + '/' + code + '/"';
    if (/^(https?:|mailto:|tel:|data:|\/|#)/i.test(ziel)) return ganz;
    const [datei, rest] = ziel.split(/(?=[?#])/);
    if (SEITEN.includes(datei)) {
      const neu = datei === 'index.html' ? '' : datei;
      return pre + '/' + code + '/' + neu + (rest || '') + '"';
    }
    if (NUR_DEUTSCH.includes(datei)) return pre + '/' + datei + (rest || '') + '"';
    return pre + '/' + ziel + '"'; // Bilder, Styles, Skripte
  });

  // srcset enthaelt mehrere Bildpfade mit Groessenangabe - sonst waere das Logo
  // im Unterordner ein 404.
  out = out.replace(/(\bsrcset=")([^"]+)"/g, (ganz, pre, liste) => {
    const neu = liste.split(',').map((teil) => {
      const stueck = teil.trim().split(/\s+/);
      if (!stueck[0] || /^(https?:|data:|\/)/i.test(stueck[0])) return teil.trim();
      stueck[0] = '/' + stueck[0];
      return stueck.join(' ');
    }).join(', ');
    return pre + neu + '"';
  });

  return out;
}

function hreflangBlock(seite) {
  const zeilen = SPRACHEN.map(
    (c) => '<link rel="alternate" hreflang="' + c + '" href="' + adresseFuer(c, seite) + '">'
  );
  zeilen.push('<link rel="alternate" hreflang="x-default" href="' + adresseFuer(QUELLSPRACHE, seite) + '">');
  return '<!-- hreflang:start (erzeugt von tools/build-langs.js - nicht von Hand aendern) -->\n' +
         zeilen.join('\n') + '\n<!-- hreflang:ende -->';
}

function ersetzeOderErgaenze(html, re, neu, nachAnker) {
  if (re.test(html)) return html.replace(re, neu);
  return html.replace(nachAnker, (m) => m + '\n' + neu);
}

function kopfSetzen(html, code, seite, dict, deDict) {
  const t = (k) => (dict[k] !== undefined ? dict[k] : deDict[k]);
  const meta = META[seite];
  const adresse = adresseFuer(code, seite);

  // Sprache am <html>-Tag; das Merkmal sagt i18n.js, dass der Text schon uebersetzt ankommt.
  html = html.replace(/<html[^>]*>/i,
    '<html lang="' + code + '"' + (code === QUELLSPRACHE ? '' : ' data-i18n-prerendered="' + code + '"') + '>');

  html = ersetzeOderErgaenze(html,
    /<meta name="description" content="[^"]*">/i,
    '<meta name="description" content="' + escAttr(t(meta.desc)) + '">',
    /<meta name="viewport"[^>]*>/i);

  html = html.replace(/<link rel="canonical" href="[^"]*">/i,
    '<link rel="canonical" href="' + adresse + '">');

  html = ersetzeOderErgaenze(html,
    /<meta property="og:title" content="[^"]*">/i,
    '<meta property="og:title" content="' + escAttr(t(meta.ogTitle)) + '">',
    /<link rel="canonical"[^>]*>/i);
  html = ersetzeOderErgaenze(html,
    /<meta property="og:description" content="[^"]*">/i,
    '<meta property="og:description" content="' + escAttr(t(meta.ogDesc)) + '">',
    /<meta property="og:title"[^>]*>/i);
  html = ersetzeOderErgaenze(html,
    /<meta property="og:url" content="[^"]*">/i,
    '<meta property="og:url" content="' + adresse + '">',
    /<meta property="og:description"[^>]*>/i);
  html = ersetzeOderErgaenze(html,
    /<meta property="og:locale" content="[^"]*">/i,
    '<meta property="og:locale" content="' + code + '">',
    /<meta property="og:url"[^>]*>/i);

  // hreflang-Block erneuern bzw. hinter das Canonical setzen.
  const block = hreflangBlock(seite);
  const vorhanden = /<!-- hreflang:start[\s\S]*?<!-- hreflang:ende -->/;
  html = vorhanden.test(html)
    ? html.replace(vorhanden, block)
    : html.replace(/<link rel="canonical"[^>]*>/i, (m) => m + '\n' + block);

  return html;
}

/* ------------------------------------------------------------------ Sitemap */

function sitemap() {
  const heute = new Date().toISOString().slice(0, 10);
  const eintraege = [];
  for (const code of SPRACHEN) {
    for (const seite of SEITEN) {
      const alt = SPRACHEN.map(
        (c) => '    <xhtml:link rel="alternate" hreflang="' + c + '" href="' + adresseFuer(c, seite) + '"/>'
      ).join('\n');
      eintraege.push(
        '  <url>\n' +
        '    <loc>' + adresseFuer(code, seite) + '</loc>\n' +
        alt + '\n' +
        '    <xhtml:link rel="alternate" hreflang="x-default" href="' + adresseFuer(QUELLSPRACHE, seite) + '"/>\n' +
        '    <lastmod>' + heute + '</lastmod>\n' +
        '    <changefreq>' + (seite === 'index.html' ? 'weekly' : 'monthly') + '</changefreq>\n' +
        '    <priority>' + (seite === 'index.html' ? (code === QUELLSPRACHE ? '1.0' : '0.9') : '0.8') + '</priority>\n' +
        '  </url>'
      );
    }
  }
  for (const seite of NUR_DEUTSCH) {
    eintraege.push(
      '  <url>\n' +
      '    <loc>' + BASIS + '/' + seite + '</loc>\n' +
      '    <lastmod>' + heute + '</lastmod>\n' +
      '    <changefreq>monthly</changefreq>\n' +
      '    <priority>' + (GUIDE_DE.indexOf(seite) !== -1 ? '0.7' : '0.3') + '</priority>\n' +
      '  </url>'
    );
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
         '<!-- Erzeugt von tools/build-langs.js - nicht von Hand aendern. -->\n' +
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n' +
         '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
         eintraege.join('\n') + '\n</urlset>\n';
}

/* ------------------------------------------------------- Echte Funde fest einsetzen */
/*
 * Die Startseite laedt die groessten Ersparnisse per JavaScript nach. Crawler fuehren das
 * nicht aus und sahen an der Stelle nur "…" - ausgerechnet dort, wo die nachpruefbaren
 * Belege der Seite stehen. Hier werden sie fest in die Seite geschrieben, in jeder Sprache.
 *
 * Das JavaScript bleibt: Es ueberschreibt den festen Stand beim Laden mit dem aktuellen.
 * Besucher sehen also weiterhin Tagesaktuelles, Crawler sehen wenigstens den Stand des
 * letzten Laufs statt nichts.
 *
 * Die Daten kommen aus data/bestof.json (tools/fetch-bestof.js). Fehlt die Datei, bleibt
 * die Seite unveraendert - der Bau darf nicht am fehlenden Netz scheitern.
 */

const FUNDE_DATEI = path.join(root, 'data', 'bestof.json');

function ladeFunde() {
  if (!fs.existsSync(FUNDE_DATEI)) return null;
  try {
    const d = JSON.parse(fs.readFileSync(FUNDE_DATEI, 'utf8'));
    return Array.isArray(d.eintraege) && d.eintraege.length ? d : null;
  } catch (e) {
    console.log('WARN | data/bestof.json ist unlesbar, Startseite bleibt ohne feste Funde.');
    return null;
  }
}

const LOCALE = { de: 'de-DE', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL' };

// Gleiche Darstellung wie in app.js - sonst springt die Liste beim Laden sichtbar um.
function escHtml(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function landName(code, loc) {
  if (!code) return '';
  try {
    const n = new Intl.DisplayNames([loc], { type: 'region' }).of(code);
    if (n && n !== code) return n;
  } catch (e) { /* Sprache ohne Laenderliste -> Code */ }
  return code;
}
function datumText(d, loc) {
  try {
    return new Date(d + 'T12:00:00Z').toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch (e) { return d; }
}
function euroText(v, loc) {
  return Number(v).toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}
// app.js schreibt Prozente mit Komma, ausser auf Englisch. Hier genauso.
function prozentText(v, code) {
  return String(v).replace('.', code === 'en' ? '.' : ',');
}
function setze(vorlage, werte) {
  return String(vorlage || '').replace(/\{(\w+)\}/g, (m, k) => (k in werte ? werte[k] : m));
}

function fundZeile(e, code, w) {
  const loc = LOCALE[code] || 'de-DE';
  const offen = e.resultId
    ? ' <a href="?r=' + escHtml(e.resultId) + '">' + escHtml(w.idx_bestof_open) + '</a>'
    : '';
  return '<div class="bestof-row"><div class="bestof-hotel"><strong>' + escHtml(e.hotel)
    + '</strong><span class="bestof-meta">' + escHtml(landName(e.hotelLand, loc))
    + ' · ' + escHtml(setze(w.idx_bestof_via, { country: landName(e.land, loc) }))
    + ' · ' + escHtml(datumText(e.datum, loc)) + offen + '</span></div>'
    + '<div class="bestof-saving">−' + escHtml(prozentText(e.pct, code))
    + ' %<span>' + escHtml(euroText(e.euro, loc)) + '</span></div></div>';
}

function echteFundeEinsetzen(html, code, w, funde) {
  if (!funde) return html;
  const loc = LOCALE[code] || 'de-DE';

  // Die Liste. Der Ersatz greift auch, wenn schon Zeilen drinstehen - das Skript muss
  // mehrfach hintereinander laufen koennen, ohne etwas anzuhaengen.
  // Die eingesetzten Zeilen stehen zwischen Markierungen. Ohne sie waere nicht zu
  // erkennen, wo der Inhalt aufhoert: Jede Fundzeile enthaelt selbst "</div></div>",
  // ein Ersatz "bis zum naechsten </div>" wuerde beim zweiten Lauf mittendrin abbrechen.
  const zeilen = funde.eintraege.map((e) => fundZeile(e, code, w)).join('');
  const reListe = /<div class="bestof-list" id="bestof-list">(?:<!--funde-->[\s\S]*?<!--\/funde-->|<p class="empty">[\s\S]*?<\/p>)<\/div>/;
  if (!reListe.test(html)) throw new Error('index.html: Behaelter #bestof-list nicht gefunden oder von Hand veraendert.');
  html = html.replace(reListe,
    '<div class="bestof-list" id="bestof-list"><!--funde-->' + zeilen + '<!--/funde--></div>');

  // Die Karte im Kopfbereich. Im Quelltext steht dort ein erfundenes Beispielhotel, das
  // app.js beim Laden durch den groessten echten Fund ersetzt. Crawler sehen deshalb
  // zuerst eine Phantasiezahl ("1.240 € -> 1.080 €, ≈13 % guenstiger") und koennten die
  // als Ergebnis von GeoRates zitieren. Hier steht ab sofort der echte groesste Fund.
  //
  // Nachgebaut wird genau der Zustand, den app.js herstellt: Klasse "echt", kein
  // aria-hidden, kein tabindex, eigenes aria-label - die Karte ist dann ein echter Link
  // zur Fundliste und kein reines Schaubild mehr.
  const gross = funde.eintraege[0];
  if (gross && gross.pct > 0 && gross.euro > 0) {
    const basis = gross.basisEuro > 0 ? gross.basisEuro : Math.round(gross.euro * 10000 / gross.pct) / 100;
    const z = (id, klasse, text) => '<span' + (klasse ? ' class="' + klasse + '"' : '')
      + ' id="' + id + '">' + escHtml(text) + '</span>';
    const karte = '<a class="mock-card echt" id="hero-card" href="#funde" aria-label="'
      + escHtml(w.idx_mock_real_aria) + '">'
      + '<div class="mock-card-title" id="hero-card-title">'
      + escHtml(setze(w.idx_mock_real_title, { hotel: gross.hotel })) + '</div>'
      + '<div class="mock-row">'
      + z('hero-card-start-label', '', setze(w.idx_mock_real_start, { country: landName(gross.baseline || 'DE', loc) }))
      + z('hero-card-start', 'old-price', euroText(basis, loc)) + '</div>'
      + '<div class="mock-arrow" id="hero-card-arrow">'
      + escHtml(setze(w.idx_mock_real_arrow, { euro: euroText(gross.euro, loc) })) + '</div>'
      + '<div class="mock-row best">'
      + z('hero-card-best-label', '', setze(w.idx_mock_real_best, { country: landName(gross.land, loc) }))
      + z('hero-card-best', '', euroText(Math.round((basis - gross.euro) * 100) / 100, loc)) + '</div>'
      + '<span class="mock-badge" id="hero-card-badge">'
      + escHtml(setze(w.idx_mock_real_badge, { pct: prozentText(gross.pct, code) })) + '</span>'
      + '</a>';
    const reKarte = /<a class="mock-card[^"]*" id="hero-card"[\s\S]*?<\/a>/;
    if (!reKarte.test(html)) throw new Error('index.html: Karte #hero-card nicht gefunden.');
    html = html.replace(reKarte, karte);
  }

  // Der Zaehler im Kopfbereich. Er steht auf "hidden", weil ihn sonst niemand fuellt;
  // mit festem Wert darf er sichtbar sein.
  if (funde.suchenGesamt > 0) {
    const text = escHtml(setze(w.idx_hero_counter, { n: Number(funde.suchenGesamt).toLocaleString(loc) }));
    html = html.replace(
      /<p class="hero-counter" id="search-counter"[^>]*>[\s\S]*?<\/p>/,
      '<p class="hero-counter" id="search-counter">' + text + '</p>'
    );
  }
  return html;
}

/* --------------------------------------------------------------------- Lauf */

function baue() {
  const woerter = ladeWoerterbuecher();
  const de = woerter.de;
  const dateien = new Map();
  const warnungen = [];
  const funde = ladeFunde();
  if (!funde) warnungen.push('data/bestof.json fehlt - die Startseite bleibt ohne feste Funde (nur Crawler merken das).');

  for (const seite of SEITEN) {
    const quelle = fs.readFileSync(path.join(root, seite), 'utf8');
    // Nur die Startseite traegt die Fundliste und den Zaehler.
    const funde1 = seite === 'index.html' ? funde : null;

    // Deutsch: nur der Kopf wird gepflegt (hreflang, canonical, og) - Text bleibt wie er ist.
    dateien.set(seite, echteFundeEinsetzen(
      strukturierteDaten(kopfSetzen(quelle, QUELLSPRACHE, seite, de, de), QUELLSPRACHE, seite, de, de),
      QUELLSPRACHE, de, funde1));

    for (const code of SPRACHEN) {
      if (code === QUELLSPRACHE) continue;
      const { html, fehlend } = uebersetze(quelle, woerter[code], de, seite, code);
      if (fehlend.length) warnungen.push(code + '/' + seite + ': ohne Uebersetzung -> ' + fehlend.join(', '));
      const mitKopf = strukturierteDaten(kopfSetzen(html, code, seite, woerter[code], de), code, seite, woerter[code], de);
      dateien.set(path.join(code, seite), echteFundeEinsetzen(
        pfadeUmschreiben(mitKopf, code), code, woerter[code], funde1));
    }
  }

  dateien.set('sitemap.xml', sitemap());
  return { dateien, warnungen };
}

function main() {
  const nurPruefen = process.argv.includes('--check');
  const { dateien, warnungen } = baue();
  warnungen.forEach((w) => console.log('WARN | ' + w));

  let abweichungen = 0;
  for (const [rel, inhalt] of dateien) {
    const ziel = path.join(root, rel);
    // Die Sitemap traegt das Tagesdatum - beim Pruefen nur den Rest vergleichen.
    const norm = (s) => (rel === 'sitemap.xml' ? s.replace(/<lastmod>[^<]*<\/lastmod>/g, '') : s);
    const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, 'utf8') : null;
    if (alt !== null && norm(alt) === norm(inhalt)) continue;

    if (nurPruefen) { abweichungen++; console.log('FEHL | nicht aktuell: ' + rel); continue; }
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    fs.writeFileSync(ziel, inhalt);
    console.log('OK   | geschrieben: ' + rel);
  }

  if (nurPruefen) {
    if (abweichungen) {
      console.log('\n' + abweichungen + ' Datei(en) veraltet. Bitte "node tools/build-langs.js" laufen lassen und mit einchecken.');
      process.exit(1);
    }
    console.log('OK   | Sprachfassungen sind aktuell');
  }
}

main();
