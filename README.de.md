# Homey Dashboard für alte Tablets

🇬🇧 [English version](README.md) · 🇩🇪 Deutsch

Ein schlankes Wand-Dashboard für **Homey Pro**, das auch auf **alten Tablets** läuft, zum Beispiel auf einem iPad Air 1 mit iOS 12. Die offizielle Homey-App und die Homey Web App laufen dort nicht mehr.

Das Dashboard ist **eine einzige HTML-Datei**. Es braucht keine Installation auf dem Homey, keine Cloud und kein Abo. Der Browser des Tablets holt die Werte direkt über die lokale Schnittstelle des Homey im Heimnetz.

![Dashboard mit Uhr, Wetter und Geräten](docs/images/dashboard.png)

---

## Inhalt

1. [Funktionen](#funktionen)
2. [Voraussetzungen](#voraussetzungen)
3. [So funktioniert es](#so-funktioniert-es)
4. [Schritt 1: API-Schlüssel im Homey anlegen](#schritt-1-api-schlüssel-im-homey-anlegen)
5. [Schritt 2: Dashboard-Datei bereitstellen](#schritt-2-dashboard-datei-bereitstellen)
6. [Schritt 3: Dashboard einrichten](#schritt-3-dashboard-einrichten)
7. [Schritt 4: Tablet als Wand-Display einrichten](#schritt-4-tablet-als-wand-display-einrichten)
8. [Alle Einstellungen im Detail](#alle-einstellungen-im-detail)
9. [Mehrere Dashboards (Profile)](#mehrere-dashboards-profile)
10. [Fehlerbehebung](#fehlerbehebung)
11. [Sicherheit](#sicherheit)
12. [Für Entwickler](#für-entwickler)
13. [Versionen](#versionen)
14. [Lizenz](#lizenz)

---

## Funktionen

- **Alle Geräte nach Räumen (Zonen)** als Kacheln, mit dem Icon aus der Homey-Geräteliste
- **Schalten per Antippen** für alle Geräte mit An/Aus-Funktion (Lampen, Steckdosen, Shelly usw.)
- **Sensorwerte:** Temperatur, Luftfeuchte, Leistung, Zählerstände, Batterie in %, Alarme (Fenster offen, Bewegung, Wasser, Rauch …) und Statuswerte (z. B. „Laden / Entladen“ beim Batteriespeicher)
- **Uhr mit Datum** und **Wetter von Homey**: aktuelles Wetter und Vorhersage für die nächsten 8 Stunden
- **Frei wählbare Farben** für Hintergrund, Überschriften-Balken und Schalter (an/aus)
- **Hintergrundbild** wahlweise statt einer Farbe, mit einstellbarer Abdunklung
- **Kachelbreite** einstellbar (1 bis 6 Kacheln nebeneinander)
- **Reihenfolge der Räume** selbst festlegen
- **Geräte und einzelne Werte ein- und ausblenden**
- **Mehrere Dashboards (Profile)** mit eigenen Einstellungen, z. B. eines für „Energie“ und eines für „Licht“
- **Läuft in alten Browsern**: Safari ab iOS 12 und jeder aktuelle Browser
- **Rein lokal:** Die Gerätedaten gehen nur zwischen Tablet und Homey hin und her

| Mit Hintergrundbild | Helles Profil „Energie & PV“ |
|---|---|
| ![Dashboard mit Hintergrundbild](docs/images/dashboard-hintergrundbild.png) | ![Helles Energie-Dashboard](docs/images/dashboard-profil-hell.png) |

---

## Voraussetzungen

**Homey:** Das Dashboard braucht die **lokale Schnittstelle mit API-Schlüsseln**. Die haben:

| Modell | Funktioniert? |
|---|---|
| Homey Pro (Early 2023) | ✅ ja |
| Homey Pro mini | ✅ ja |
| Homey Pro (2026) | ✅ ja |
| Homey Self-Hosted Server | ✅ ja |
| Homey Pro (Early 2019) und ältere (2016–2019) | ❌ nein, keine lokale API mit API-Schlüsseln |
| Homey Cloud (mit Homey Bridge) | ❌ nein, kein Homey im Heimnetz |

**Tablet oder Bildschirm:** irgendein Gerät mit Browser im selben WLAN wie der Homey. Getestet wurde mit einem **iPad Air 1 (iOS 12.5.7, Safari)** und mit **Firefox unter Linux**.

**Ein Ort für die Datei** (siehe [Schritt 2](#schritt-2-dashboard-datei-bereitstellen)): ein NAS, ein Raspberry Pi oder ein beliebiger kleiner Webserver im Heimnetz. Zum reinen Ausprobieren am PC reicht es, die Datei per Doppelklick zu öffnen.

---

## So funktioniert es

```
 ┌──────────────┐   1. lädt index.html    ┌───────────────────────┐
 │    Tablet    │ ◄────────────────────── │ Webserver (z. B. NAS) │
 │  (Browser)   │                         └───────────────────────┘
 │              │   2. fragt Werte ab,
 │              │      schaltet Geräte      ┌───────────────────────┐
 │              │ ◄───────────────────────► │      Homey Pro        │
 └──────────────┘   (lokale API, alle 10 s) └───────────────────────┘
```

1. Der Webserver liefert nur die **leere Seite** (`index.html`) aus. Er sieht keine Daten.
2. Der **Browser des Tablets** fragt alle paar Sekunden direkt beim Homey nach Geräten und Werten. Dabei weist er sich mit dem API-Schlüssel aus.
3. Wenn du eine Kachel antippst, schickt der Browser den Schaltbefehl direkt an den Homey.

**Die Einstellungen** (Homey-Adresse, API-Schlüssel, Farben, Auswahl) werden **im Browser des jeweiligen Tablets** gespeichert, nicht auf dem Server und nicht auf dem Homey. Jedes Tablet kann deshalb anders aussehen.

---

## Schritt 1: API-Schlüssel im Homey anlegen

1. Öffne am PC die **Homey Web App** unter **https://my.homey.app** und melde dich an.
2. Wähle deinen Homey aus.
3. Geh unten links auf **Einstellungen → API-Schlüssel**.
4. Klick auf **Neuer API-Schlüssel** und gib ihm einen Namen, z. B. `Dashboard Flur`.
5. Wähle die **Berechtigungen**:
    - Geräte **ansehen**
    - Geräte **steuern**, damit das Schalten funktioniert
    - Zonen **ansehen**, für die Gruppierung nach Räumen
    - **Standort** bzw. Geolocation **ansehen**, nur wenn das Wetter angezeigt werden soll
6. Klick auf **Erstellen** und **kopier den Schlüssel sofort**. Er wird nur dieses eine Mal angezeigt.

> 💡 **Tipp:** Leg für jedes Tablet einen eigenen Schlüssel an. Geht ein Tablet verloren, löschst du nur dessen Schlüssel.

<!-- -->

> ℹ️ Die Seite `http://<IP-des-Homey>/` im Browser ist **nicht** der richtige Ort für den Schlüssel. Sie zeigt nur die lokale Anmeldung des Homey. Der Schlüssel wird später **im Dashboard** eingetragen.

**Die IP-Adresse des Homey** findest du in der Homey-App unter *Einstellungen → Allgemein*. Hier verwenden wir als Beispiel `192.168.1.50`. Am besten gibst du dem Homey im Router eine **feste IP-Adresse**, damit sich die Adresse nicht ändert.

---

## Schritt 2: Dashboard-Datei bereitstellen

Lade die Datei **[`index.html`](index.html)** herunter. Die Datei braucht einen Ort, von dem das Tablet sie über eine Webadresse abrufen kann.

> **Warum ein Webserver?** Am PC kannst du die Datei einfach per Doppelklick öffnen (`file://…`). Safari auf iPad und iPhone kann lokale HTML-Dateien aber nicht mit JavaScript ausführen. Die Dateien-App zeigt nur eine Vorschau an.

### Variante A: TrueNAS SCALE (Apps)

So wurde das Dashboard ursprünglich eingerichtet.

1. Leg in einer Freigabe einen Ordner an, z. B. `homey-dashboard`, und kopier die `index.html` hinein.
2. Den **vollständigen Pfad** auf dem TrueNAS findest du unter **Shares → SMB** in der Spalte *Path*, z. B. `/mnt/tank/daten`. Daran hängst du den Ordnernamen an.
3. Geh in TrueNAS auf **Apps → Discover Apps → ⋮ → Install via YAML**.
4. Name: `homey-dashboard`. Als Konfiguration fügst du ein und passt den Pfad an:

```yaml
services:
  web:
    image: busybox:latest
    restart: unless-stopped
    command: ["httpd", "-f", "-v", "-p", "80", "-h", "/www"]
    ports:
      - "8088:80"
    volumes:
      - "/mnt/tank/daten/homey-dashboard:/www:ro"
```

**5.** Klick auf **Speichern** und warte, bis die App auf **Running** steht.

**6.** Prüf das Ergebnis im Browser: `http://192.168.1.20:8088/`. Statt `192.168.1.20` nimmst du die IP deines TrueNAS.

**Erklärungen zur Konfiguration:**

- `busybox httpd` ist ein winziger Webserver, der nur Dateien ausliefert.
- **Port 8088**, weil 80 und 443 schon von der TrueNAS-Oberfläche belegt sind.
- `:ro` bedeutet, dass der Webserver die Dateien nur lesen und nichts verändern kann.
- Steht ein Pfad mit **Leerzeichen** im YAML, muss die ganze Zeile in **Anführungszeichen** stehen, so wie oben.

> ⚠️ **Warum nicht nginx?** Mit dem offiziellen `nginx`-Image kommt auf SMB-Freigaben oft **„403 Forbidden“**. Im Log steht dann `index.html … (13: Permission denied)`. nginx liest die Dateien mit einem eingeschränkten Benutzer, und den lassen die Rechte (ACLs) der SMB-Freigabe nicht hinein. `busybox httpd` hat dieses Problem nicht. Wer lieber nginx nutzt, muss die Leserechte des Ordners anpassen.

<!-- -->

> ℹ️ TrueNAS-Freigaben unterscheiden meist **nicht zwischen Groß- und Kleinschreibung**. Ein Umbenennen von `Index.html` in `index.html` wird deshalb manchmal ignoriert. In dem Fall benennst du die Datei in zwei Schritten um (`Index.html` → `x.html` → `index.html`) oder kopierst sie gleich klein geschrieben hinein.

### Variante B: Andere NAS oder Docker-Hosts (Synology, Unraid, Raspberry Pi mit Docker …)

Die Datei [`docker/docker-compose.yml`](docker/docker-compose.yml) enthält dieselbe Konfiguration wie oben. Passe den Pfad an und starte sie mit:

```sh
docker compose up -d
```

### Variante C: Ohne Docker (Raspberry Pi, Linux-Rechner)

Jeder einfache Webserver funktioniert. Am schnellsten geht es mit Python, das ist meist schon installiert:

```sh
cd /pfad/zum/ordner/mit/index.html
python3 -m http.server 8088
```

Für den Dauerbetrieb empfiehlt sich ein Dienst (systemd), Apache, nginx oder lighttpd.

### Variante D: Webspace im Internet

Die Seite enthält keine geheimen Daten und kann deshalb auch auf einem normalen Webspace liegen. Die Werte holt das Tablet trotzdem direkt vom Homey im Heimnetz. Zwei Punkte musst du dabei beachten:

- Ohne Internet lädt das Dashboard nicht.
- Wird die Seite über **https** geladen, blockiert der Browser Anfragen an `http://192.168.1.50`. Als Homey-Adresse trägst du dann die verschlüsselte lokale Adresse ein, die Homey anbietet:
  `https://192-168-1-50.homey.homeylocal.com`. Das ist deine IP mit Bindestrichen statt Punkten.

---

## Schritt 3: Dashboard einrichten

Öffne die Adresse des Dashboards im Browser, z. B. `http://192.168.1.20:8088/`. Beim ersten Start erscheinen die **Einstellungen**:

![Einstellungen beim ersten Start](docs/images/setup-verbindung.png)

1. **Adresse des Homey:** `http://192.168.1.50`. Ohne `http://` wird es automatisch ergänzt.
2. **API-Schlüssel:** den Schlüssel aus Schritt 1 einfügen.
3. **Aktualisieren alle … Sekunden:** `10` ist ein guter Wert.
4. Ganz unten auf **„Speichern & verbinden“** tippen.

Danach erscheinen deine Geräte. Später öffnest du die Einstellungen jederzeit über das **Zahnrad ⚙** oben rechts.

> 💡 **API-Schlüssel aufs Tablet bringen:** Das Abtippen des langen Schlüssels ist mühsam. Schick ihn dir per Notiz oder Mail aufs Tablet und kopier ihn von dort.

Wenn die Verbindung nicht klappt, steht oben in den Einstellungen eine Fehlermeldung. Siehe [Fehlerbehebung](#fehlerbehebung).

![Fehlermeldung bei falscher Adresse](docs/images/fehler-keine-verbindung.png)

---

## Schritt 4: Tablet als Wand-Display einrichten

**iPad / iPhone (Safari):**

1. Öffne das Dashboard in Safari.
2. Tipp auf **Teilen → „Zum Home-Bildschirm“**. Das Dashboard startet danach im **Vollbild ohne Adressleiste**, wie eine App.
3. ⚠️ Unter iOS 12 hat die Home-Bildschirm-Version **einen eigenen Speicher**, getrennt von Safari. Beim ersten Start musst du Adresse und Schlüssel dort noch einmal eintragen.
4. Unter **Einstellungen → Anzeige & Helligkeit → Automatische Sperre** stellst du **„Nie“** ein.
5. Optional: Mit **Einstellungen → Allgemein → Bedienungshilfen → Geführter Zugriff** bleibt das iPad im Dashboard. Du startest ihn, indem du dreimal die Home-Taste drückst.

**Android:** In Chrome über das Menü **„Zum Startbildschirm hinzufügen“**. Für einen echten Kiosk-Betrieb eignen sich Apps wie *Fully Kiosk Browser*.

> 🔋 **Dauerbetrieb am Netzteil:** Kontrollier bei alten Tablets ab und zu, ob sich der Akku aufbläht.

---

## Alle Einstellungen im Detail

### Überschrift, Uhr und Wetter

![Überschrift, Uhr und Wetter](docs/images/setup-ueberschrift-uhr-wetter.png)

- **Überschrift dieses Dashboards:** Der Titel oben links, z. B. „Zuhause“ oder „Energie & PV“. Er wird auch als Name verwendet, wenn du das Dashboard auf den Home-Bildschirm legst.
- **Uhr und Datum anzeigen:** große Uhr mit Wochentag und Datum.
- **Wetter von Homey anzeigen:** aktuelles Wetter mit Temperatur, Zustand, Luftfeuchte und Ort sowie die Vorhersage für die nächsten 8 Stunden. Die Daten kommen vom Homey und werden alle 10 Minuten aktualisiert. Dafür braucht der API-Schlüssel die Berechtigung **Standort**.
- **Wetterdaten prüfen:** zeigt die Rohdaten, die der Homey liefert. Das ist hilfreich, wenn Wetterwerte fehlen (siehe [Fehlerbehebung](#fehlerbehebung)).

![Wetterdaten prüfen](docs/images/setup-wetterdaten-pruefen.png)

### Kacheln und Farben

![Kacheln nebeneinander und Farben](docs/images/setup-kacheln-farben.png)

- **Kacheln nebeneinander:** 1 (volle Breite) bis 6. Die Kacheln teilen sich die Breite gleichmäßig auf. Auf einem iPad im Querformat passen 3 oder 4 gut.
- **Farben:** Hintergrund, Überschriften-Balken, Schalter AN und Schalter AUS.
  - Wenn du auf ein Farbfeld tippst, siehst du die Wirkung sofort als Vorschau.
  - Eigene Farben gibst du als Hex-Wert ein, z. B. `#3a7bd5`.
  - Die **Schriftfarbe passt sich automatisch an**: dunkle Schrift auf hellen Flächen, helle Schrift auf dunklen.
  - **Standardfarben** setzt alles zurück, **Abbrechen** verwirft die Vorschau.

### Hintergrundbild

![Hintergrundbild](docs/images/setup-hintergrundbild.png)

Statt einer Farbe kann ein Bild im Hintergrund liegen. Es gibt zwei Wege:

1. **Datei neben das Dashboard legen (empfohlen):** Kopier z. B. `hintergrund.jpg` in denselben Ordner wie die `index.html` und trag nur den Dateinamen ein. Vorteile: Das Bild hat volle Qualität, alle Tablets können es nutzen, und zum Austauschen ersetzt du einfach die Datei.
2. **„Bild vom Gerät wählen“:** Das Foto wird auf höchstens 1600 Pixel verkleinert und im Browser gespeichert. Ist das Bild zu groß für den Browserspeicher, erscheint ein Hinweis.

Zusätzlich gibt es:

- **Bild abdunkeln** in fünf Stufen, damit die Schrift lesbar bleibt.
- Auf einem Bild wird die Kopfzeile automatisch **weiß mit Schatten** dargestellt.

> ⚠️ **iOS 12:** Hochkant aufgenommene Handyfotos können bei Weg 2 gedreht erscheinen, weil das alte Safari die Drehinformation im Foto ignoriert. Bei Weg 1 passiert das nicht.

### Reihenfolge der Gruppen

![Reihenfolge der Gruppen](docs/images/setup-reihenfolge.png)

Mit **▲** und **▼** verschiebst du die Räume. Was oben in der Liste steht, erscheint auch oben im Dashboard. Neue Räume werden hinten angehängt, alphabetisch sortiert.

### Was soll angezeigt werden?

![Geräte und Werte auswählen](docs/images/setup-auswahl.png)

- Nimmst du den Haken beim **Gerätenamen** weg, verschwindet die ganze Kachel.
- Die Haken bei **einzelnen Werten** blenden nur diesen Wert aus, z. B. „Batterie“ bei einem Fensterkontakt.
- Ohne den Haken bei **„Schalter (an/aus)“** wird die Kachel zur reinen Anzeige und lässt sich nicht mehr antippen.
- **Alle einblenden / Alle ausblenden** setzt alle Haken auf einmal. Praktisch für Dashboards mit wenigen Geräten: erst alle aus, dann die gewünschten wieder an.
- Kommen neue Geräte oder Werte dazu, sind sie zunächst **eingeblendet**.

### Was wird überhaupt angezeigt?

Das Dashboard zeigt pro Gerät:

- **Schalter**: die Fähigkeit `onoff`, wenn sie schaltbar ist. Die ganze Kachel wird dann zum Schalter.
- **Messwerte und Zähler**: alles mit `measure_…` und `meter_…`, z. B. Temperatur, Leistung oder kWh.
- **Alarme**: alles mit `alarm_…`, mit deutschen Texten wie „offen / geschlossen“, „Bewegung / ruhig“ oder „Wasser / trocken“.
- **Weitere reine Anzeigewerte**: Zahlen und Statustexte, z. B. „Ladezustand der Batterie: Laden“.

Der **Batterie-Ladestand in %** steht immer als erster Wert in der Kachel. Werte, die man einstellen kann (z. B. Dimmer oder Solltemperatur), zeigt das Dashboard bewusst nicht an.

---

## Mehrere Dashboards (Profile)

Hängst du an die Adresse `?p=` und einen Namen an, entsteht ein **eigenes Dashboard mit eigenen Einstellungen**:

| Adresse | Profil |
|---|---|
| `http://192.168.1.20:8088/` | Standard |
| `http://192.168.1.20:8088/?p=energie` | „Energie“ |
| `http://192.168.1.20:8088/?p=licht` | „Licht“ |

- Jedes Profil hat eigene **Farben, Hintergrundbilder, Kachelbreiten, Reihenfolgen, Auswahlen und Überschriften**.
- Ein neues Profil **übernimmt Homey-Adresse und API-Schlüssel** automatisch vom Standardprofil.
- Auf dem iPad kannst du jedes Profil einzeln auf den Home-Bildschirm legen.

> Auf **verschiedenen Tablets** brauchst du keine Profile. Jedes Gerät speichert seine Einstellungen ohnehin getrennt.

---

## Fehlerbehebung

| Problem | Ursache und Lösung |
|---|---|
| **Weißer Bildschirm** beim Öffnen von `my.homey.app` auf dem alten Tablet | Die offizielle Web App ist zu modern für Safari 12. Genau dafür gibt es dieses Dashboard. |
| **„403 Forbidden“** vom Webserver | Der Webserver darf die Datei nicht lesen (bei nginx auf SMB-Freigaben), oder die Datei heißt nicht exakt `index.html`. Lösung: `busybox httpd` verwenden (siehe [Variante A](#variante-a-truenas-scale-apps)) bzw. den Dateinamen prüfen. |
| **„404 Not Found“** | Die Datei liegt nicht im eingebundenen Ordner, oder der Pfad im YAML stimmt nicht. |
| **Seite nicht erreichbar** | Die App bzw. der Webserver läuft nicht. Prüf Status und Log der App. |
| **„Keine Verbindung zum Homey … (CORS)“** | Die Homey-Adresse ist falsch, der Homey ist aus, oder das Tablet ist nicht im selben Netz. Bei einer **https**-Seite musst du die Adresse `https://…homey.homeylocal.com` verwenden (siehe [Variante D](#variante-d-webspace-im-internet)). |
| **„Zugriff verweigert (401/403)“** | Der API-Schlüssel ist falsch, wurde gelöscht oder hat zu wenige Rechte. |
| **Schalten funktioniert nicht** | Dem API-Schlüssel fehlt das Recht, Geräte zu **steuern**. |
| **„Wetter: dem API-Schlüssel fehlt die Berechtigung für den Standort“** | Leg einen neuen Schlüssel mit der zusätzlichen Berechtigung *Standort* an. |
| **Wetter zeigt „🌡️“ oder Werte fehlen** | Homey dokumentiert das Format der Wetterdaten nicht offiziell. Tipp in den Einstellungen auf **„Wetterdaten prüfen“** und eröffne ein Issue mit den Rohdaten, dann kann die Auswertung angepasst werden. |
| **Keine Icons** | Der Homey liefert für manche Geräte kein Icon, oder das Icon ist kein SVG. Die Kachel funktioniert trotzdem. |
| **Ein Gerät zeigt nur „–“** | Das Gerät bzw. die Homey-App dazu liefert noch keine Werte. Prüf das in der Homey-App selbst. |
| **Nach „Zum Home-Bildschirm“ sind die Einstellungen weg** | Normal unter iOS 12: Die Home-Bildschirm-Version hat einen eigenen Speicher. Trag die Werte einmal neu ein. |
| **Einstellungen verloren nach dem Löschen der Browserdaten** | Die Einstellungen liegen im Browserspeicher. Trag sie neu ein oder setz feste Werte über `PRESET` (siehe [Für Entwickler](#für-entwickler)). |

---

## Sicherheit

- Der **API-Schlüssel wird im Browser des Tablets gespeichert**. Wer das Tablet in der Hand hat, kann die Geräte schalten, die der Schlüssel erlaubt. Vergib deshalb **nur die nötigsten Rechte** und für jedes Tablet einen **eigenen Schlüssel**.
- Die Verbindung zum Homey läuft im Heimnetz über **http**, also unverschlüsselt. Für ein privates WLAN ist das üblich. In Gast- oder Firmennetzen solltest du es nicht so einsetzen.
- **Gib das Dashboard nicht ins Internet frei**, etwa über eine Portfreigabe im Router.
- Bevor du die `index.html` weitergibst, prüf, dass bei `PRESET` **keine IP und kein Schlüssel** eingetragen sind.

---

## Für Entwickler

### Projektstruktur

```
├── index.html                 Das komplette Dashboard (HTML + CSS + JavaScript, eine Datei)
├── README.md                  Dokumentation (Englisch)
├── README.de.md               Diese Dokumentation (Deutsch)
├── LICENSE                    MIT-Lizenz
├── docker/
│   └── docker-compose.yml     Beispiel-Webserver (busybox httpd)
├── dev/
│   ├── mock-homey.js          Test-Server, simuliert einen Homey mit Beispielgeräten
│   └── beispiel-hintergrund.jpg
└── docs/
    ├── images/                Screenshots für diese Dokumentation
    ├── *.pdf                  Dokumentation als PDF (Deutsch und Englisch)
    └── forum-*.md             Entwürfe für das Homey-Community-Forum
```

### Ohne echten Homey entwickeln

Im Ordner `dev/` liegt ein **Test-Server**, der einen Homey mit erfundenen Beispielgeräten simuliert. Er liefert Zonen, Geräte, Icons und Wetter, und das Schalten funktioniert auch. Du brauchst nur **Node.js** und keine weiteren Pakete:

```sh
node dev/mock-homey.js
```

Dann öffnest du `http://localhost:8080/` und trägst in den Einstellungen ein: Adresse `http://localhost:8080`, Schlüssel `test`.

### Wichtigste Regel: ES5

Das Dashboard soll auf **Safari 12 (iOS 12)** laufen. Der JavaScript-Code ist deshalb bewusst **ES5**:

- ❌ kein `let` / `const`, keine Pfeilfunktionen `=>`, keine Template-Strings `` `…` ``
- ❌ kein `fetch`, kein `async/await`, keine Promises, kein Optional Chaining `?.`
- ❌ keine Module, keine Build-Tools, keine externen Bibliotheken oder CDNs
- ✅ `var`, `function`, `XMLHttpRequest`, `addEventListener`, `localStorage` mit `try/catch`
- CSS: Flexbox mit `-webkit-`-Präfixen. `calc()`, `-webkit-mask` und `filter` funktionieren in Safari 12.

Prüfen lässt sich das z. B. mit [acorn](https://github.com/acornjs/acorn):

```sh
npm install acorn
node -e "const h=require('fs').readFileSync('index.html','utf8'); require('acorn').parse(h.split('<script>')[1].split('</script>')[0],{ecmaVersion:5}); console.log('ES5 OK')"
```

### Verwendete Homey-Schnittstellen

Alle Anfragen gehen an `<Homey-Adresse>` mit dem Header `Authorization: Bearer <API-Schlüssel>`.

| Methode | Pfad | Zweck | Benötigte Berechtigung |
|---|---|---|---|
| GET | `/api/manager/devices/device/` | alle Geräte mit `capabilitiesObj` | Geräte ansehen |
| GET | `/api/manager/zones/zone/` | Zonen (Räume) | Zonen ansehen |
| PUT | `/api/manager/devices/device/<id>/capability/onoff/` mit Body `{"value": true}` | schalten | Geräte steuern |
| GET | `/api/manager/weather/weather` | aktuelles Wetter | Standort |
| GET | `/api/manager/weather/forecast/hourly` | Stundenvorhersage | Standort |
| GET | `iconObj.url` des Geräts | Geräte-Icon (SVG) | Geräte ansehen |

Referenz: [Homey Web API](https://api.developer.homey.app/) und die [API-Dokumentation von node-homey-api](https://athombv.github.io/node-homey-api/).

### Aufbau des Codes (`index.html`)

| Bereich | Funktionen | Aufgabe |
|---|---|---|
| Konfiguration | `PRESET`, `loadCfg`, `saveCfg`, `getProfile` | Einstellungen laden und speichern, Profile über `?p=` |
| HTTP | `api`, `errText` | Anfragen an den Homey (XMLHttpRequest) und Fehlertexte |
| Daten | `refresh`, `startPolling`, `toggle` | regelmäßiges Abfragen und Schalten |
| Auswahl der Werte | `isSensorCap`, `capRank`, `deviceParts` | welche Fähigkeiten angezeigt werden und in welcher Reihenfolge |
| Formatierung | `fmtCap`, `fmtNumber`, `ALARM_TEXT`, `txt` | Werte, Einheiten und Alarmtexte |
| Anzeige | `render`, `zoneCompare`, `cardWidth` | Kacheln und Gruppen erzeugen |
| Icons | `iconUrl`, `loadIcon`, `iconHtml` | Icons laden, als Maske einfärben, zwischenspeichern |
| Design | `applyTheme`, `applyBgImage`, `textOn`, `mix` | Farben, Kontrast, Hintergrundbild |
| Einstellungen | `showSetup`, `buildDevList`, `buildZoneList`, `buildColorRows` | Einstellungsdialog |
| Uhr und Wetter | `renderInfo`, `loadWeather`, `parseWeather`, `weatherInfo`, `WMAP` | Infoleiste oben |

### Gespeicherte Einstellungen

Die Einstellungen liegen im `localStorage` unter `homeyDashCfg`, bei Profilen unter `homeyDashCfg_<profil>`:

```json
{
  "host": "http://192.168.1.50",
  "apiKey": "…",
  "interval": 10,
  "title": "Zuhause",
  "cols": 4,
  "colors": { "bg": "#14171c", "head": "#2c3440", "on": "#3a5f8f", "off": "#20252d" },
  "bgImage": "hintergrund.jpg",
  "bgDim": 30,
  "showClock": true,
  "showWeather": true,
  "zoneOrder": ["<zonen-id>", "…"],
  "hidden": { "<geräte-id>": true },
  "hiddenCaps": { "<geräte-id>|<capability>": true }
}
```

### Häufige Erweiterungen

- **Neuer Alarmtext:** Eintrag in `ALARM_TEXT` ergänzen, z. B. `alarm_heat: ["OK", "Hitze!"]`.
- **Weitere Werte anzeigen** (z. B. Dimmer als Prozent): `isSensorCap()` anpassen.
- **Andere Wetterformate:** Feldnamen in `TEMP_KEYS`, `STATE_KEYS`, `TIME_KEYS` ergänzen, Wetterzustände in `WMAP`.
- **Dimmen oder Thermostat steuern:** Neue PUT-Anfragen auf die Fähigkeiten `dim` bzw. `target_temperature`, nach dem Vorbild von `toggle()`.
- **Live-Aktualisierung statt Abfragen alle x Sekunden:** Homey bietet zusätzlich eine Socket.IO-Schnittstelle. Unter iOS 12 ist das aber aufwendiger, deshalb nutzt das Dashboard bewusst einfaches Abfragen.

### Mitmachen

Fehlermeldungen, Ideen und Pull Requests sind willkommen. Bitte:

1. den Code **ES5-kompatibel** halten (siehe oben),
2. Änderungen mit `dev/mock-homey.js` und möglichst auch auf einem echten alten Tablet testen,
3. **keine echten IP-Adressen, Schlüssel oder Gerätenamen** in Screenshots oder Code committen.

---

## Versionen

**1.0.0**: erste Veröffentlichung

- Geräte nach Zonen, Schalten, Sensoren, Alarme, Statuswerte, Batterie in %
- Geräte-Icons aus Homey
- Uhr und Wetter (aktuell und stündlich) von Homey
- Farben, Hintergrundbild, Kachelbreite, Gruppen-Reihenfolge, Ein- und Ausblenden
- Profile über `?p=`

---

## Lizenz

[MIT](LICENSE). Du darfst das Dashboard frei nutzen, verändern und weitergeben.

*Dieses Projekt ist ein privates Community-Projekt und steht in keiner Verbindung zu Athom B.V., dem Hersteller von Homey. „Homey“ ist eine Marke von Athom.*
