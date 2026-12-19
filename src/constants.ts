import type {
  ConductorMaterial,
  InstallationMethodId,
  InsulationType,
  ProtectionCharacteristic,
} from './types';

export const STANDARD_SECTIONS_CU = [
  1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300,
];

export const STANDARD_SECTIONS_AL = [
  16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300,
];

export type RefMethodKey = 'A1' | 'A2' | 'B1' | 'B2' | 'C' | 'D1' | 'D2' | 'E';

export type CapacityRow = Record<RefMethodKey, number>;

// NEN 1010:2020 / IEC 60364-5-52 — Bijlage 52.B
// Tabel 52.B.2: Koper, PVC (70 °C), 2 belaste aders (ref. 30 °C lucht / 20 °C grond)
// Kolom E uit Tabel 52.B.10 (2 belaste aders)
export const CAPACITY_CU_PVC_2: Record<number, CapacityRow> = {
  1.5: { A1: 14.5, A2: 14, B1: 17.5, B2: 16.5, C: 19.5, D1: 22, D2: 22, E: 22 },
  2.5: { A1: 19.5, A2: 18.5, B1: 24, B2: 23, C: 27, D1: 29, D2: 28, E: 30 },
  4: { A1: 26, A2: 25, B1: 32, B2: 30, C: 36, D1: 37, D2: 38, E: 40 },
  6: { A1: 34, A2: 32, B1: 41, B2: 38, C: 46, D1: 46, D2: 48, E: 51 },
  10: { A1: 46, A2: 43, B1: 57, B2: 52, C: 63, D1: 60, D2: 64, E: 70 },
  16: { A1: 61, A2: 57, B1: 76, B2: 69, C: 85, D1: 78, D2: 83, E: 94 },
  25: { A1: 80, A2: 75, B1: 101, B2: 90, C: 112, D1: 99, D2: 110, E: 119 },
  35: { A1: 99, A2: 92, B1: 125, B2: 111, C: 138, D1: 119, D2: 132, E: 148 },
  50: { A1: 119, A2: 110, B1: 151, B2: 133, C: 168, D1: 140, D2: 156, E: 180 },
  70: { A1: 151, A2: 139, B1: 192, B2: 168, C: 213, D1: 173, D2: 192, E: 232 },
  95: { A1: 182, A2: 167, B1: 232, B2: 201, C: 258, D1: 204, D2: 230, E: 282 },
  120: { A1: 210, A2: 192, B1: 269, B2: 232, C: 299, D1: 231, D2: 261, E: 328 },
  150: { A1: 240, A2: 219, B1: 300, B2: 258, C: 344, D1: 261, D2: 293, E: 379 },
  185: { A1: 273, A2: 248, B1: 341, B2: 294, C: 392, D1: 292, D2: 331, E: 434 },
  240: { A1: 321, A2: 291, B1: 400, B2: 344, C: 461, D1: 336, D2: 382, E: 514 },
  300: { A1: 367, A2: 334, B1: 458, B2: 394, C: 530, D1: 379, D2: 427, E: 593 },
};

