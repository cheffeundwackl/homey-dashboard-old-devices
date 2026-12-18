/*
 * Test-Server für die Entwicklung – simuliert einen Homey Pro mit Beispielgeräten.
 *
 * Start:   node dev/mock-homey.js            (Port 8080)
 *          PORT=9000 node dev/mock-homey.js
 *
 * Dann im Browser öffnen:  http://localhost:8080/
 * In den Einstellungen des Dashboards eintragen:
 *   Adresse des Homey:  http://localhost:8080
 *   API-Schlüssel:      test   (beliebiger Text, wird nicht geprüft)
 *
 * Der Server liefert:
 *   /                                         -> index.html aus dem Projektordner
 *   /<datei>                                  -> weitere Dateien aus dem Projektordner (z. B. Bilder)
 *   GET  /api/manager/zones/zone/             -> Zonen
 *   GET  /api/manager/devices/device/         -> Geräte mit capabilitiesObj
 *   PUT  /api/manager/devices/device/:id/capability/onoff/  -> schalten
 *   GET  /api/manager/weather/weather         -> aktuelles Wetter (Beispielformat)
 *   GET  /api/manager/weather/forecast/hourly -> Stundenvorhersage (Beispielformat)
 *   GET  /api/icon/:name                      -> SVG-Icons
 *
 * Nur Node.js nötig, keine weiteren Pakete.
 */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = parseInt(process.env.PORT || "8080", 10);
const ROOT = path.join(__dirname, "..");

/* ---------- Icons (einfache SVGs, schwarz – das Dashboard färbt sie ein) ---------- */
const ICONS = {
  bulb: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2z"/><rect x="9" y="19" width="6" height="2" rx="1"/></svg>',
  plug: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="8" y="2" width="2" height="6"/><rect x="14" y="2" width="2" height="6"/><path d="M6 8h12v4a6 6 0 0 1-5 5.9V22h-2v-4.1A6 6 0 0 1 6 12z"/></svg>',
  window: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 3h16v18H4zM6 5v6h5V5zm7 0v6h5V5zM6 13v6h5v-6zm7 0v6h5v-6z" fill-rule="evenodd"/></svg>',
  thermo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 3a2 2 0 0 1 4 0v10.3a4.5 4.5 0 1 1-4 0z"/></svg>',
  battery: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="9" y="1" width="6" height="3" rx="1"/><rect x="6" y="3" width="12" height="20" rx="2"/></svg>',
  sun: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="2" y="9" width="20" height="13" rx="1"/><path d="M12 1l2 4h-4z"/><circle cx="12" cy="6" r="3"/></svg>',
  meter: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 3h18v18H3zM6 6v5h12V6zm1 8v3h2v-3zm4 0v3h2v-3zm4 0v3h2v-3z" fill-rule="evenodd"/></svg>',
  motion: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="13" cy="4" r="2"/><path d="M10 7l4 1 2 4 3 1-1 2-4-1-1-2-1 4 3 3v5h-2v-4l-3-3-2 7H6l3-11-2 1v3H5V9z"/></svg>'
};

/* ---------- Beispieldaten (frei erfunden) ---------- */
const ZONES = {
  "z-wohn": { id: "z-wohn", name: "Wohnzimmer" },
  "z-kueche": { id: "z-kueche", name: "Küche" },
  "z-energie": { id: "z-energie", name: "Energie" },
  "z-flur": { id: "z-flur", name: "Flur" }
};

function num(title, value, units) { return { type: "number", title, value, units, getable: true, setable: false }; }
function bool(title, value) { return { type: "boolean", title, value, getable: true, setable: false }; }
function sw(value) { return { type: "boolean", title: "Eingeschaltet", value, getable: true, setable: true }; }

