import {
  CAPACITY_AL_PVC_3,
  CAPACITY_AL_XLPE_3,
  CAPACITY_CU_PVC_2,
  CAPACITY_CU_PVC_3,
  CAPACITY_CU_XLPE_2,
  CAPACITY_CU_XLPE_3,
  CONDUCTOR_PROPS,
  GROUPING_GROUND_DIRECT,
  GROUPING_GROUND_DUCT,
  GROUPING_LADDER,
  GROUPING_STANDARD,
  GROUPING_TRAY_PERF,
  INSTALLATION_METHODS,
  SHORT_CIRCUIT_TABLES_53F,
  SOIL_RESISTIVITY_CORRECTION,
  STANDARD_SECTIONS_AL,
  STANDARD_SECTIONS_CU,
  TEMP_CORRECTION_AIR,
  TEMP_CORRECTION_GROUND,
  THERMAL_K_FACTOR,
  type CapacityRow,
  type InstallationMethodDef,
} from './constants';
import type {
  CalculationState,
  CrossSectionOption,
  Result,
  ValidationItem,
} from './types';

export const DEFAULT_CALCULATION_STATE: CalculationState = {
  circuitName: 'Groep 1 — Algemene voeding',
  existingSection: '',
  numberOfCores: '3G',
  sizingMode: 'auto',

  inputMode: 'power',
  powerInWatts: 3680,
  currentInAmps: 16,
  voltage: 230,
  phases: 1,
  hasNeutral: true,
  cosPhi: 0.95,
  efficiency: 1.0,
  simultaneityFactor: 1.0,

  protectionCurrent: 16,
  protectionType: 'automaat',
  protectionCharacteristic: 'B',
  disconnectionTime: 0.4,
  earthingSystem: 'TN',
  hasRCD: true,
  rcdSensitivityMa: 30,
  earthResistance: 1.5,
  sourceImpedance: 0,
  maxShortCircuitCurrentKa: 0,

  conductorMaterial: 'Cu',
  insulationType: 'XLPE',
  installationMethod: 'C',
  ambientTemperature: 25,
  soilThermalResistivity: 2.5,
  numberOfGroupedCables: 1,
  cableLength: 20,
  peSectionMode: 'equal',
  peCustomSection: 2.5,

  maxVoltageDropPercent: 5,
  upstreamVoltageDropPercent: 0,
};

export function getInstallationMethod(id: string): InstallationMethodDef {
  return (
    INSTALLATION_METHODS.find((m) => m.id === id) || INSTALLATION_METHODS[4] // C default
  );
}

/**
 * Returns the exact NEN 1010:2020 Bijlage 52.B capacity table + its reference name.
 */
export function getCapacityTable(state: CalculationState): {
  table: Record<number, CapacityRow>;
  tableName: string;
  sections: number[];
} {
  const isTwoLoaded = state.phases === 1;
  const method = getInstallationMethod(state.installationMethod);

  if (state.conductorMaterial === 'Al') {
    if (state.insulationType === 'PVC') {
      return {
        table: CAPACITY_AL_PVC_3,
        tableName: method.refMethod === 'E' ? 'Tabel 52.B.11 (Al, indicatief)' : 'Tabel 52.B.4 (Al)',
        sections: STANDARD_SECTIONS_AL,
      };
    }
    return {
      table: CAPACITY_AL_XLPE_3,
      tableName: method.refMethod === 'E' ? 'Tabel 52.B.13 (Al, indicatief)' : 'Tabel 52.B.5 (Al)',
      sections: STANDARD_SECTIONS_AL,
    };
  }

  // Copper
  if (state.insulationType === 'PVC') {
    if (isTwoLoaded) {
      return {
        table: CAPACITY_CU_PVC_2,
        tableName: method.refMethod === 'E' ? 'Tabel 52.B.10 (Cu)' : 'Tabel 52.B.2 (Cu)',
        sections: STANDARD_SECTIONS_CU,
      };
    }
    return {
      table: CAPACITY_CU_PVC_3,
      tableName: method.refMethod === 'E' ? 'Tabel 52.B.10 (Cu)' : 'Tabel 52.B.4 (Cu)',
      sections: STANDARD_SECTIONS_CU,
    };
  }

  // Copper + XLPE
  if (isTwoLoaded) {
    return {
      table: CAPACITY_CU_XLPE_2,
      tableName: method.refMethod === 'E' ? 'Tabel 52.B.12 (Cu)' : 'Tabel 52.B.3 (Cu)',
      sections: STANDARD_SECTIONS_CU,
    };
  }
  return {
    table: CAPACITY_CU_XLPE_3,
    tableName: method.refMethod === 'E' ? 'Tabel 52.B.12 (Cu)' : 'Tabel 52.B.5 (Cu)',
    sections: STANDARD_SECTIONS_CU,
  };
}