// Tabel 52.B.4: Koper, PVC (70 °C), 3 belaste aders (ref. 30 °C lucht / 20 °C grond)
// Kolom E uit Tabel 52.B.10 (3 belaste aders)
export const CAPACITY_CU_PVC_3: Record<number, CapacityRow> = {
  1.5: { A1: 13.5, A2: 13, B1: 15.5, B2: 15, C: 17.5, D1: 18, D2: 19, E: 18.5 },
  2.5: { A1: 18, A2: 17.5, B1: 21, B2: 20, C: 24, D1: 24, D2: 24, E: 25 },
  4: { A1: 24, A2: 23, B1: 28, B2: 27, C: 32, D1: 30, D2: 33, E: 34 },
  6: { A1: 31, A2: 29, B1: 36, B2: 34, C: 41, D1: 38, D2: 41, E: 43 },
  10: { A1: 42, A2: 39, B1: 50, B2: 46, C: 57, D1: 50, D2: 54, E: 60 },
  16: { A1: 56, A2: 52, B1: 68, B2: 62, C: 76, D1: 64, D2: 70, E: 80 },
  25: { A1: 73, A2: 68, B1: 89, B2: 80, C: 96, D1: 82, D2: 92, E: 101 },
  35: { A1: 89, A2: 83, B1: 110, B2: 99, C: 119, D1: 98, D2: 110, E: 126 },
  50: { A1: 108, A2: 99, B1: 134, B2: 118, C: 144, D1: 116, D2: 130, E: 153 },
  70: { A1: 136, A2: 125, B1: 171, B2: 149, C: 184, D1: 143, D2: 162, E: 198 },
  95: { A1: 164, A2: 150, B1: 207, B2: 179, C: 223, D1: 169, D2: 193, E: 238 },
  120: { A1: 188, A2: 172, B1: 239, B2: 206, C: 259, D1: 192, D2: 220, E: 278 },
  150: { A1: 216, A2: 196, B1: 262, B2: 225, C: 299, D1: 217, D2: 246, E: 319 },
  185: { A1: 245, A2: 223, B1: 296, B2: 255, C: 341, D1: 243, D2: 278, E: 364 },
  240: { A1: 286, A2: 261, B1: 346, B2: 297, C: 403, D1: 280, D2: 320, E: 430 },
  300: { A1: 328, A2: 298, B1: 394, B2: 339, C: 464, D1: 316, D2: 359, E: 497 },
};

// Tabel 52.B.3: Koper, XLPE/EPR (90 °C), 2 belaste aders
// Kolom E uit Tabel 52.B.12 (2 belaste aders)
export const CAPACITY_CU_XLPE_2: Record<number, CapacityRow> = {
  1.5: { A1: 19, A2: 18.5, B1: 23, B2: 22, C: 24, D1: 25, D2: 27, E: 26 },
  2.5: { A1: 26, A2: 25, B1: 31, B2: 30, C: 33, D1: 33, D2: 35, E: 36 },
  4: { A1: 35, A2: 33, B1: 42, B2: 40, C: 45, D1: 43, D2: 46, E: 49 },
  6: { A1: 45, A2: 42, B1: 54, B2: 51, C: 58, D1: 53, D2: 58, E: 63 },
  10: { A1: 61, A2: 57, B1: 75, B2: 69, C: 80, D1: 71, D2: 77, E: 86 },
  16: { A1: 81, A2: 76, B1: 100, B2: 91, C: 107, D1: 91, D2: 100, E: 115 },
  25: { A1: 106, A2: 99, B1: 133, B2: 119, C: 138, D1: 116, D2: 129, E: 149 },
  35: { A1: 131, A2: 121, B1: 164, B2: 146, C: 171, D1: 139, D2: 155, E: 185 },
  50: { A1: 158, A2: 145, B1: 198, B2: 175, C: 209, D1: 164, D2: 183, E: 225 },
  70: { A1: 200, A2: 183, B1: 253, B2: 221, C: 269, D1: 203, D2: 225, E: 289 },
  95: { A1: 241, A2: 220, B1: 306, B2: 265, C: 328, D1: 239, D2: 270, E: 352 },
  120: { A1: 278, A2: 253, B1: 354, B2: 305, C: 382, D1: 271, D2: 306, E: 410 },
  150: { A1: 318, A2: 290, B1: 393, B2: 334, C: 441, D1: 306, D2: 343, E: 473 },
  185: { A1: 362, A2: 329, B1: 449, B2: 384, C: 506, D1: 343, D2: 387, E: 542 },
  240: { A1: 424, A2: 386, B1: 528, B2: 459, C: 599, D1: 395, D2: 448, E: 641 },
  300: { A1: 486, A2: 442, B1: 603, B2: 532, C: 693, D1: 446, D2: 502, E: 741 },
};