const DEVICES = {
  "d-stehlampe": { name: "Stehlampe", zone: "z-wohn", icon: "bulb", caps: { onoff: sw(true), measure_power: num("Leistung", 7.4, "W") } },
  "d-decke": { name: "Deckenlicht", zone: "z-wohn", icon: "bulb", caps: { onoff: sw(false) } },
  "d-tv": { name: "Steckdose Fernseher", zone: "z-wohn", icon: "plug", caps: { onoff: sw(true), measure_power: num("Leistung", 86.2, "W"), meter_power: num("Energie", 412.6, "kWh") } },
  "d-fenster": { name: "Fenster Terrassentür links", zone: "z-wohn", icon: "window", caps: { alarm_contact: bool("Kontakt", true), measure_temperature: num("Temperatur", 21.4, "°C"), measure_battery: num("Batterie", 92, "%") } },
  "d-klima": { name: "Raumklima", zone: "z-wohn", icon: "thermo", caps: { measure_temperature: num("Temperatur", 21.8, "°C"), measure_humidity: num("Luftfeuchtigkeit", 48, "%") } },

  "d-kaffee": { name: "Kaffeemaschine", zone: "z-kueche", icon: "plug", caps: { onoff: sw(false), measure_power: num("Leistung", 0, "W") } },
  "d-arbeit": { name: "Arbeitslicht", zone: "z-kueche", icon: "bulb", caps: { onoff: sw(true) } },
  "d-wasser": { name: "Wassermelder Spüle", zone: "z-kueche", icon: "thermo", caps: { alarm_water: bool("Wasser", false), measure_battery: num("Batterie", 77, "%") } },

  "d-wr": { name: "Wechselrichter", zone: "z-energie", icon: "sun", caps: { measure_power: num("Leistung", 4210, "W"), meter_power: num("Gesamtertrag", 18342.7, "kWh") } },
  "d-speicher": { name: "Batteriespeicher", zone: "z-energie", icon: "battery", caps: {
    measure_battery: num("Batterie", 68, "%"),
    measure_power: num("Leistung", 1450, "W"),
    battery_charging_state: { type: "enum", title: "Ladezustand der Batterie", value: "charging", getable: true, setable: false,
      values: [{ id: "idle", title: "Leerlauf" }, { id: "charging", title: "Laden" }, { id: "discharging", title: "Entladen" }] }
  } },
  "d-zaehler": { name: "Energiezähler", zone: "z-energie", icon: "meter", caps: { measure_power: num("Netz", -2310, "W"), meter_power: num("Bezug", 9821.3, "kWh"), "meter_power.exported": num("Einspeisung", 14552.9, "kWh") } },

  "d-bewegung": { name: "Bewegungsmelder", zone: "z-flur", icon: "motion", caps: { alarm_motion: bool("Bewegung", false), measure_luminance: num("Helligkeit", 120, "lx"), measure_battery: num("Batterie", 54, "%") } },
  "d-flurlicht": { name: "Flurlicht", zone: "z-flur", icon: "bulb", caps: { onoff: sw(false) } }
};

function deviceList() {
  const out = {};
  for (const id of Object.keys(DEVICES)) {
    const d = DEVICES[id];
    out[id] = {
      id, name: d.name, zone: d.zone, available: true,
      iconObj: { id: d.icon, url: "/api/icon/" + d.icon },
      capabilitiesObj: d.caps
    };
  }
  return out;
}

/* Beispielformat für das Wetter – das echte Homey-Format ist nicht offiziell dokumentiert */
function weatherNow() { return { city: "Musterstadt", temperature: 6.3, humidity: 0.71, state: "Clouds" }; }
function weatherHourly() {
  const states = ["Clouds", "Clouds", "Rain", "Rain", "Clouds", "Clear", "Clear", "Clear", "Clouds", "Snow"];
  const start = new Date(); start.setMinutes(0, 0, 0);
  const out = [];
  for (let i = 0; i < 12; i++) {
    out.push({ date: new Date(start.getTime() + i * 3600000).toISOString(), temperature: 6 - i * 0.5, state: states[i % states.length] });
  }
  return out;
}

/* ---------- Server ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".js": "text/javascript" };

function send(res, code, body, type) {
  res.writeHead(code, { "Content-Type": type || "application/json; charset=utf-8" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}

http.createServer((req, res) => {
  /* wie ein echter Homey: Zugriff von anderen Seiten erlauben (CORS) */
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

  const url = req.url.split("?")[0];

  if (url.indexOf("/api/") === 0 && !/^Bearer .+/.test(req.headers.authorization || "")) {
    return send(res, 401, { error: "Missing API key" });
  }
  if (url.indexOf("/api/manager/zones/zone") === 0) { return send(res, 200, ZONES); }
  if (url === "/api/manager/weather/weather") { return send(res, 200, weatherNow()); }
  if (url === "/api/manager/weather/forecast/hourly") { return send(res, 200, weatherHourly()); }
  if (url.indexOf("/api/icon/") === 0) {
    const svg = ICONS[url.substr(10)];
    return svg ? send(res, 200, svg, "image/svg+xml") : send(res, 404, { error: "not found" });
  }
  const m = /^\/api\/manager\/devices\/device\/([^/]+)\/capability\/([^/]+)\/?$/.exec(url);
  if (m && req.method === "PUT") {
    let body = "";
    req.on("data", c => { body += c; });
    req.on("end", () => {
      const d = DEVICES[decodeURIComponent(m[1])];
      const cap = d && d.caps[m[2]];
      if (!cap || !cap.setable) { return send(res, 404, { error: "not found" }); }
      try { cap.value = JSON.parse(body).value; } catch (e) { return send(res, 400, { error: "bad json" }); }
      console.log("Schalte", d.name, "->", cap.value);
      send(res, 200, null);
    });
    return;
  }
  if (url.indexOf("/api/manager/devices/device") === 0) { return send(res, 200, deviceList()); }

  /* statische Dateien aus dem Projektordner */
  const file = path.normalize(path.join(ROOT, url === "/" ? "index.html" : decodeURIComponent(url)));
  if (file.indexOf(ROOT) !== 0) { return send(res, 403, "Forbidden", "text/plain"); }
  fs.readFile(file, (err, data) => {
    if (err) { return send(res, 404, "Not found", "text/plain"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log("Test-Homey läuft auf http://localhost:" + PORT + "/");
  console.log("Im Dashboard eintragen: Adresse http://localhost:" + PORT + "  –  API-Schlüssel: test");
});
