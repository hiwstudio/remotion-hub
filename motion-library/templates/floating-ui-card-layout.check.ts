/**
 * Runner for the floating-ui-card-layout self-check. Kept separate so the library
 * module has no import-time side effects (it gets bundled into browser builds).
 *
 *   node floating-ui-card-layout.check.ts
 */
import { selfCheck } from "./floating-ui-card-layout.ts";

selfCheck();