// Tabel 52.B.5: Koper, XLPE/EPR (90 °C), 3 belaste aders
// Kolom E uit Tabel 52.B.12 (3 belaste aders)
export const CAPACITY_CU_XLPE_3: Record<number, CapacityRow> = {
  1.5: { A1: 17, A2: 16.5, B1: 20, B2: 19.5, C: 22, D1: 21, D2: 23, E: 23 },
  2.5: { A1: 23, A2: 22, B1: 28, B2: 26, C: 30, D1: 28, D2: 30, E: 32 },
  4: { A1: 31, A2: 30, B1: 37, B2: 35, C: 40, D1: 36, D2: 39, E: 42 },
  6: { A1: 40, A2: 38, B1: 48, B2: 44, C: 52, D1: 44, D2: 49, E: 54 },
  10: { A1: 54, A2: 51, B1: 66, B2: 60, C: 71, D1: 58, D2: 65, E: 75 },
  16: { A1: 73, A2: 68, B1: 88, B2: 80, C: 96, D1: 75, D2: 84, E: 100 },
  25: { A1: 95, A2: 89, B1: 117, B2: 105, C: 119, D1: 96, D2: 107, E: 127 },
  35: { A1: 117, A2: 109, B1: 144, B2: 128, C: 147, D1: 115, D2: 129, E: 158 },
  50: { A1: 141, A2: 130, B1: 175, B2: 154, C: 179, D1: 135, D2: 153, E: 192 },
  70: { A1: 179, A2: 164, B1: 222, B2: 194, C: 229, D1: 167, D2: 188, E: 246 },
  95: { A1: 216, A2: 197, B1: 269, B2: 233, C: 278, D1: 197, D2: 226, E: 298 },
  120: { A1: 249, A2: 227, B1: 312, B2: 268, C: 322, D1: 223, D2: 257, E: 346 },
  150: { A1: 285, A2: 259, B1: 342, B2: 300, C: 371, D1: 251, D2: 287, E: 399 },
  185: { A1: 324, A2: 295, B1: 384, B2: 340, C: 424, D1: 281, D2: 324, E: 456 },
  240: { A1: 380, A2: 346, B1: 450, B2: 398, C: 500, D1: 324, D2: 375, E: 538 },
  300: { A1: 435, A2: 396, B1: 514, B2: 455, C: 576, D1: 365, D2: 419, E: 621 },
};

// Tabel 52.B.4: Aluminium, PVC (70 °C), 3 belaste aders (vanaf 16 mm²)
// Kolom E indicatief op basis van IEC 60364-5-52 verhouding Al/Cu (~0,775)
export const CAPACITY_AL_PVC_3: Record<number, CapacityRow> = {
  16: { A1: 43, A2: 41, B1: 53, B2: 48, C: 59, D1: 50, D2: 53, E: 62 },
  25: { A1: 57, A2: 53, B1: 70, B2: 62, C: 73, D1: 64, D2: 69, E: 78 },
  35: { A1: 70, A2: 65, B1: 86, B2: 77, C: 90, D1: 77, D2: 83, E: 97 },
  50: { A1: 84, A2: 78, B1: 104, B2: 92, C: 110, D1: 91, D2: 99, E: 118 },
  70: { A1: 107, A2: 98, B1: 133, B2: 116, C: 140, D1: 112, D2: 122, E: 153 },
  95: { A1: 129, A2: 118, B1: 161, B2: 139, C: 170, D1: 132, D2: 148, E: 185 },
  120: { A1: 149, A2: 135, B1: 186, B2: 160, C: 197, D1: 150, D2: 169, E: 215 },
  150: { A1: 170, A2: 155, B1: 204, B2: 176, C: 227, D1: 169, D2: 189, E: 247 },
  185: { A1: 194, A2: 176, B1: 230, B2: 199, C: 259, D1: 190, D2: 214, E: 282 },
  240: { A1: 227, A2: 207, B1: 269, B2: 232, C: 305, D1: 218, D2: 250, E: 334 },
  300: { A1: 261, A2: 237, B1: 306, B2: 265, C: 351, D1: 247, D2: 282, E: 386 },
};