/**
 * Closest lower or exact lookup for step-indexed NEN 1010 tables (grouping).
 */
export function lookupGroupingFactor(
  table: Record<number, number>,
  count: number
): number {
  if (table[count] !== undefined) return table[count];
  const keys = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  // Conservative: take next higher key (lower factor) if between entries
  const higher = keys.find((k) => k >= count);
  if (higher !== undefined) return table[higher];
  return table[keys[keys.length - 1]] ?? 1.0;
}

/**
 * Linear interpolation for temperature / soil resistivity when between steps.
 */
function lookupInterpolated(table: Record<number, number>, value: number): number {
  if (table[value] !== undefined) return table[value];
  const keys = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  if (value <= keys[0]) return table[keys[0]];
  if (value >= keys[keys.length - 1]) return table[keys[keys.length - 1]];
  for (let i = 0; i < keys.length - 1; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (value >= k0 && value <= k1) {
      const ratio = (value - k0) / (k1 - k0);
      return Number((table[k0] + ratio * (table[k1] - table[k0])).toFixed(3));
    }
  }
  return 1.0;
}

export function getGroupingTable(method: InstallationMethodDef): Record<number, number> {
  switch (method.groupingTable) {
    case 'tray_perf':
      return GROUPING_TRAY_PERF;
    case 'ladder':
      return GROUPING_LADDER;
    case 'ground_direct':
      return GROUPING_GROUND_DIRECT;
    case 'ground_duct':
      return GROUPING_GROUND_DUCT;
    default:
      return GROUPING_STANDARD;
  }
}

/**
 * Conventional tripping factor I2 / In (NEN 1010:2020 Rubriek 433.1 / EN 60269-1)
 */
export function getI2Factor(state: CalculationState): number {
  if (state.protectionType === 'automaat') return 1.45;
  // gG / gL smeltpatronen: I2 = 1,9 * In (<=10A), 1,75 (12A), 1,6 (>=16A)
  if (state.protectionCurrent <= 10) return 1.9;
  return 1.6;
}

/**
 * Magnetic / instantaneous tripping current Ia for TN/TT automatic disconnection.
 */
export function getTrippingCurrentIa(state: CalculationState): number {
  const In = state.protectionCurrent;
  if (state.protectionType === 'automaat') {
    if (state.protectionCharacteristic === 'B') return In * 5;
    if (state.protectionCharacteristic === 'C') return In * 10;
    return In * 20; // D
  }
  // gG / gL fuses: approx. Ia for 0,4s (~8x In for small, ~6.5-7.5x In for larger) & 5s (~4.5x In)
  if (state.earthingSystem === 'TT' && !state.hasRCD) {
    // 0,2 s requirement (Tabel 41.1 TT)
    return In * 11;
  }
  if (state.disconnectionTime === 5) {
    return In * 4.5;
  }
  if (In <= 16) return In * 6.5;
  if (In <= 63) return In * 7.5;
  return In * 8.0;
}

/**
 * NEN 1010:2020 Tabel 54.2 — Minimale doorsnede PE-geleider
 */
export function getPeCrossSection(state: CalculationState, phaseSection: number): number {
  if (state.peSectionMode === 'custom' && state.peCustomSection > 0) {
    return state.peCustomSection;
  }
  if (state.peSectionMode === 'half') {
    if (phaseSection <= 16) return phaseSection;
    if (phaseSection <= 35) return 16;
    return Number((phaseSection / 2).toFixed(1));
  }
  return phaseSection;
}

/**
 * Typical Dutch cable designation helper based on user configuration.
 */
