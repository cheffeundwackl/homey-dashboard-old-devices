# Entwurf: Beitrag für community.homey.app

**Titel:** [Dashboard] Wand-Dashboard für alte Tablets (iPad iOS 12) – eine HTML-Datei, lokal, ohne App

---

Hallo zusammen,

ich hatte noch ein altes **iPad Air 1 (iOS 12)** in der Schublade und wollte es als Wand-Dashboard für meinen Homey nutzen. Die Homey-App braucht aber ein neueres iOS, und die Web App (my.homey.app) zeigt auf dem alten Safari nur einen weißen Bildschirm.

Deshalb habe ich ein **schlankes Dashboard als einzelne HTML-Datei** gebaut, das auch in alten Browsern läuft:

- Geräte nach Räumen, mit den Icons aus Homey
- Schalten per Antippen, Sensoren, Alarme, Batterie in %, Statuswerte
- Uhr und Wetter von Homey, mit Stundenvorhersage
- Farben, Hintergrundbild, Kachelbreite und Reihenfolge der Räume einstellbar
- Geräte und einzelne Werte ein- und ausblendbar
- mehrere Dashboards (Profile) über `?p=name`
- **komplett lokal** über die Homey Web API mit API-Schlüssel, ohne Cloud und ohne Abo

**Voraussetzung:** Homey Pro (2023), Homey Pro mini, Homey Pro (2026) oder Self-Hosted Server, also ein Modell mit API-Schlüsseln. Die Modelle von 2016–2019 und Homey Cloud werden leider nicht unterstützt.

Die Datei muss auf irgendeinem kleinen Webserver im Heimnetz liegen, z. B. auf einem NAS oder Raspberry Pi. Eine Anleitung, unter anderem für TrueNAS, steht in der Dokumentation.

📦 **Download und Anleitung:** [LINK ZU GITHUB]

[Screenshot dashboard.png einfügen]

Feedback und Verbesserungen sind willkommen. Gerade beim Wetter freue ich mich über Rückmeldungen: Das Datenformat von Homey ist nicht offiziell dokumentiert. Falls bei euch etwas fehlt, hilft die Funktion „Wetterdaten prüfen“ in den Einstellungen.

Viele Grüße
[DEIN NAME]