// Tabel 52.B.5: Aluminium, XLPE/EPR (90 °C), 3 belaste aders (vanaf 16 mm²)
export const CAPACITY_AL_XLPE_3: Record<number, CapacityRow> = {
  16: { A1: 58, A2: 55, B1: 71, B2: 64, C: 76, D1: 59, D2: 64, E: 77 },
  25: { A1: 76, A2: 71, B1: 93, B2: 84, C: 90, D1: 75, D2: 82, E: 98 },
  35: { A1: 94, A2: 87, B1: 116, B2: 103, C: 112, D1: 90, D2: 98, E: 122 },
  50: { A1: 113, A2: 104, B1: 140, B2: 124, C: 136, D1: 106, D2: 117, E: 149 },
  70: { A1: 142, A2: 131, B1: 179, B2: 156, C: 174, D1: 130, D2: 144, E: 190 },
  95: { A1: 171, A2: 157, B1: 217, B2: 188, C: 211, D1: 154, D2: 172, E: 231 },
  120: { A1: 197, A2: 180, B1: 251, B2: 216, C: 246, D1: 174, D2: 197, E: 268 },
  150: { A1: 226, A2: 206, B1: 267, B2: 240, C: 283, D1: 197, D2: 220, E: 309 },
  185: { A1: 256, A2: 233, B1: 300, B2: 272, C: 323, D1: 220, D2: 250, E: 353 },
  240: { A1: 300, A2: 273, B1: 351, B2: 318, C: 382, D1: 253, D2: 290, E: 417 },
  300: { A1: 344, A2: 313, B1: 402, B2: 364, C: 440, D1: 286, D2: 326, E: 481 },
};

// Tabel 52.B.14: Correctiefactoren voor omgevingstemperatuur in de LUCHT (ref. 30 °C)
export const TEMP_CORRECTION_AIR: Record<InsulationType, Record<number, number>> = {
  PVC: {
    10: 1.22,
    15: 1.17,
    20: 1.12,
    25: 1.06,
    30: 1.0,
    35: 0.94,
    40: 0.87,
    45: 0.79,
    50: 0.71,
    55: 0.61,
    60: 0.5,
  },
  XLPE: {
    10: 1.15,
    15: 1.12,
    20: 1.08,
    25: 1.04,
    30: 1.0,
    35: 0.96,
    40: 0.91,
    45: 0.87,
    50: 0.82,
    55: 0.76,
    60: 0.71,
  },
};

// Tabel 52.B.15: Correctiefactoren voor grondtemperatuur in de GROND (ref. 20 °C)
export const TEMP_CORRECTION_GROUND: Record<InsulationType, Record<number, number>> = {
  PVC: {
    10: 1.1,
    15: 1.05,
    20: 1.0,
    25: 0.95,
    30: 0.89,
    35: 0.84,
    40: 0.77,
    45: 0.71,
    50: 0.63,
  },
  XLPE: {
    10: 1.07,
    15: 1.04,
    20: 1.0,
    25: 0.96,
    30: 0.93,
    35: 0.89,
    40: 0.85,
    45: 0.8,
    50: 0.76,
  },
};

// Tabel 52.B.16: Correctiefactoren voor bodemwarmteweerstand (ref. 2,5 K·m/W)
export const SOIL_RESISTIVITY_CORRECTION: Record<number, number> = {
  0.5: 1.28,
  0.7: 1.2,
  1.0: 1.18,
  1.5: 1.1,
  2.0: 1.05,
  2.5: 1.0,
  3.0: 0.96,
};

export const SOIL_RESISTIVITY_OPTIONS = [
  { value: 0.5, label: '0,5 K·m/W — Zeer nat / verzadigd' },
  { value: 0.7, label: '0,7 K·m/W — Natte klei' },
  { value: 1.0, label: '1,0 K·m/W — Vochtig zand / klei' },
  { value: 1.5, label: '1,5 K·m/W — Licht vochtig zand' },
  { value: 2.0, label: '2,0 K·m/W — Normale grond' },
  { value: 2.5, label: '2,5 K·m/W — Droog zand (NEN-ref.)' },
  { value: 3.0, label: '3,0 K·m/W — Zeer droge grond' },
];

