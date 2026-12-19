export type ConductorMaterial = 'Cu' | 'Al';
export type InsulationType = 'PVC' | 'XLPE';
export type EarthingSystem = 'TN' | 'TT';
export type ProtectionType = 'automaat' | 'smeltpatroon';
export type ProtectionCharacteristic = 'B' | 'C' | 'D' | 'gG' | 'gL';
export type DisconnectionTime = 0.4 | 5;
export type InputMode = 'power' | 'current';
export type SizingMode = 'auto' | 'manual';
export type VoltageDropLimit = 3 | 5 | 6 | 8;

export type InstallationMethodId =
  | 'A1'
  | 'A2'
  | 'B1'
  | 'B2'
  | 'C'
  | 'D1'
  | 'D2'
  | 'E_Free'
  | 'E_Tray_Perf'
  | 'E_Ladder'
  | 'C_Tray_Unperf';

export interface CalculationState {
  // Group identification
  circuitName: string;
  existingSection: string; // Kept for backward-compat / manual mode cross-section string
  numberOfCores: string;
  sizingMode: SizingMode;

  // Load & Supply
  inputMode: InputMode;
  powerInWatts: number;
  currentInAmps: number;
  voltage: number; // 230 or 400
  phases: 1 | 3;
  hasNeutral: boolean;
  cosPhi: number; // 0.5 - 1.0
  efficiency: number; // 0.5 - 1.0 (rendement)
  simultaneityFactor: number; // 0.1 - 1.0 (gelijktijdigheid)

  // Protection & Earthing
  protectionCurrent: number; // In (A)
  protectionType: ProtectionType;
  protectionCharacteristic: ProtectionCharacteristic;
  disconnectionTime: DisconnectionTime; // 0.4s eindgroep / 5s verdeelleiding
  earthingSystem: EarthingSystem;
  hasRCD: boolean;
  rcdSensitivityMa: 30 | 100 | 300;
  earthResistance: number; // Ra (Ohm) for TT without RCD
  sourceImpedance: number; // Zs upstream (Ohm) for TN (0 = Tabel 53.F standaard)
  maxShortCircuitCurrentKa: number; // Ik,max at origin (kA), 0 = skip thermal check

  // Cable & Installation
  conductorMaterial: ConductorMaterial;
  insulationType: InsulationType;
  installationMethod: InstallationMethodId;
  ambientTemperature: number; // Air (10-60) or Ground (10-50)
  soilThermalResistivity: number; // K·m/W (0.5-3.0, ref 2.5)
  numberOfGroupedCables: number; // 1-20
  cableLength: number; // meters
  peSectionMode: 'equal' | 'half' | 'custom';
  peCustomSection: number; // mm2

  // Voltage Drop criteria (NEN 1010:2020 525 / Tabel 52.G.1)
  maxVoltageDropPercent: VoltageDropLimit;
  upstreamVoltageDropPercent: number; // Verdeelverlies voortraject (%)
}

export type ValidationStatus = 'pass' | 'warning' | 'fail' | 'na';

export interface ValidationItem {
  id: 'overload' | 'capacity' | 'voltageDrop' | 'shortCircuit' | 'thermal';
  title: string;
  status: ValidationStatus;
  valueLabel: string;
  requirementLabel: string;
  message: string;
  reference: string;
}

export interface CrossSectionOption {
  section: number;
  izBase: number;
  izCorrected: number;
  voltageDropV: number;
  voltageDropPercent: number;
  totalVoltageDropPercent: number;
  maxShortCircuitLength: number | null;
  meetsCapacity: boolean;
  meetsVoltageDrop: boolean;
  meetsShortCircuit: boolean;
  meetsAll: boolean;
}

export interface Result {
  operatingCurrent: number; // IB (A)
  designCurrent: number; // IB * simultaneityFactor (or IB)
  minRequiredCapacity: number; // IZ,min = required after I2/1.45 factor
  requiredTableCurrent: number; // Iz,tab,min = IZ,min / k_total
  i2Factor: number; // I2 / In (1.45 automaat, 1.60/1.90 smeltpatroon)
  i2Current: number; // I2 (A)
  selectedCrossSection: number;
  calculatedCrossSection: number;
  peCrossSection: number;
  recommendedCableType: string;
  isManualMode: boolean;

  // Factors & resistivity
  correctionFactorTemp: number;
  correctionFactorGrouping: number;
  correctionFactorSoil: number;
  totalCorrectionFactor: number;
  resistivityOperating: number; // Ohm·mm2/m at max conductor temp (70/90 C)
  reactancePerMeter: number; // Ohm/m
  thermalKFactor: number; // k value (Tabel 43.1)

  // Capacities of selected section
  tableCapacity: number; // Iz,tab (A)
  correctedCapacity: number; // IZ (A) = Iz,tab * k_total
  capacityUtilizationPercent: number; // In / IZ * 100
  loadUtilizationPercent: number; // IB / In * 100

  // Voltage drop
  voltageDrop: number; // V
  voltageDropPercent: number; // %
  totalVoltageDropPercent: number; // % incl. upstream
  isLimitedByVoltageDrop: boolean;
  governingFactor: 'capacity' | 'voltageDrop' | 'shortCircuit' | 'manual';

  // Short circuit & thermal
  trippingCurrentIa: number; // Ia (A)
  maxShortCircuitLength: number | null; // null when handled by RCD
  minShortCircuitCurrentIkMin: number | null; // A at cable end
  minThermalSection: number | null; // mm2 from k-value & Ik,max
  maxPermissibleZs: number; // Ohm

  // Flags
  isOverloaded: boolean;
  isInsufficientCapacity: boolean;
  isVoltageDropExceeded: boolean;
  isShortCircuitExceeded: boolean;
  isThermalExceeded: boolean;
  overallStatus: 'pass' | 'warning' | 'fail';

  // Detailed validations & comparison
  validations: ValidationItem[];
  comparison: CrossSectionOption[];
  warnings: string[];

  references: {
    operatingCurrent: string;
    protection: string;
    iz: string;
    kTemp: string;
    kGroup: string;
    kSoil: string;
    capacity: string;
    voltageDrop: string;
    shortCircuit: string;
    thermal: string;
  };
}

export interface ProjectMeta {
  projectName: string;
  customerName: string;
  projectRef: string;
  engineerName: string;
  location: string;
  date: string;
}

export interface SavedCircuit {
  id: string;
  createdAt: string;
  state: CalculationState;
  summary: {
    selectedCrossSection: number;
    recommendedCableType: string;
    operatingCurrent: number;
    correctedCapacity: number;
    voltageDropPercent: number;
    totalVoltageDropPercent: number;
    maxShortCircuitLength: number | null;
    overallStatus: 'pass' | 'warning' | 'fail';
  };
}
