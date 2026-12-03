/**
 * Runner for the word-sync-markup self-check. Kept separate so the library
 * module itself has no import-time side effects (it gets bundled into browsers).
 *
 *   node word-sync-markup.check.ts
 */
import { selfCheck } from "./word-sync-markup.ts";

selfCheck();