// Tabel 52.B.17: Groepering — gebundeld, in buis, op wand/plafond (lucht)
export const GROUPING_STANDARD: Record<number, number> = {
  1: 1.0,
  2: 0.8,
  3: 0.7,
  4: 0.65,
  5: 0.6,
  6: 0.57,
  7: 0.54,
  8: 0.52,
  9: 0.5,
  12: 0.45,
  16: 0.41,
  20: 0.38,
};

// Tabel 52.B.18: Groepering — kabels direct in de grond (D2, rakend)
export const GROUPING_GROUND_DIRECT: Record<number, number> = {
  1: 1.0,
  2: 0.75,
  3: 0.65,
  4: 0.6,
  5: 0.55,
  6: 0.5,
  7: 0.45,
  8: 0.43,
  9: 0.41,
  12: 0.36,
};

// Tabel 52.B.19: Groepering — kabels in buizen in de grond (D1, rakend)
export const GROUPING_GROUND_DUCT: Record<number, number> = {
  1: 1.0,
  2: 0.85,
  3: 0.75,
  4: 0.7,
  5: 0.65,
  6: 0.6,
  7: 0.57,
  8: 0.54,
  9: 0.52,
};

// Tabel 52.B.20: Groepering — enkele laag op geperforeerde horizontale kabelgoot
export const GROUPING_TRAY_PERF: Record<number, number> = {
  1: 1.0,
  2: 0.88,
  3: 0.82,
  4: 0.77,
  5: 0.75,
  6: 0.73,
  7: 0.73,
  8: 0.72,
  9: 0.72,
};

// Tabel 52.B.21: Groepering — enkele laag op kabelladders, beugels of klemmen
export const GROUPING_LADDER: Record<number, number> = {
  1: 1.0,
  2: 0.87,
  3: 0.82,
  4: 0.8,
  5: 0.8,
  6: 0.79,
  7: 0.79,
  8: 0.78,
  9: 0.78,
};

export interface InstallationMethodDef {
  id: InstallationMethodId;
  code: string;
  label: string;
  shortLabel: string;
  refMethod: RefMethodKey;
  environment: 'air' | 'ground';
  groupingTable: 'standard' | 'tray_perf' | 'ladder' | 'ground_direct' | 'ground_duct';
  groupingTableName: string;
}

