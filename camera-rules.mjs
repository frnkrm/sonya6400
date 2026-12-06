// Die klassischen Skripte und CommonJS liefern dieselben Regelobjekte.
// Im Browser werden ihre Abhängigkeiten in dieser Reihenfolge initialisiert.
import "./lens-catalog.js";
import "./legacy.js";
import * as camera from "./camera.js";
import "./slot-archive.js";
import * as guide from "./slot-guide.js";
import * as transfer from "./transfer-profile.js";

export const {recommend, profiles, options, creativeTimes, apertureLimits, displayOpenChoices, normalize} =
  camera.default ?? globalThis.CameraGuide;
export const {slots, plan, archiveSlots, archivePlan} = guide.default ?? globalThis.SlotGuide;
export const {validate: validateTransferProfile} = transfer.default ?? globalThis.TransferProfile;