export function getRecommendedCableType(
  state: CalculationState,
  section: number
): string {
  const method = getInstallationMethod(state.installationMethod);
  const coreLabel =
    state.numberOfCores.trim() ||
    (state.phases === 1 ? '3G' : state.hasNeutral ? '5G' : '4G');
  const secStr = String(section).replace('.', ',');

  if (state.conductorMaterial === 'Al') {
    return method.environment === 'ground'
      ? `Al-YMvK-as ${coreLabel}${secStr}`
      : `Al-YMvK ${coreLabel}${secStr}`;
  }
  if (method.environment === 'ground') {
    return `YMvK-as ${coreLabel}${secStr}`;
  }
  if (method.id === 'A1' || method.id === 'B1') {
    return `VD ${coreLabel}${secStr}`;
  }
  if (state.insulationType === 'XLPE') {
    return `YMvK ${coreLabel}${secStr}`;
  }
  return `VMvK / VMVB ${coreLabel}${secStr}`;
}

/**
 * Computes maximum loop-impedance cable length (m) for automatic disconnection.
 */
function calcMaxLengthForSection(
  state: CalculationState,
  section: number,
  peSection: number,
  Ia: number,
  rhoFault: number
): number | null {
  const Uo = 230;
  if (state.earthingSystem === 'TT') {
    if (state.hasRCD) return null;
    const maxZs = Uo / Ia;
    const availableR = maxZs - (state.earthResistance || 0);
    if (availableR <= 0) return 0;
    const loopRPerMeter = rhoFault * (1 / section + 1 / peSection);
    return Math.max(0, Math.floor(availableR / loopRPerMeter));
  }

  // TN system
  // Use exact Tabel 53.F reference if conditions match (Cu, PVC, 0.4s, Zs_bron=0, equal PE)
  const useTable53F =
    state.conductorMaterial === 'Cu' &&
    state.insulationType === 'PVC' &&
    state.disconnectionTime === 0.4 &&
    (state.sourceImpedance || 0) === 0 &&
    peSection === section;

  if (useTable53F) {
    const charKey = state.protectionCharacteristic === 'gL' ? 'gG' : state.protectionCharacteristic;
    const charTable = SHORT_CIRCUIT_TABLES_53F[charKey];
    const row = charTable?.[state.protectionCurrent];
    if (row && row[section] !== undefined) {
      return row[section];
    }
  }

  // Analytic loop impedance method (CENELEC TR 50480 / NEN 1010 Bijlage 53.F)
  // c = 0,80 voltage factor at fault condition
  const maxZs = (0.8 * Uo) / Ia;
  const availableR = maxZs - (state.sourceImpedance || 0);
  if (availableR <= 0) return 0;
  const loopRPerMeter = rhoFault * (1 / section + 1 / peSection);
  return Math.max(0, Math.floor(availableR / loopRPerMeter));
}