export const INSTALLATION_METHODS: InstallationMethodDef[] = [
  {
    id: 'A1',
    code: 'A1',
    label: 'A1 — Installatiedraad in buis in thermisch isolerende wand',
    shortLabel: 'A1 (buis in isolatie)',
    refMethod: 'A1',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'A2',
    code: 'A2',
    label: 'A2 — Meeraderige kabel in buis in thermisch isolerende wand',
    shortLabel: 'A2 (kabel in isolatie)',
    refMethod: 'A2',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'B1',
    code: 'B1',
    label: 'B1 — Installatiedraad in buis op houten/steenachtige wand',
    shortLabel: 'B1 (buis op wand)',
    refMethod: 'B1',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'B2',
    code: 'B2',
    label: 'B2 — Meeraderige kabel in buis op houten/steenachtige wand',
    shortLabel: 'B2 (kabel in buis op wand)',
    refMethod: 'B2',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'C',
    code: 'C',
    label: 'C — Meeraderige kabel direct op wand of plafond',
    shortLabel: 'C (op wand)',
    refMethod: 'C',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'C_Tray_Unperf',
    code: 'C',
    label: 'C — Meeraderige kabel in ongeperforeerde/gesloten kabelgoot',
    shortLabel: 'C (gesloten goot)',
    refMethod: 'C',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'D1',
    code: 'D1',
    label: 'D1 — Kabel in beschermbuis/mantelbuis in de grond',
    shortLabel: 'D1 (buis in grond)',
    refMethod: 'D1',
    environment: 'ground',
    groupingTable: 'ground_duct',
    groupingTableName: 'Tabel 52.B.19',
  },
  {
    id: 'D2',
    code: 'D2',
    label: 'D2 — Kabel direct in de grond gelegd (met aardscherm/pantser)',
    shortLabel: 'D2 (direct in grond)',
    refMethod: 'D2',
    environment: 'ground',
    groupingTable: 'ground_direct',
    groupingTableName: 'Tabel 52.B.18',
  },
  {
    id: 'E_Free',
    code: 'E',
    label: 'E — Meeraderige kabel vrij in de lucht (min. 0,3×d van wand)',
    shortLabel: 'E (vrije lucht)',
    refMethod: 'E',
    environment: 'air',
    groupingTable: 'standard',
    groupingTableName: 'Tabel 52.B.17',
  },
  {
    id: 'E_Tray_Perf',
    code: 'E',
    label: 'E — Meeraderige kabel op geperforeerde horizontale kabelgoot',
    shortLabel: 'E (geperf. goot)',
    refMethod: 'E',
    environment: 'air',
    groupingTable: 'tray_perf',
    groupingTableName: 'Tabel 52.B.20',
  },
  {
    id: 'E_Ladder',
    code: 'E',
    label: 'E — Meeraderige kabel op kabelladder of beugels',
    shortLabel: 'E (kabelladder)',
    refMethod: 'E',
    environment: 'air',
    groupingTable: 'ladder',
    groupingTableName: 'Tabel 52.B.21',
  },
];

export const VOLTAGES = [
  { label: '230 V · 1-fase', value: 230, phases: 1 as const, hasNeutral: true },
  { label: '400 V · 3-fase + N', value: 400, phases: 3 as const, hasNeutral: true },
  { label: '400 V · 3-fase', value: 400, phases: 3 as const, hasNeutral: false },
];

export const PROTECTION_RATINGS = [
  6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250,
];

export const MCB_CHARACTERISTICS: ProtectionCharacteristic[] = ['B', 'C', 'D'];
export const FUSE_CHARACTERISTICS: ProtectionCharacteristic[] = ['gG', 'gL'];

export const VOLTAGE_DROP_LIMITS = [
  { value: 3 as const, label: '3%', description: 'Verlichting (openbare voeding, Tabel 52.G.1)' },
  { value: 5 as const, label: '5%', description: 'Overig gebruik (openbare voeding, Rubriek 525)' },
  { value: 6 as const, label: '6%', description: 'Verlichting (eigen transformator, Tabel 52.G.1)' },
  { value: 8 as const, label: '8%', description: 'Overig gebruik (eigen transformator, Tabel 52.G.1)' },
];

// Thermische kortsluitfactor k (NEN 1010:2020 Tabel 43.1, S <= 300 mm²)
export const THERMAL_K_FACTOR: Record<ConductorMaterial, Record<InsulationType, number>> = {
  Cu: {
    PVC: 115,
    XLPE: 143,
  },
  Al: {
    PVC: 76,
    XLPE: 94,
  },
};

// Soortelijke weerstand ρ₂₀ (Ω·mm²/m) & temperatuurcoëfficiënt α₂₀ (1/K)
export const CONDUCTOR_PROPS: Record<
  ConductorMaterial,
  { rho20: number; alpha20: number; name: string }
> = {
  Cu: { rho20: 0.0175, alpha20: 0.00393, name: 'Koper (Cu)' },
  Al: { rho20: 0.0286, alpha20: 0.00403, name: 'Aluminium (Al)' },
};

// Referentiewaarden voor NEN 1010:2020 Tabel 53.F (TN-stelsel, 230 V, PVC, Cu, 0,4 s)
export const SHORT_CIRCUIT_TABLES_53F: Record<
  string,
  Record<number, Record<number, number>>
