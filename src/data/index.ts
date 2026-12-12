// All camera records shipped with the app. Each state's file is produced by an import
// script in /scripts from official sources; never edit those JSON files by hand.
import type { CameraSite } from "../lib/cameras/types";
import nsw from "./cameras-nsw.json";

export const ALL_CAMERAS: CameraSite[] = [...(nsw.cameras as CameraSite[])];

export const DATA_IMPORTED_ON = nsw.importedOn;
