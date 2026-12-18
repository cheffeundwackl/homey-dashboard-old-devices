# Homey Dashboard for Old Tablets

🇬🇧 English · 🇩🇪 [Deutsche Version](README.de.md)

A lightweight wall dashboard for **Homey Pro** that also runs on **old tablets**, for example an iPad Air 1 with iOS 12. The official Homey app and the Homey Web App no longer run on such devices.

The dashboard is **a single HTML file**. It needs no installation on the Homey, no cloud and no subscription. The tablet's browser reads the values directly from the Homey's local API in your home network.

> ℹ️ The **user interface is currently in German** (screenshots included). Translating it is a good first contribution, see [For developers](#for-developers).

![Dashboard with clock, weather and devices](docs/images/dashboard.png)

---

## Contents

1. [Features](#features)
2. [Requirements](#requirements)
3. [How it works](#how-it-works)
4. [Step 1: Create an API key on the Homey](#step-1-create-an-api-key-on-the-homey)
5. [Step 2: Host the dashboard file](#step-2-host-the-dashboard-file)
6. [Step 3: Set up the dashboard](#step-3-set-up-the-dashboard)
7. [Step 4: Set up the tablet as a wall display](#step-4-set-up-the-tablet-as-a-wall-display)
8. [All settings in detail](#all-settings-in-detail)
9. [Multiple dashboards (profiles)](#multiple-dashboards-profiles)
10. [Troubleshooting](#troubleshooting)
11. [Security](#security)
12. [For developers](#for-developers)
13. [Versions](#versions)
14. [License](#license)

---

## Features

- **All devices grouped by room (zone)** as tiles, with the icon from the Homey device list
- **Tap to switch** any device with an on/off capability (lights, sockets, Shelly etc.)
- **Sensor values:** temperature, humidity, power, meter readings, battery in %, alarms (window open, motion, water, smoke …) and status values (e.g. "charging / discharging" for a home battery)
- **Clock with date** and **weather from Homey**: current weather plus an 8-hour forecast
- **Custom colours** for background, heading bars and switches (on/off)
- **Background image** instead of a colour, with adjustable dimming
- **Adjustable tile width** (1 to 6 tiles per row)
- **Custom order of rooms**
- **Show or hide devices and individual values**
- **Multiple dashboards (profiles)** with their own settings, e.g. one for "Energy" and one for "Lights"
- **Runs in old browsers**: Safari from iOS 12 and any current browser
- **Purely local:** device data only travels between tablet and Homey

| With background image | Light profile "Energie & PV" |
|---|---|
| ![Dashboard with background image](docs/images/dashboard-hintergrundbild.png) | ![Light energy dashboard](docs/images/dashboard-profil-hell.png) |

---

## Requirements

**Homey:** The dashboard needs the **local Web API with API keys**. It is available on:

| Model | Works? |
|---|---|
| Homey Pro (Early 2023) | ✅ yes |
| Homey Pro mini | ✅ yes |
| Homey Pro (2026) | ✅ yes |
| Homey Self-Hosted Server | ✅ yes |
| Homey Pro (Early 2019) and older (2016–2019) | ❌ no, no local API with API keys |
| Homey Cloud (with Homey Bridge) | ❌ no, there is no Homey in the home network |

**Tablet or screen:** any device with a browser on the same Wi-Fi as the Homey. Tested with an **iPad Air 1 (iOS 12.5.7, Safari)** and **Firefox on Linux**.

**A place for the file** (see [Step 2](#step-2-host-the-dashboard-file)): a NAS, a Raspberry Pi or any small web server in your home network. To just try it on a PC, double-clicking the file is enough.

---

## How it works

```
 ┌──────────────┐   1. loads index.html    ┌───────────────────────┐
 │    Tablet    │ ◄─────────────────────── │ Web server (e.g. NAS) │
 │  (browser)   │                          └───────────────────────┘
 │              │   2. reads values,
 │              │      switches devices      ┌───────────────────────┐
 │              │ ◄────────────────────────► │      Homey Pro        │
 └──────────────┘   (local API, every 10 s)  └───────────────────────┘
```

1. The web server only delivers the **empty page** (`index.html`). It never sees any data.
2. Every few seconds, the **tablet's browser** asks the Homey directly for devices and values, authenticating with the API key.
3. When you tap a tile, the browser sends the switch command directly to the Homey.

**The settings** (Homey address, API key, colours, selection) are stored **in the browser of each tablet**, not on the server and not on the Homey. That is why every tablet can look different.

---

## Step 1: Create an API key on the Homey

1. On your PC, open the **Homey Web App** at **https://my.homey.app** and sign in.
2. Select your Homey.
3. Go to **Settings → API Keys** (bottom left).
4. Click **New API Key** and give it a name, e.g. `Dashboard Hallway`.
5. Choose the **permissions**:
    - **view** devices
    - **control** devices, so that switching works
    - **view** zones, for grouping by room
    - **view location** (geolocation), only if you want to show the weather
6. Click **Create** and **copy the key immediately**. It is shown only once.

> 💡 **Tip:** Create a separate key for each tablet. If a tablet gets lost, you only delete its key.

<!-- -->

> ℹ️ The page `http://<homey-ip>/` in a browser is **not** the place for the key. It only shows the Homey's local sign-in. The key is entered later **in the dashboard**.

**The Homey's IP address** can be found in the Homey app under *Settings → General*. In this guide we use `192.168.1.50` as an example. It's best to give the Homey a **fixed IP address** in your router so the address doesn't change.

---

## Step 2: Host the dashboard file

Download **[`index.html`](index.html)**. The file needs a place from which the tablet can load it via a web address.

> **Why a web server?** On a PC you can simply double-click the file (`file://…`). Safari on iPad and iPhone, however, cannot run local HTML files with JavaScript. The Files app only shows a preview.

### Option A: TrueNAS SCALE (Apps)

This is how the dashboard was originally set up.

1. Create a folder in one of your shares, e.g. `homey-dashboard`, and copy `index.html` into it.
2. The **full path** on the TrueNAS is shown under **Shares → SMB** in the *Path* column, e.g. `/mnt/tank/data`. Append the folder name to it.
3. In TrueNAS go to **Apps → Discover Apps → ⋮ → Install via YAML**.
4. Name: `homey-dashboard`. Paste the following configuration and adjust the path:

```yaml
services:
  web:
    image: busybox:latest
    restart: unless-stopped
    command: ["httpd", "-f", "-v", "-p", "80", "-h", "/www"]
    ports:
      - "8088:80"
    volumes:
      - "/mnt/tank/data/homey-dashboard:/www:ro"
```

**5.** Click **Save** and wait until the app shows **Running**.

**6.** Check the result in a browser: `http://192.168.1.20:8088/`. Replace `192.168.1.20` with the IP of your TrueNAS.

**Notes on the configuration:**

- `busybox httpd` is a tiny web server that only serves files.
- **Port 8088**, because 80 and 443 are already used by the TrueNAS web interface.
- `:ro` means the web server can only read the files and cannot change anything.
- If the path in the YAML contains **spaces**, the whole line must be in **quotes**, as above.

> ⚠️ **Why not nginx?** With the official `nginx` image you often get **"403 Forbidden"** on SMB shares. The log then shows `index.html … (13: Permission denied)`. nginx reads the files as a restricted user, and the permissions (ACLs) of the SMB share don't let that user in. `busybox httpd` doesn't have this problem. If you prefer nginx, you have to adjust the folder's read permissions.

<!-- -->

> ℹ️ TrueNAS shares are usually **case-insensitive**. Renaming `Index.html` to `index.html` is therefore sometimes ignored. In that case rename the file in two steps (`Index.html` → `x.html` → `index.html`) or copy it in with a lowercase name right away.

### Option B: Other NAS or Docker hosts (Synology, Unraid, Raspberry Pi with Docker …)

The file [`docker/docker-compose.yml`](docker/docker-compose.yml) contains the same configuration as above. Adjust the path and start it with:

```sh
docker compose up -d
```

### Option C: Without Docker (Raspberry Pi, Linux computer)

Any simple web server works. Python is the quickest and usually already installed:

```sh
cd /path/to/folder/with/index.html
python3 -m http.server 8088
```

For permanent use, set up a service (systemd), Apache, nginx or lighttpd.

### Option D: Web hosting on the internet

The page contains no secret data, so it can also live on regular web hosting. The tablet still reads the values directly from the Homey in your home network. Two things to keep in mind:

- Without internet, the dashboard won't load.
- If the page is loaded via **https**, the browser blocks requests to `http://192.168.1.50`. In that case, use the encrypted local address that Homey provides as the Homey address:
  `https://192-168-1-50.homey.homeylocal.com`. That's your IP with dashes instead of dots.

---

## Step 3: Set up the dashboard

Open the dashboard address in a browser, e.g. `http://192.168.1.20:8088/`. On first start, the **settings** appear (the interface is in German):

![Settings on first start](docs/images/setup-verbindung.png)

1. **Adresse des Homey** (Homey address): `http://192.168.1.50`. `http://` is added automatically if missing.
2. **API-Schlüssel** (API key): paste the key from Step 1.
3. **Aktualisieren alle … Sekunden** (refresh every … seconds): `10` is a good value.
4. Tap **"Speichern & verbinden"** (save & connect) at the very bottom.

Your devices will then appear. You can open the settings at any time via the **gear icon ⚙** at the top right.

> 💡 **Getting the API key onto the tablet:** Typing the long key is tedious. Send it to the tablet as a note or email and copy it from there.

If the connection fails, an error message appears at the top of the settings. See [Troubleshooting](#troubleshooting).

![Error message with a wrong address](docs/images/fehler-keine-verbindung.png)

---

## Step 4: Set up the tablet as a wall display

**iPad / iPhone (Safari):**

1. Open the dashboard in Safari.
2. Tap **Share → "Add to Home Screen"**. The dashboard then starts **full screen without the address bar**, like an app.
3. ⚠️ On iOS 12, the home screen version has **its own storage**, separate from Safari. On first launch you need to enter the address and key there once more.
4. Under **Settings → Display & Brightness → Auto-Lock**, select **"Never"**.
5. Optional: With **Settings → General → Accessibility → Guided Access**, the iPad stays in the dashboard. You start it by pressing the Home button three times.

**Android:** In Chrome, use **"Add to Home screen"** from the menu. For a real kiosk mode, apps like *Fully Kiosk Browser* are a good choice.

> 🔋 **Running permanently on the charger:** With old tablets, check from time to time that the battery isn't swelling.

---

## All settings in detail

The labels in brackets are the German terms shown in the interface.

### Title, clock and weather

![Title, clock and weather](docs/images/setup-ueberschrift-uhr-wetter.png)

- **Title of this dashboard** (*Überschrift dieses Dashboards*): the heading at the top left, e.g. "Home" or "Energy & PV". It's also used as the name when you add the dashboard to the home screen.
- **Show clock and date** (*Uhr und Datum anzeigen*): large clock with weekday and date.
- **Show weather from Homey** (*Wetter von Homey anzeigen*): current weather with temperature, condition, humidity and location, plus the forecast for the next 8 hours. The data comes from the Homey and is refreshed every 10 minutes. The API key needs the **location** permission for this.
- **Check weather data** (*Wetterdaten prüfen*): shows the raw data the Homey delivers. This helps when weather values are missing (see [Troubleshooting](#troubleshooting)).

![Check weather data](docs/images/setup-wetterdaten-pruefen.png)

### Tiles and colours

![Tiles per row and colours](docs/images/setup-kacheln-farben.png)

- **Tiles per row** (*Kacheln nebeneinander*): 1 (full width) to 6. The tiles share the width evenly. On an iPad in landscape, 3 or 4 work well.
- **Colours** (*Farben*): background, heading bars, switch ON and switch OFF.
    - Tapping a colour swatch shows the result immediately as a preview.
    - Custom colours can be entered as hex values, e.g. `#3a7bd5`.
    - The **text colour adapts automatically**: dark text on light surfaces, light text on dark ones.
    - **Standardfarben** (default colours) resets everything, **Abbrechen** (cancel) discards the preview.

### Background image

![Background image](docs/images/setup-hintergrundbild.png)

Instead of a colour, an image can be used as the background. There are two ways:

1. **Put a file next to the dashboard (recommended):** Copy e.g. `hintergrund.jpg` into the same folder as `index.html` and enter just the file name. Advantages: full quality, every tablet can use it, and to change it you simply replace the file.
2. **"Bild vom Gerät wählen"** (pick image from device): The photo is scaled down to at most 1600 pixels and stored in the browser. If the image is too large for the browser storage, a message appears.

In addition:

- **Dim image** (*Bild abdunkeln*) in five levels, so the text stays readable.
- On an image, the header is automatically shown **in white with a shadow**.

> ⚠️ **iOS 12:** Phone photos taken in portrait orientation may appear rotated with option 2, because the old Safari ignores the orientation information in the photo. Option 1 doesn't have this problem.

### Order of groups

![Order of groups](docs/images/setup-reihenfolge.png)

Use **▲** and **▼** to move the rooms. What's at the top of the list appears at the top of the dashboard. New rooms are added at the end, sorted alphabetically.

### What should be shown?

![Selecting devices and values](docs/images/setup-auswahl.png)

- Unticking a **device name** hides the entire tile.
- Unticking **individual values** hides only that value, e.g. "Batterie" (battery) on a window sensor.
- Without the tick at **"Schalter (an/aus)"** (switch on/off), the tile becomes display-only and can no longer be tapped.
- **Alle einblenden / Alle ausblenden** (show all / hide all) sets all ticks at once. Handy for dashboards with only a few devices: hide all first, then tick the ones you want.
- New devices or values are **shown** by default.

### What is shown at all?

For each device, the dashboard shows:

- **Switch**: the `onoff` capability, if it is settable. The whole tile then becomes a switch.
- **Measurements and meters**: everything with `measure_…` and `meter_…`, e.g. temperature, power or kWh.
- **Alarms**: everything with `alarm_…`, with German texts such as "offen / geschlossen" (open / closed), "Bewegung / ruhig" (motion / quiet) or "Wasser / trocken" (water / dry).
- **Other read-only values**: numbers and status texts, e.g. "Ladezustand der Batterie: Laden" (battery charging state: charging).

The **battery level in %** is always the first value on a tile. Values that can be set (e.g. dimmers or target temperature) are deliberately not shown.

---

## Multiple dashboards (profiles)

Adding `?p=` and a name to the address creates a **separate dashboard with its own settings**:

| Address | Profile |
|---|---|
| `http://192.168.1.20:8088/` | default |
| `http://192.168.1.20:8088/?p=energy` | "Energy" |
| `http://192.168.1.20:8088/?p=lights` | "Lights" |

- Each profile has its own **colours, background images, tile widths, orders, selections and titles**.
- A new profile **takes over the Homey address and API key** from the default profile automatically.
- On the iPad, you can add each profile to the home screen separately.

> On **different tablets** you don't need profiles. Each device stores its settings separately anyway.

---

## Troubleshooting

| Problem | Cause and solution |
|---|---|
| **White screen** when opening `my.homey.app` on the old tablet | The official Web App is too modern for Safari 12. That's exactly what this dashboard is for. |
| **"403 Forbidden"** from the web server | The web server isn't allowed to read the file (nginx on SMB shares), or the file isn't named exactly `index.html`. Solution: use `busybox httpd` (see [Option A](#option-a-truenas-scale-apps)) and check the file name. |
| **"404 Not Found"** | The file isn't in the mounted folder, or the path in the YAML is wrong. |
| **Page not reachable** | The app or web server isn't running. Check the app's status and log. |
| **"Keine Verbindung zum Homey … (CORS)"** (no connection) | The Homey address is wrong, the Homey is off, or the tablet is not on the same network. On an **https** page, use the address `https://…homey.homeylocal.com` (see [Option D](#option-d-web-hosting-on-the-internet)). |
| **"Zugriff verweigert (401/403)"** (access denied) | The API key is wrong, was deleted or lacks permissions. |
| **Switching doesn't work** | The API key lacks the permission to **control** devices. |
| **"Wetter: dem API-Schlüssel fehlt die Berechtigung für den Standort"** | Weather: the API key lacks the location permission. Create a new key with the additional *location* permission. |
| **Weather shows "🌡️" or values are missing** | Homey doesn't officially document the format of its weather data. Tap **"Wetterdaten prüfen"** (check weather data) in the settings and open an issue with the raw data so the parsing can be adjusted. |
| **No icons** | The Homey doesn't provide an icon for some devices, or the icon isn't an SVG. The tile still works. |
| **A device only shows "–"** | The device or its Homey app isn't delivering values yet. Check this in the Homey app itself. |
| **Settings gone after "Add to Home Screen"** | Normal on iOS 12: the home screen version has its own storage. Enter the values once more. |
| **Settings lost after clearing browser data** | The settings live in browser storage. Enter them again or set fixed values via `PRESET` (see [For developers](#for-developers)). |

---

## Security

- The **API key is stored in the tablet's browser**. Anyone holding the tablet can switch the devices the key allows. So grant **only the permissions you need** and use a **separate key** for each tablet.
- The connection to the Homey runs over **http** in your home network, i.e. unencrypted. That's common for a private Wi-Fi, but don't use it this way on guest or company networks.
- **Don't expose the dashboard to the internet**, e.g. via port forwarding on your router.
- Before you share `index.html`, make sure that **no IP and no key** are entered in `PRESET`.

---

## For developers

### Project structure

```
├── index.html                 The complete dashboard (HTML + CSS + JavaScript in one file)
├── README.md                  This documentation (English)
├── README.de.md               Documentation (German)
├── LICENSE                    MIT license
├── docker/
│   └── docker-compose.yml     Example web server (busybox httpd)
├── dev/
│   ├── mock-homey.js          Test server that simulates a Homey with example devices
│   └── beispiel-hintergrund.jpg
└── docs/
    ├── images/                Screenshots for this documentation
    ├── *.pdf                  Documentation as PDF (English and German)
    └── forum-*.md             Drafts for the Homey Community forum
```

### Develop without a real Homey

The `dev/` folder contains a **test server** that simulates a Homey with made-up example devices. It serves zones, devices, icons and weather, and switching works too. All you need is **Node.js**, no further packages:

```sh
node dev/mock-homey.js
```

Then open `http://localhost:8080/` and enter in the settings: address `http://localhost:8080`, key `test`.

### Most important rule: ES5

The dashboard has to run on **Safari 12 (iOS 12)**. The JavaScript code is therefore deliberately **ES5**:

- ❌ no `let` / `const`, no arrow functions `=>`, no template strings `` `…` ``
- ❌ no `fetch`, no `async/await`, no promises, no optional chaining `?.`
- ❌ no modules, no build tools, no external libraries or CDNs
- ✅ `var`, `function`, `XMLHttpRequest`, `addEventListener`, `localStorage` with `try/catch`
- CSS: flexbox with `-webkit-` prefixes. `calc()`, `-webkit-mask` and `filter` work in Safari 12.

You can check this e.g. with [acorn](https://github.com/acornjs/acorn):

```sh
npm install acorn
node -e "const h=require('fs').readFileSync('index.html','utf8'); require('acorn').parse(h.split('<script>')[1].split('</script>')[0],{ecmaVersion:5}); console.log('ES5 OK')"
```

### Homey endpoints used

All requests go to `<Homey address>` with the header `Authorization: Bearer <API key>`.

| Method | Path | Purpose | Required permission |
|---|---|---|---|
| GET | `/api/manager/devices/device/` | all devices with `capabilitiesObj` | view devices |
| GET | `/api/manager/zones/zone/` | zones (rooms) | view zones |
| PUT | `/api/manager/devices/device/<id>/capability/onoff/` with body `{"value": true}` | switch | control devices |
| GET | `/api/manager/weather/weather` | current weather | location |
| GET | `/api/manager/weather/forecast/hourly` | hourly forecast | location |
| GET | the device's `iconObj.url` | device icon (SVG) | view devices |

Reference: [Homey Web API](https://api.developer.homey.app/) and the [node-homey-api documentation](https://athombv.github.io/node-homey-api/).

### Code overview (`index.html`)

| Area | Functions | Purpose |
|---|---|---|
| Configuration | `PRESET`, `loadCfg`, `saveCfg`, `getProfile` | load and save settings, profiles via `?p=` |
| HTTP | `api`, `errText` | requests to the Homey (XMLHttpRequest) and error texts |
| Data | `refresh`, `startPolling`, `toggle` | periodic polling and switching |
| Value selection | `isSensorCap`, `capRank`, `deviceParts` | which capabilities are shown, and in which order |
| Formatting | `fmtCap`, `fmtNumber`, `ALARM_TEXT`, `txt` | values, units and alarm texts |
| Rendering | `render`, `zoneCompare`, `cardWidth` | create tiles and groups |
| Icons | `iconUrl`, `loadIcon`, `iconHtml` | load icons, colour them via CSS mask, cache them |
| Design | `applyTheme`, `applyBgImage`, `textOn`, `mix` | colours, contrast, background image |
| Settings | `showSetup`, `buildDevList`, `buildZoneList`, `buildColorRows` | settings dialog |
| Clock and weather | `renderInfo`, `loadWeather`, `parseWeather`, `weatherInfo`, `WMAP` | info bar at the top |

### Stored settings

Settings are kept in `localStorage` under `homeyDashCfg`, for profiles under `homeyDashCfg_<profile>`:

```json
{
  "host": "http://192.168.1.50",
  "apiKey": "…",
  "interval": 10,
  "title": "Home",
  "cols": 4,
  "colors": { "bg": "#14171c", "head": "#2c3440", "on": "#3a5f8f", "off": "#20252d" },
  "bgImage": "hintergrund.jpg",
  "bgDim": 30,
  "showClock": true,
  "showWeather": true,
  "zoneOrder": ["<zone-id>", "…"],
  "hidden": { "<device-id>": true },
  "hiddenCaps": { "<device-id>|<capability>": true }
}
```

### Common extensions

- **Translate the interface:** All visible texts are in `index.html` (HTML labels, `ALARM_TEXT`, `WTAGE`/`MONATE`, `WMAP` and messages in `errText`). A small language table would be a welcome contribution.
- **New alarm text:** add an entry to `ALARM_TEXT`, e.g. `alarm_heat: ["OK", "Heat!"]`.
- **Show more values** (e.g. dimmer as percent): adjust `isSensorCap()`.
- **Other weather formats:** add field names to `TEMP_KEYS`, `STATE_KEYS`, `TIME_KEYS`, and weather conditions to `WMAP`.
- **Control dimmers or thermostats:** new PUT requests for the `dim` or `target_temperature` capabilities, modelled on `toggle()`.
- **Live updates instead of polling:** Homey also offers a Socket.IO interface. That's more complex on iOS 12, which is why the dashboard deliberately uses simple polling.

### Contributing

Bug reports, ideas and pull requests are welcome. Please:

1. keep the code **ES5-compatible** (see above),
2. test changes with `dev/mock-homey.js` and, if possible, on a real old tablet,
3. **don't commit real IP addresses, keys or device names** in screenshots or code.

---

## Versions

**1.0.0**: first release

- Devices by zone, switching, sensors, alarms, status values, battery in %
- Device icons from Homey
- Clock and weather (current and hourly) from Homey
- Colours, background image, tile width, group order, show/hide
- Profiles via `?p=`

---

## License

[MIT](LICENSE). You may freely use, modify and share the dashboard.

*This is a private community project and is not affiliated with Athom B.V., the maker of Homey. "Homey" is a trademark of Athom.*