> = {
  B: {
    6: { 1.5: 198, 2.5: 324, 4: 522, 6: 780 },
    10: { 1.5: 118, 2.5: 194, 4: 312, 6: 468, 10: 780 },
    16: { 1.5: 74, 2.5: 122, 4: 196, 6: 294, 10: 490, 16: 785 },
    20: { 1.5: 59, 2.5: 97, 4: 156, 6: 234, 10: 390, 16: 625 },
    25: { 2.5: 78, 4: 125, 6: 187, 10: 312, 16: 501, 25: 781 },
    32: { 4: 98, 6: 147, 10: 245, 16: 392, 25: 613 },
    40: { 6: 118, 10: 196, 16: 314, 25: 490 },
    50: { 10: 157, 16: 251, 25: 392 },
    63: { 10: 124, 16: 199, 25: 311 },
  },
  C: {
    6: { 1.5: 99, 2.5: 162, 4: 261, 6: 390 },
    10: { 1.5: 59, 2.5: 97, 4: 156, 6: 234, 10: 390 },
    16: { 1.5: 37, 2.5: 61, 4: 98, 6: 146, 10: 245, 16: 392 },
    20: { 1.5: 29, 2.5: 48, 4: 78, 6: 117, 10: 196, 16: 314 },
    25: { 2.5: 39, 4: 62, 6: 94, 10: 156, 16: 250, 25: 391 },
    32: { 4: 49, 6: 73, 10: 122, 16: 196, 25: 306 },
    40: { 6: 59, 10: 98, 16: 157, 25: 245 },
    50: { 10: 78, 16: 125, 25: 196 },
    63: { 10: 62, 16: 100, 25: 155 },
  },
  D: {
    6: { 1.5: 49, 2.5: 81, 4: 130, 6: 195 },
    10: { 1.5: 29, 2.5: 48, 4: 78, 6: 117, 10: 195 },
    16: { 1.5: 18, 2.5: 30, 4: 49, 6: 73, 10: 122, 16: 196 },
    20: { 1.5: 14, 2.5: 24, 4: 39, 6: 58, 10: 98, 16: 157 },
    25: { 2.5: 19, 4: 31, 6: 47, 10: 78, 16: 125, 25: 195 },
    32: { 4: 24, 6: 36, 10: 61, 16: 98, 25: 153 },
    40: { 6: 29, 10: 49, 16: 78, 25: 122 },
    50: { 10: 39, 16: 62, 25: 98 },
    63: { 10: 31, 16: 50, 25: 77 },
  },
  gG: {
    6: { 1.5: 441, 2.5: 735, 4: 1176 },
    10: { 1.5: 209, 2.5: 348, 4: 558, 6: 836 },
    16: { 1.5: 110, 2.5: 183, 4: 294, 6: 441, 10: 735 },
    20: { 1.5: 76, 2.5: 126, 4: 202, 6: 304, 10: 506 },
    25: { 2.5: 95, 4: 152, 6: 228, 10: 380, 16: 608 },
    32: { 4: 106, 6: 159, 10: 265, 16: 424, 25: 663 },
    40: { 6: 113, 10: 188, 16: 301, 25: 471 },
    50: { 10: 136, 16: 218, 25: 341 },
    63: { 16: 160, 25: 250 },
  },
};