export function formatNl(num: number, decimals = 2): string {
  return num.toLocaleString('nl-NL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function calculateCable(state: CalculationState): Result {
  const method = getInstallationMethod(state.installationMethod);
  const { table, tableName, sections } = getCapacityTable(state);
  const groupingTable = getGroupingTable(method);
  const props = CONDUCTOR_PROPS[state.conductorMaterial];

  // Phase & Load current (NEN 1010:2020 311)
  const phaseFactor = state.phases === 1 ? 1 : Math.sqrt(3);
  const cosPhi = Math.min(1, Math.max(0.5, state.cosPhi || 1));
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
  const eta = Math.min(1, Math.max(0.5, state.efficiency || 1));
  const simultaneity = Math.min(1, Math.max(0.1, state.simultaneityFactor || 1));

  const baseCurrent =
    state.inputMode === 'current'
      ? Math.max(0, state.currentInAmps)
      : Math.max(0, state.powerInWatts) / (state.voltage * phaseFactor * cosPhi * eta);

  const IB = baseCurrent * simultaneity;
  const In = state.protectionCurrent;

  // Overload protection condition (433.1): I2 <= 1.45 * IZ
  const i2Factor = getI2Factor(state);
  const i2Current = i2Factor * In;
  const minRequiredCapacity = i2Current / 1.45; // IZ,min

  // Correction factors (Bijlage 52.B)
  const tempTable =
    method.environment === 'ground'
      ? TEMP_CORRECTION_GROUND[state.insulationType]
      : TEMP_CORRECTION_AIR[state.insulationType];
  const kTemp = lookupInterpolated(tempTable, state.ambientTemperature);
  const kGroup = lookupGroupingFactor(groupingTable, state.numberOfGroupedCables);
  const kSoil =
    method.environment === 'ground'
      ? lookupInterpolated(SOIL_RESISTIVITY_CORRECTION, state.soilThermalResistivity)
      : 1.0;

  const totalCorrection = kTemp * kGroup * kSoil;
  const requiredTableCurrent = totalCorrection > 0 ? minRequiredCapacity / totalCorrection : Infinity;

  // Operating temperature resistivity (70 °C for PVC, 90 °C for XLPE) — conservative industry standard
  const maxTemp = state.insulationType === 'PVC' ? 70 : 90;
  const rhoOp = props.rho20 * (1 + props.alpha20 * (maxTemp - 20));
  // Fault loop resistivity (warm conductor + fault temp rise ~1.33× ρ20 matches Tabel 53.F closely)
  const rhoFault = state.conductorMaterial === 'Cu'
    ? (state.insulationType === 'PVC' ? 0.0233 : 0.0258)
    : (state.insulationType === 'PVC' ? 0.038 : 0.042);

  // Typical reactance x for multicore LV cable ≈ 0.08 mΩ/m = 0.00008 Ω/m
  const reactance = 0.00008;
  const dropFactor = state.phases === 1 ? 2 : Math.sqrt(3);

  const Ia = getTrippingCurrentIa(state);
  const maxPermissibleZs =
    state.earthingSystem === 'TT' && !state.hasRCD
      ? 230 / Ia
      : (0.8 * 230) / Ia;

  // Evaluate all standard sections
  const computeDropV = (section: number) => {
    const rPerM = rhoOp / section;
    return dropFactor * IB * state.cableLength * (rPerM * cosPhi + reactance * sinPhi);
  };

  let currentOnlySection = sections[sections.length - 1];
  let foundCurrentOnly = false;
  let calculatedSection = sections[sections.length - 1];
  let foundAll = false;

  const comparison: CrossSectionOption[] = sections.map((section) => {
    const izBase = table[section]?.[method.refMethod] ?? 0;
    const izCorrected = izBase * totalCorrection;
    const vDrop = computeDropV(section);
    const vDropPerc = state.voltage > 0 ? (vDrop / state.voltage) * 100 : 0;
    const totalVDropPerc = vDropPerc + (state.upstreamVoltageDropPercent || 0);
    const peSec = getPeCrossSection(state, section);
    const maxL = calcMaxLengthForSection(state, section, peSec, Ia, rhoFault);

    const meetsCapacity = izCorrected >= minRequiredCapacity;
    const meetsVoltageDrop = totalVDropPerc <= state.maxVoltageDropPercent;
    const meetsShortCircuit = maxL === null || state.cableLength <= maxL;
    const meetsAll = meetsCapacity && meetsVoltageDrop && meetsShortCircuit;

    if (!foundCurrentOnly && meetsCapacity) {
      currentOnlySection = section;
      foundCurrentOnly = true;
    }
    if (!foundAll && meetsAll) {
      calculatedSection = section;
      foundAll = true;
    }

    return {
      section,
      izBase,
      izCorrected,
      voltageDropV: vDrop,
      voltageDropPercent: vDropPerc,
      totalVoltageDropPercent: totalVDropPerc,
      maxShortCircuitLength: maxL,
      meetsCapacity,
      meetsVoltageDrop,
      meetsShortCircuit,
      meetsAll,
    };
  });

  // Check manual override (existing cable)
  const parsedManual = parseFloat((state.existingSection || '').replace(',', '.'));
  const isManualMode =
    state.sizingMode === 'manual' && !isNaN(parsedManual) && parsedManual > 0;
  const selectedSection = isManualMode ? parsedManual : calculatedSection;

  // Compute exact metrics for selectedSection (even if non-standard manual value)
  const getTableCapacityForSection = (s: number): number => {
    if (table[s]?.[method.refMethod] !== undefined) {
      return table[s][method.refMethod];
    }
    const lower = [...sections].reverse().find((sec) => sec <= s);
    return lower ? table[lower][method.refMethod] : 0;
  };

  const tableCapacity = getTableCapacityForSection(selectedSection);
  const correctedCapacity = tableCapacity * totalCorrection;
  const voltageDrop = computeDropV(selectedSection);
  const voltageDropPercent = state.voltage > 0 ? (voltageDrop / state.voltage) * 100 : 0;
  const totalVoltageDropPercent =
    voltageDropPercent + (state.upstreamVoltageDropPercent || 0);
  const peCrossSection = getPeCrossSection(state, selectedSection);
  const maxShortCircuitLength = calcMaxLengthForSection(
    state,
    selectedSection,
    peCrossSection,
    Ia,
    rhoFault
  );

  // Min fault current at end of cable (informative for TN)
  const totalLoopR =
    (state.sourceImpedance || 0) +
    rhoFault * state.cableLength * (1 / selectedSection + 1 / peCrossSection);
  const minShortCircuitCurrentIkMin =
    totalLoopR > 0 ? (0.8 * 230) / totalLoopR : null;

  // Thermal short-circuit check (k²·S² ≥ I²·t) — only if user provides Ik,max
  const kFactor = THERMAL_K_FACTOR[state.conductorMaterial][state.insulationType];
  let minThermalSection: number | null = null;
  let isThermalExceeded = false;
  if (state.maxShortCircuitCurrentKa > 0) {
    const ikA = state.maxShortCircuitCurrentKa * 1000;
    // Assume max clearing time: 0.1 s for MCB magnetic trip, disconnectionTime for fuse/backup
    const tFault = state.protectionType === 'automaat' ? 0.1 : state.disconnectionTime;
    minThermalSection = (ikA * Math.sqrt(tFault)) / kFactor;
    isThermalExceeded = selectedSection < minThermalSection;
  }

  // Validation booleans
  const isOverloaded = IB > In;
  const isInsufficientCapacity = correctedCapacity < minRequiredCapacity;
  const isVoltageDropExceeded = totalVoltageDropPercent > state.maxVoltageDropPercent;
  const isShortCircuitExceeded =
    maxShortCircuitLength !== null && state.cableLength > maxShortCircuitLength;

  const isLimitedByVoltageDrop = !isManualMode && selectedSection > currentOnlySection && !comparison.find(c => c.section === currentOnlySection)?.meetsVoltageDrop;

  let governingFactor: Result['governingFactor'] = 'capacity';
  if (isManualMode) {
    governingFactor = 'manual';
  } else {
    const curOpt = comparison.find((c) => c.section === currentOnlySection);
    if (curOpt && !curOpt.meetsVoltageDrop && calculatedSection > currentOnlySection) {
      governingFactor = 'voltageDrop';
    } else if (curOpt && !curOpt.meetsShortCircuit && calculatedSection > currentOnlySection) {
      governingFactor = 'shortCircuit';
    }
  }

  // Warnings
  const warnings: string[] = [];
  if (state.conductorMaterial === 'Al' && isManualMode && selectedSection < 16) {
    warnings.push('Aluminium geleiders worden onder NEN 1010 normaliter pas vanaf 16 mm² toegepast.');
  }
  if (!foundAll && !isManualMode) {
    warnings.push(
      `Geen enkele standaarddoorsnede tot ${sections[sections.length - 1]} mm² voldoet aan alle eisen. Overweeg parallelle kabels of verlaag de lengte/belasting.`
    );
  }
  if (state.earthingSystem === 'TT' && !state.hasRCD && maxShortCircuitLength === 0) {
    warnings.push(
      `Bij Rₐ = ${formatNl(state.earthResistance, 1)} Ω is de maximale foutlusimpedantie (${formatNl(maxPermissibleZs, 2)} Ω) al overschreden. Plaats een aardlekschakelaar.`
    );
  }
  if (voltageDropPercent > 3 && state.maxVoltageDropPercent === 5) {
    warnings.push(
      'Het spanningsverlies is groter dan 3%. Niet geschikt voor verlichtingskringen volgens Tabel 52.G.1.'
    );
  }
  if (state.numberOfGroupedCables >= 4) {
    warnings.push(
      `Sterke reductie door groepering (${state.numberOfGroupedCables} kabels, factor k₉ = ${formatNl(kGroup, 2)}).`
    );
  }

  // Structured validations
  const references = {
    operatingCurrent: 'NEN 1010:2020 311',
    protection: 'NEN 1010:2020 433.1',
    iz: 'NEN 1010:2020 433.1.1',
    kTemp:
      method.environment === 'ground'
        ? 'Tabel 52.B.15'
        : 'Tabel 52.B.14',
    kGroup: method.groupingTableName,
    kSoil: method.environment === 'ground' ? 'Tabel 52.B.16' : 'N.v.t.',
    capacity: tableName,
    voltageDrop: 'Rubriek 525 / Tabel 52.G.1',
    shortCircuit:
      state.earthingSystem === 'TN'
        ? state.protectionCharacteristic === 'B'
          ? 'Tabel 53.F.1 / 411.4'
          : state.protectionCharacteristic === 'C'
          ? 'Tabel 53.F.2 / 411.4'
          : 'Tabel 53.F.3 / 411.4'
        : state.hasRCD
        ? 'Rubriek 411.5.3 (RCD)'
        : 'Tabel 41.1 (TT 0,2 s)',
    thermal: 'Rubriek 434.5.2 / Tabel 43.1',
  };

  const validations: ValidationItem[] = [
    {
      id: 'overload',
      title: 'Overbelasting',
      status: isOverloaded ? 'fail' : 'pass',
      valueLabel: `${formatNl(IB, 2)} A ≤ ${In} A`,
      requirementLabel: 'Iᴮ ≤ Iₙ',
      message: isOverloaded
        ? `Bedrijfsstroom (${formatNl(IB, 2)} A) is hoger dan beveiliging (${In} A).`
        : `Beveiliging (${In} A) is afgestemd op de bedrijfsstroom.`,
      reference: references.protection,
    },
    {
      id: 'capacity',
      title: 'Stroombelastbaarheid',
      status: isInsufficientCapacity ? 'fail' : 'pass',
      valueLabel: `${formatNl(correctedCapacity, 1)} A ≥ ${formatNl(minRequiredCapacity, 1)} A`,
      requirementLabel: `Iᶻ ≥ ${state.protectionType === 'smeltpatroon' ? `${formatNl(i2Factor / 1.45, 2)}×Iₙ` : 'Iₙ'}`,
      message: isInsufficientCapacity
        ? `Doorsnede ${selectedSection} mm² heeft te weinig belastbaarheid (${formatNl(correctedCapacity, 1)} A < ${formatNl(minRequiredCapacity, 1)} A).`
        : `Tabel ${formatNl(tableCapacity, 1)} A × ${formatNl(totalCorrection, 2)} = ${formatNl(correctedCapacity, 1)} A.`,
      reference: references.capacity,
    },
    {
      id: 'voltageDrop',
      title: 'Spanningsverlies (ΔU)',
      status: isVoltageDropExceeded
        ? 'fail'
        : totalVoltageDropPercent > state.maxVoltageDropPercent * 0.85
        ? 'warning'
        : 'pass',
      valueLabel: `${formatNl(voltageDrop, 2)} V (${formatNl(totalVoltageDropPercent, 2)}%)`,
      requirementLabel: `Max. ${state.maxVoltageDropPercent}%`,
      message: isVoltageDropExceeded
        ? `Spanningsverlies (${formatNl(totalVoltageDropPercent, 2)}%) overschrijdt limiet van ${state.maxVoltageDropPercent}%.`
        : state.upstreamVoltageDropPercent > 0
        ? `Kabel ${formatNl(voltageDropPercent, 2)}% + voortraject ${formatNl(state.upstreamVoltageDropPercent, 2)}%.`
        : `Binnen de norm (marge: ${formatNl(state.maxVoltageDropPercent - totalVoltageDropPercent, 2)}%).`,
      reference: references.voltageDrop,
    },
    {
      id: 'shortCircuit',
      title: state.earthingSystem === 'TT' && state.hasRCD ? 'Foutbeveiliging (TT + RCD)' : 'Kortsluitlengte (Lₘₐₓ)',
      status:
        maxShortCircuitLength === null
          ? 'pass'
          : isShortCircuitExceeded
          ? 'fail'
          : state.cableLength > maxShortCircuitLength * 0.85
          ? 'warning'
          : 'pass',
      valueLabel:
        maxShortCircuitLength === null
          ? `RCD ${state.rcdSensitivityMa} mA`
          : maxShortCircuitLength === 0
          ? '0 m (onmogelijk)'
          : `${state.cableLength} m ≤ ${maxShortCircuitLength} m`,
      requirementLabel:
        state.earthingSystem === 'TT'
          ? state.hasRCD
            ? 'Rₐ × IΔₙ ≤ 50 V'
            : `Zₛ ≤ ${formatNl(maxPermissibleZs, 2)} Ω`
          : `Iₐ = ${Ia} A (${state.disconnectionTime} s)`,
      message:
        maxShortCircuitLength === null
          ? `Foutbescherming gewaarborgd door aardlekschakelaar (${state.rcdSensitivityMa} mA).`
          : maxShortCircuitLength === 0
          ? `Aard-/bronimpedantie te hoog voor automatische uitschakeling.`
          : isShortCircuitExceeded
          ? `Kabellengte (${state.cableLength} m) overschrijdt maximale lengte (${maxShortCircuitLength} m).`
          : `Tijdige uitschakeling gewaarborgd (marge: ${maxShortCircuitLength - state.cableLength} m).`,
      reference: references.shortCircuit,
    },
    {
      id: 'thermal',
      title: 'Thermische kortsluitvastheid',
      status:
        minThermalSection === null
          ? 'na'
          : isThermalExceeded
          ? 'fail'
          : 'pass',
      valueLabel:
        minThermalSection === null
          ? `k = ${kFactor}`
          : `${selectedSection} mm² ≥ ${formatNl(minThermalSection, 1)} mm²`,
      requirementLabel: 'S ≥ I·√t / k',
      message:
        minThermalSection === null
          ? `Optioneel: vul Iₖ,ₘₐₓ (kA) in voor adiabatische toets (k = ${kFactor}).`
          : isThermalExceeded
          ? `Doorsnede te klein voor ${formatNl(state.maxShortCircuitCurrentKa, 1)} kA (min. ${formatNl(minThermalSection, 1)} mm²).`
          : `Bestand tegen ${formatNl(state.maxShortCircuitCurrentKa, 1)} kA (k = ${kFactor}).`,
      reference: references.thermal,
    },
  ];

  const hasFail = validations.some((v) => v.status === 'fail');
  const hasWarn = validations.some((v) => v.status === 'warning') || warnings.length > 0;
  const overallStatus = hasFail ? 'fail' : hasWarn ? 'warning' : 'pass';

  return {
    operatingCurrent: IB,
    designCurrent: baseCurrent,
    minRequiredCapacity,
    requiredTableCurrent,
    i2Factor,
    i2Current,
    selectedCrossSection: selectedSection,
    calculatedCrossSection: calculatedSection,
    peCrossSection,
    recommendedCableType: getRecommendedCableType(state, selectedSection),
    isManualMode,

    correctionFactorTemp: kTemp,
    correctionFactorGrouping: kGroup,
    correctionFactorSoil: kSoil,
    totalCorrectionFactor: totalCorrection,
    resistivityOperating: rhoOp,
    reactancePerMeter: reactance,
    thermalKFactor: kFactor,

    tableCapacity,
    correctedCapacity,
    capacityUtilizationPercent:
      correctedCapacity > 0 ? (minRequiredCapacity / correctedCapacity) * 100 : 999,
    loadUtilizationPercent: In > 0 ? (IB / In) * 100 : 999,

    voltageDrop,
    voltageDropPercent,
    totalVoltageDropPercent,
    isLimitedByVoltageDrop,
    governingFactor,

    trippingCurrentIa: Ia,
    maxShortCircuitLength,
    minShortCircuitCurrentIkMin,
    minThermalSection,
    maxPermissibleZs,

    isOverloaded,
    isInsufficientCapacity,
    isVoltageDropExceeded,
    isShortCircuitExceeded,
    isThermalExceeded,
    overallStatus,

    validations,
    comparison,
    warnings,
    references,
  };
}
