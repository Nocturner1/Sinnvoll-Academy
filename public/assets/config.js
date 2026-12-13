/* Konfiguration der Sinnvoll Academy
 *
 * storage: 'local'  -> Fortschritt wird im Browser gespeichert (heutiger Stand).
 *          'api'    -> Fortschritt wird zentral auf dem Sinnvoll-Server gespeichert
 *                      (Schnittstelle in app.js vorbereitet: Store.api).
 * sso:     Anmeldung über Beekeeper oder LumApps, sobald der Server steht.
 *          Beispiel: { provider: 'beekeeper', loginUrl: 'https://…/login' }
 * contact: Kontakt für Datenschutzfragen (bitte bestätigen).
 */
window.ACADEMY_CONFIG = {
  storage: 'local',
  apiBase: null,
  sso: null,
  contact: 'info@sinnvollgastro.ch'
};