export interface CircuitPreset {
  id: string;
  label: string;
  summary: string;
  patch: Partial<import('./types').CalculationState>;
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'wcd',
    label: 'WCD-groep 16 A',
    summary: '230 V · 3680 W · B16',
    patch: {
      circuitName: 'Algemene WCD-groep',
      inputMode: 'power',
      powerInWatts: 3680,
      voltage: 230,
      phases: 1,
      hasNeutral: true,
      cosPhi: 0.95,
      efficiency: 1,
      protectionType: 'automaat',
      protectionCharacteristic: 'B',
      protectionCurrent: 16,
      disconnectionTime: 0.4,
      installationMethod: 'B1',
      insulationType: 'PVC',
      conductorMaterial: 'Cu',
      ambientTemperature: 25,
      numberOfGroupedCables: 1,
      cableLength: 20,
      maxVoltageDropPercent: 5,
      hasRCD: true,
      rcdSensitivityMa: 30,
      numberOfCores: '3G',
    },
  },
  {
    id: 'light',
    label: 'Verlichting 10 A',
    summary: '230 V · 1200 W · 3% limiet',
    patch: {
      circuitName: 'Verlichtingsgroep',
      inputMode: 'power',
      powerInWatts: 1200,
      voltage: 230,
      phases: 1,
      hasNeutral: true,
      cosPhi: 0.95,
      efficiency: 1,
      protectionType: 'automaat',
      protectionCharacteristic: 'B',
      protectionCurrent: 10,
      disconnectionTime: 0.4,
      installationMethod: 'B1',
      insulationType: 'PVC',
      conductorMaterial: 'Cu',
      ambientTemperature: 25,
      numberOfGroupedCables: 2,
      cableLength: 30,
      maxVoltageDropPercent: 3,
      hasRCD: true,
      rcdSensitivityMa: 30,
      numberOfCores: '3G',
    },
  },
  {
    id: 'ev11',
    label: 'Laadpaal 11 kW',
    summary: '400 V · 3-fase · C16 / 25 m',
    patch: {
      circuitName: 'Laadpaal 11 kW',
      inputMode: 'power',
      powerInWatts: 11000,
      voltage: 400,
      phases: 3,
      hasNeutral: true,
      cosPhi: 0.98,
      efficiency: 1,
      protectionType: 'automaat',
      protectionCharacteristic: 'C',
      protectionCurrent: 16,
      disconnectionTime: 0.4,
      installationMethod: 'C',
      insulationType: 'XLPE',
      conductorMaterial: 'Cu',
      ambientTemperature: 25,
      numberOfGroupedCables: 1,
      cableLength: 25,
      maxVoltageDropPercent: 5,
      hasRCD: true,
      rcdSensitivityMa: 30,
      numberOfCores: '5G',
    },
  },
  {
    id: 'hp',
    label: 'Warmtepomp 15 kW',
    summary: '400 V · 3-fase · C25',
    patch: {
      circuitName: 'Warmtepomp',
      inputMode: 'power',
      powerInWatts: 12000,
      voltage: 400,
      phases: 3,
      hasNeutral: true,
      cosPhi: 0.88,
      efficiency: 0.92,
      protectionType: 'automaat',
      protectionCharacteristic: 'C',
      protectionCurrent: 25,
      disconnectionTime: 0.4,
      installationMethod: 'E_Tray_Perf',
      insulationType: 'XLPE',
      conductorMaterial: 'Cu',
      ambientTemperature: 30,
      numberOfGroupedCables: 2,
      cableLength: 35,
      maxVoltageDropPercent: 5,
      hasRCD: true,
      rcdSensitivityMa: 30,
      numberOfCores: '5G',
    },
  },
  {
    id: 'subdb',
    label: 'Onderverdeler 63 A',
    summary: '400 V · gG 63 A · Grond D1',
    patch: {
      circuitName: 'Voedingskabel onderverdeler',
      inputMode: 'current',
      currentInAmps: 55,
      voltage: 400,
      phases: 3,
      hasNeutral: true,
      cosPhi: 0.92,
      efficiency: 1,
      protectionType: 'smeltpatroon',
      protectionCharacteristic: 'gG',
      protectionCurrent: 63,
      disconnectionTime: 5,
      installationMethod: 'D1',
      insulationType: 'XLPE',
      conductorMaterial: 'Cu',
      ambientTemperature: 20,
      soilThermalResistivity: 2.5,
      numberOfGroupedCables: 1,
      cableLength: 45,
      maxVoltageDropPercent: 3,
      hasRCD: false,
      numberOfCores: '4x+as',
    },
  },
];

export const EARTHING_SYSTEMS = [
  { id: 'TN' as const, label: 'TN-stelsel (TN-S / TN-C-S)' },
  { id: 'TT' as const, label: 'TT-stelsel' },
];
