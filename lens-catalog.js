/* Daten für die Sony-E-Varianten im Kamera-Bag. Die Modellquelle belegt die
   technischen Daten. daylight, cloudy, dim, groupDistance und framing sind
   fotografische Startwerte für den Kompass. */
(function () {
  "use strict";
  const sony = "https://www.sony.co.uk/electronics/";
  const sigma = "https://www.sigma-global.com/en/lenses/";
  const profiles = {
    tam: {
      brand: "Tamron", model: "17–70 mm F2,8 Di III-A VC RXD (B070)",
      n: "Tamron 17–70 mm f/2,8 VC", s: "Tamron 17–70",
      range: [17, 70], opening: [2.8, 2.8], recommendedClosedLimit: 22,
      filter: 67, near: "0,19 m (weit) / 0,39 m (tele)", stabilizer: "VC",
      source: "https://www.tamron.com/global/consumer/lenses/b070/spec.html",
      daylight: 4, cloudy: 2.8, dim: 3.5, groupDistance: "3–5 m",
      framing: {portrait: "50–70 mm", gruppe: "20–28 mm", street: "24–35 mm", city: "17–24 mm"}
    },
    s50: {
      brand: "Sony", model: "E 50 mm F1,8 OSS (SEL50F18)",
      n: "Sony E 50 mm f/1,8 OSS", s: "Sony 50 f/1,8",
      range: [50, 50], opening: [1.8, 1.8], recommendedClosedLimit: 22,
      filter: 49, near: "0,39 m", stabilizer: "OSS",
      source: sony + "camera-lenses/sel50f18/specifications",
      daylight: 2.2, cloudy: 2, dim: 2.8, groupDistance: "5–8 m",
      framing: "50 mm (fix)"
    },
    t210: {
      brand: "Sony", model: "E 55–210 mm F4,5–6,3 OSS (SEL55210)",
      n: "Sony E 55–210 mm f/4,5–6,3 OSS", s: "Sony 55–210",
      range: [55, 210], opening: [4.5, 6.3], recommendedClosedLimit: 22, closedAtTele: 32,
      filter: 49, near: "1,00 m", stabilizer: "OSS",
      source: "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel55210/specifications",
      daylight: 7.1, cloudy: 6.3, dim: 5.6, groupDistance: "10–15 m",
      framing: {portrait: "100–135 mm", gruppe: "55–70 mm", street: "70–110 mm", city: "55–100 mm"}
    },
    k1650: {
      brand: "Sony", model: "E PZ 16–50 mm OSS (SELP1650, 1. Generation)",
      n: "Sony E PZ 16–50 mm f/3,5–5,6 OSS", s: "Sony 16–50 Kit",
      range: [16, 50], opening: [3.5, 5.6], recommendedClosedLimit: 22, closedAtTele: 36,
      filter: 40.5, near: "0,25–0,30 m", stabilizer: "OSS",
      source: "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1650/specifications",
      daylight: 5.6, cloudy: 5.6, dim: 5.6, groupDistance: "2–4 m",
      framing: {portrait: "35–50 mm", gruppe: "16–24 mm", street: "20–35 mm", city: "16–20 mm"}
    },
    sg1850: {
      brand: "Sigma", model: "18–50 mm F2,8 DC DN Contemporary C021",
      n: "Sigma 18–50 mm f/2,8 DC DN", s: "Sigma 18–50",
      range: [18, 50], opening: [2.8, 2.8], recommendedClosedLimit: 22,
      filter: 55, near: "0,121 m (weit) / 0,30 m (tele)", stabilizer: "ohne",
      source: sigma + "c021_18_50_28/",
      daylight: 4, cloudy: 2.8, dim: 3.5, groupDistance: "3–5 m",
      framing: {portrait: "40–50 mm", gruppe: "18–28 mm", street: "24–35 mm", city: "18–24 mm"}
    },
    sg30: {
      brand: "Sigma", model: "30 mm F1,4 DC DN Contemporary C016",
      n: "Sigma 30 mm f/1,4 DC DN", s: "Sigma 30 f/1,4",
      range: [30, 30], opening: [1.4, 1.4], recommendedClosedLimit: 16,
      filter: 52, near: "0,30 m", stabilizer: "ohne",
      source: sigma + "c016_30_14/",
      daylight: 2, cloudy: 2, dim: 2, groupDistance: "3–5 m",
      framing: "30 mm (fix)"
    },
    sg16: {
      brand: "Sigma", model: "16 mm F1,4 DC DN Contemporary C017",
      n: "Sigma 16 mm f/1,4 DC DN", s: "Sigma 16 f/1,4",
      range: [16, 16], opening: [1.4, 1.4], recommendedClosedLimit: 16,
      filter: 67, near: "0,25 m", stabilizer: "ohne",
      source: sigma + "c017_16_14/",
      daylight: 2, cloudy: 2, dim: 2, groupDistance: "2–3 m",
      framing: "16 mm (fix)"
    },
    sg56: {
      brand: "Sigma", model: "56 mm F1,4 DC DN Contemporary C018",
      n: "Sigma 56 mm f/1,4 DC DN", s: "Sigma 56 f/1,4",
      range: [56, 56], opening: [1.4, 1.4], recommendedClosedLimit: 16,
      filter: 55, near: "0,50 m", stabilizer: "ohne",
      source: sigma + "c018_56_14/",
      daylight: 2, cloudy: 2, dim: 2, groupDistance: "6–9 m",
      framing: "56 mm (fix)"
    },
    s18135: {
      brand: "Sony", model: "E 18–135 mm F3,5–5,6 OSS (SEL18135)",
      n: "Sony E 18–135 mm f/3,5–5,6 OSS", s: "Sony 18–135",
      focusSwitch: true,
      range: [18, 135], opening: [3.5, 5.6], recommendedClosedLimit: 22, closedAtTele: 36,
      filter: 55, near: "0,45 m", stabilizer: "OSS",
      source: sony + "camera-lenses/sel18135/specifications",
      daylight: 5.6, cloudy: 5.6, dim: 5.6, groupDistance: "3–5 m",
      framing: {portrait: "70–100 mm", gruppe: "18–28 mm", street: "24–50 mm", city: "18–24 mm"}
    }
  };

  // Der bestehende Kompass liest die Offenblende am kurzen Ende auch als „open“.
  for (const lens of Object.values(profiles)) lens.open = lens.opening[0];

  if (typeof module === "object" && module.exports) module.exports = profiles;
  else globalThis.LensCatalog = profiles;
})();
