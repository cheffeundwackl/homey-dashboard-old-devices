# Draft: post for community.homey.app

**Title:** [Dashboard] Wall dashboard for old tablets (iPad iOS 12) – one HTML file, local, no app

---

Hi everyone,

I still had an old **iPad Air 1 (iOS 12)** in a drawer and wanted to use it as a wall dashboard for my Homey. However, the Homey app needs a newer iOS, and the Web App (my.homey.app) only shows a white screen on the old Safari.

So I built a **lightweight dashboard as a single HTML file** that also runs in old browsers:

- Devices grouped by room, with the icons from Homey
- Tap to switch, sensors, alarms, battery in %, status values
- Clock and weather from Homey, with hourly forecast
- Adjustable colours, background image, tile width and room order
- Show or hide devices and individual values
- Multiple dashboards (profiles) via `?p=name`
- **Fully local** via the Homey Web API with an API key: no cloud, no subscription

**Requirement:** Homey Pro (2023), Homey Pro mini, Homey Pro (2026) or Self-Hosted Server, i.e. a model with API keys. Unfortunately, the 2016–2019 models and Homey Cloud are not supported.

The file needs to be on any small web server in your home network, e.g. a NAS or Raspberry Pi. The documentation includes a guide, among others for TrueNAS.

The interface is currently in German. Translations are very welcome!

📦 **Download and guide:** [LINK TO GITHUB]

[Insert screenshot dashboard.png]

Feedback and improvements are welcome. I'd especially appreciate feedback on the weather: Homey's data format isn't officially documented. If something is missing for you, the "Wetterdaten prüfen" (check weather data) button in the settings helps.

Cheers
[YOUR NAME]
