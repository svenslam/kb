import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  FolderPlus,
  Minus,
  Plus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  CIRCUIT_PRESETS,
  EARTHING_SYSTEMS,
  FUSE_CHARACTERISTICS,
  INSTALLATION_METHODS,
  MCB_CHARACTERISTICS,
  PROTECTION_RATINGS,
  SOIL_RESISTIVITY_OPTIONS,
  STANDARD_SECTIONS_AL,
  STANDARD_SECTIONS_CU,
  VOLTAGES,
  VOLTAGE_DROP_LIMITS,
} from '../constants';
import { formatNl, getInstallationMethod } from '../nen1010';
import type { CalculationState, Result, ValidationStatus } from '../types';

interface CalculatorViewProps {
  state: CalculationState;
  results: Result;
  onUpdate: (patch: Partial<CalculationState>) => void;
  onReset: () => void;
  onSaveToProject: () => void;
  onOpenReport: () => void;
}

function StatusBadgeText({ status }: { status: ValidationStatus }) {
  if (status === 'pass') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        Voldoet
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        Let op
      </span>
    );
  }
  if (status === 'fail') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Afgekeurd
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
      Optioneel
    </span>
  );
}

export function CalculatorView({
  state,
  results,
  onUpdate,
  onReset,
  onSaveToProject,
  onOpenReport,
}: CalculatorViewProps) {
  const method = getInstallationMethod(state.installationMethod);
  const availableSections =
    state.conductorMaterial === 'Al' ? STANDARD_SECTIONS_AL : STANDARD_SECTIONS_CU;

  const isGround = method.environment === 'ground';
  const tempMin = 10;
  const tempMax = isGround ? 50 : 60;

  const handleSelectMethod = (newId: CalculationState['installationMethod']) => {
    const nextMethod = getInstallationMethod(newId);
    const patch: Partial<CalculationState> = { installationMethod: newId };
    if (nextMethod.environment === 'ground' && state.ambientTemperature > 50) {
      patch.ambientTemperature = 20;
    }
    if (nextMethod.environment === 'ground' && method.environment === 'air') {
      patch.ambientTemperature = 20;
    }
    if (nextMethod.environment === 'air' && method.environment === 'ground') {
      patch.ambientTemperature = 25;
    }
    onUpdate(patch);
  };

  const handleSelectMaterial = (mat: CalculationState['conductorMaterial']) => {
    const patch: Partial<CalculationState> = { conductorMaterial: mat };
    if (mat === 'Al') {
      const parsed = parseFloat((state.existingSection || '').replace(',', '.'));
      if (state.sizingMode === 'manual' && (!isNaN(parsed) && parsed < 16)) {
        patch.existingSection = '16';
      }
    }
    onUpdate(patch);
  };

  const handleQuickCheckSection = (section: number) => {
    onUpdate({
      sizingMode: 'manual',
      existingSection: String(section),
    });
  };

  const governingLabel =
    results.governingFactor === 'manual'
      ? 'Handmatige controle bestaande kabel'
      : results.governingFactor === 'voltageDrop'
      ? `Spanningsverlies (limiet ${state.maxVoltageDropPercent}%)`
      : results.governingFactor === 'shortCircuit'
      ? 'Maximale kortsluitlengte'
      : 'Stroombelastbaarheid (IZ)';

  const overallColor =
    results.overallStatus === 'pass'
      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
      : results.overallStatus === 'warning'
      ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30'
      : 'border-red-200 bg-red-50/80 dark:border-red-900/60 dark:bg-red-950/30';

  const overallTextColor =
    results.overallStatus === 'pass'
      ? 'text-emerald-800 dark:text-emerald-300'
      : results.overallStatus === 'warning'
      ? 'text-amber-800 dark:text-amber-300'
      : 'text-red-800 dark:text-red-300';

  const overallLabel =
    results.overallStatus === 'pass'
      ? 'Voldoet aan NEN 1010:2020'
      : results.overallStatus === 'warning'
      ? 'Voldoet met aandachtspunten'
      : 'Voldoet niet — aanpassing vereist';

  // Build focused comparison window around selected/calculated section
  const comparisonRows = (() => {
    const idx = results.comparison.findIndex(
      (r) => r.section >= results.selectedCrossSection
    );
    const center = idx === -1 ? results.comparison.length - 1 : idx;
    const start = Math.max(0, center - 1);
    const end = Math.min(results.comparison.length, start + 5);
    return results.comparison.slice(Math.max(0, end - 5), end);
  })();

  const loadPercentClamped = Math.min(100, Math.max(0, results.loadUtilizationPercent));
  const capPercentClamped = Math.min(100, Math.max(0, results.capacityUtilizationPercent));
  const vdRatioClamped = Math.min(
    100,
    Math.max(0, (results.totalVoltageDropPercent / state.maxVoltageDropPercent) * 100)
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Quick Presets Strip */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Snelinstelling:
          </span>
          {CIRCUIT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onUpdate({ ...preset.patch, sizingMode: 'auto', existingSection: '' })}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
              title={preset.summary}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Standaardwaarden
        </button>
      </div>

      {/* Main 2-column Split Workbench */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start">
        {/* LEFT COLUMN: Structured Engineering Input Sections */}
        <div className="space-y-5">
          {/* 1. Groep & Berekeningsmodus */}
          <section className="eng-panel p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  1. Stroomketen en berekeningsmodus
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dimensioneer automatisch of controleer een reeds aangelegde kabel.
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onUpdate({ sizingMode: 'auto', existingSection: '' })}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    state.sizingMode === 'auto'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Automatisch berekenen
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      sizingMode: 'manual',
                      existingSection:
                        state.existingSection || String(results.calculatedCrossSection),
                    })
                  }
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    state.sizingMode === 'manual'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Bestaande kabel controleren
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className={state.sizingMode === 'manual' ? 'sm:col-span-6' : 'sm:col-span-8'}>
                <label className="eng-label" htmlFor="circuitName">
                  Groepnaam / omschrijving
                </label>
                <input
                  id="circuitName"
                  type="text"
                  value={state.circuitName}
                  onChange={(e) => onUpdate({ circuitName: e.target.value })}
                  placeholder="Bijv. Groep 4 — Laadpaal oprit"
                  className="eng-input"
                />
              </div>

              <div className={state.sizingMode === 'manual' ? 'sm:col-span-3' : 'sm:col-span-4'}>
                <label className="eng-label" htmlFor="numberOfCores">
                  Aderaantal / codering
                </label>
                <input
                  id="numberOfCores"
                  type="text"
                  value={state.numberOfCores}
                  onChange={(e) => onUpdate({ numberOfCores: e.target.value })}
                  placeholder="Bijv. 3G, 5G, 4×"
                  className="eng-input font-mono"
                />
              </div>

              {state.sizingMode === 'manual' && (
                <div className="sm:col-span-3">
                  <label className="eng-label" htmlFor="existingSection">
                    Bestaande doorsnede (mm²)
                  </label>
                  <input
                    id="existingSection"
                    type="text"
                    inputMode="decimal"
                    list="standard-sections"
                    value={state.existingSection}
                    onChange={(e) => onUpdate({ existingSection: e.target.value })}
                    placeholder="Bijv. 2,5"
                    className="eng-input font-mono tabular-nums"
                  />
                  <datalist id="standard-sections">
                    {availableSections.map((s) => (
                      <option key={s} value={String(s)} />
                    ))}
                  </datalist>
                </div>
              )}
            </div>
          </section>

          {/* 2. Belasting & Voeding */}
          <section className="eng-panel p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  2. Belasting en voedingsspanning
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Bepaal de bedrijfsstroom I<sub>B</sub> conform NEN 1010:2020 Rubriek 311.
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onUpdate({ inputMode: 'power' })}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    state.inputMode === 'power'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Vermogen (W)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      inputMode: 'current',
                      currentInAmps: Number(results.designCurrent.toFixed(1)),
                    })
                  }
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    state.inputMode === 'current'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Stroom (A)
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {/* Voltage segmented selector */}
              <div>
                <span className="eng-label">Nominale netspanning en fasen</span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {VOLTAGES.map((v) => {
                    const active =
                      state.voltage === v.value &&
                      state.phases === v.phases &&
                      state.hasNeutral === v.hasNeutral;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() =>
                          onUpdate({
                            voltage: v.value,
                            phases: v.phases,
                            hasNeutral: v.hasNeutral,
                          })
                        }
                        className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                {state.inputMode === 'power' ? (
                  <div className="sm:col-span-5">
                    <label className="eng-label" htmlFor="powerInWatts">
                      Aangesloten vermogen (P)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate({ powerInWatts: Math.max(0, state.powerInWatts - 100) })
                        }
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        aria-label="Vermogen verlagen"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="relative flex-1">
                        <input
                          id="powerInWatts"
                          type="number"
                          min={0}
                          value={state.powerInWatts === 0 ? '' : state.powerInWatts}
                          onChange={(e) =>
                            onUpdate({
                              powerInWatts: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                            })
                          }
                          placeholder="0"
                          className="eng-input pr-9 font-mono font-semibold tabular-nums"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                          W
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdate({ powerInWatts: state.powerInWatts + 100 })}
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        aria-label="Vermogen verhogen"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="sm:col-span-5">
                    <label className="eng-label" htmlFor="currentInAmps">
                      Opgenomen stroom (I)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate({
                            currentInAmps: Math.max(0, Number((state.currentInAmps - 1).toFixed(1))),
                          })
                        }
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        aria-label="Stroom verlagen"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="relative flex-1">
                        <input
                          id="currentInAmps"
                          type="number"
                          min={0}
                          step={0.5}
                          value={state.currentInAmps === 0 ? '' : state.currentInAmps}
                          onChange={(e) =>
                            onUpdate({
                              currentInAmps: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                            })
                          }
                          placeholder="0"
                          className="eng-input pr-9 font-mono font-semibold tabular-nums"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                          A
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate({
                            currentInAmps: Number((state.currentInAmps + 1).toFixed(1)),
                          })
                        }
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        aria-label="Stroom verhogen"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="eng-label" htmlFor="cosPhi">
                    cos φ
                  </label>
                  <input
                    id="cosPhi"
                    type="number"
                    min={0.5}
                    max={1}
                    step={0.01}
                    value={state.cosPhi}
                    onChange={(e) =>
                      onUpdate({
                        cosPhi: Math.min(1, Math.max(0.5, Number(e.target.value) || 0.95)),
                      })
                    }
                    className="eng-input font-mono tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="eng-label" htmlFor="efficiency">
                    Rendement η
                  </label>
                  <input
                    id="efficiency"
                    type="number"
                    min={0.5}
                    max={1}
                    step={0.01}
                    value={state.efficiency}
                    onChange={(e) =>
                      onUpdate({
                        efficiency: Math.min(1, Math.max(0.5, Number(e.target.value) || 1)),
                      })
                    }
                    className="eng-input font-mono tabular-nums"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="eng-label" htmlFor="simultaneity">
                    Gelijktijdigheid
                  </label>
                  <input
                    id="simultaneity"
                    type="number"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={state.simultaneityFactor}
                    onChange={(e) =>
                      onUpdate({
                        simultaneityFactor: Math.min(
                          1,
                          Math.max(0.1, Number(e.target.value) || 1)
                        ),
                      })
                    }
                    className="eng-input font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/60">
                <span className="text-slate-600 dark:text-slate-400">
                  Berekende bedrijfsstroom:{' '}
                  <strong className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    I<sub>B</sub> = {formatNl(results.operatingCurrent, 2)} A
                  </strong>
                </span>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <span>cos φ presets:</span>
                  {[0.8, 0.85, 0.9, 0.95, 1.0].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onUpdate({ cosPhi: v })}
                      className={`rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors ${
                        Math.abs(state.cosPhi - v) < 0.005
                          ? 'bg-blue-700 text-white font-semibold'
                          : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {v.toFixed(2).replace('.', ',')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. Beveiliging & Aardingsstelsel */}
          <section className="eng-panel p-5 sm:p-6">
            <div className="mb-4 border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                3. Beveiliging en aardingsstelsel
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Overbelastings- en foutbeveiliging conform Rubriek 411, 433.1 en Bijlage 53.F.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <span className="eng-label">Beveiligingstoestel</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          protectionType: 'automaat',
                          protectionCharacteristic: 'B',
                        })
                      }
                      className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                        state.protectionType === 'automaat'
                          ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold">Automaat (MCB)</div>
                      <div className="text-[11px] font-mono opacity-75">I₂ = 1,45 × Iₙ</div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          protectionType: 'smeltpatroon',
                          protectionCharacteristic: 'gG',
                        })
                      }
                      className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                        state.protectionType === 'smeltpatroon'
                          ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold">Smeltpatroon</div>
                      <div className="text-[11px] font-mono opacity-75">
                        I₂ = {state.protectionCurrent <= 10 ? '1,90' : '1,60'} × Iₙ
                      </div>
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <span className="eng-label">Uitschakelkarakteristiek</span>
                  <div className="flex gap-1.5">
                    {(state.protectionType === 'automaat'
                      ? MCB_CHARACTERISTICS
                      : FUSE_CHARACTERISTICS
                    ).map((char) => (
                      <button
                        key={char}
                        type="button"
                        onClick={() => onUpdate({ protectionCharacteristic: char })}
                        className={`flex-1 rounded-lg border py-2 text-xs font-mono font-semibold transition-colors ${
                          state.protectionCharacteristic === char
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {char}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label className="eng-label" htmlFor="disconnectionTime">
                    Uitschakeltijd
                  </label>
                  <select
                    id="disconnectionTime"
                    value={state.disconnectionTime}
                    onChange={(e) =>
                      onUpdate({ disconnectionTime: Number(e.target.value) as 0.4 | 5 })
                    }
                    className="eng-select font-mono"
                  >
                    <option value={0.4}>0,4 s (eindgroep)</option>
                    <option value={5}>5 s (verdeel)</option>
                  </select>
                </div>
              </div>

              {/* Nominal current grid */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Nominale stroom beveiliging (I<sub>n</sub>)
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    Minimaal {formatNl(results.operatingCurrent, 2)} A vereist
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8">
                  {PROTECTION_RATINGS.map((rating) => {
                    const active = state.protectionCurrent === rating;
                    const tooLow = rating < results.operatingCurrent;
                    return (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => onUpdate({ protectionCurrent: rating })}
                        className={`rounded-md border py-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
                          active
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : tooLow
                            ? 'border-slate-200 bg-slate-50 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        {rating} A
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Earthing & RCD */}
              <div className="grid grid-cols-1 gap-4 pt-2 border-t border-slate-100 sm:grid-cols-12 dark:border-slate-800">
                <div className="sm:col-span-4">
                  <label className="eng-label" htmlFor="earthingSystem">
                    Aardingsstelsel
                  </label>
                  <select
                    id="earthingSystem"
                    value={state.earthingSystem}
                    onChange={(e) =>
                      onUpdate({ earthingSystem: e.target.value as 'TN' | 'TT' })
                    }
                    className="eng-select"
                  >
                    {EARTHING_SYSTEMS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <span className="eng-label">Aardlekschakelaar (RCD)</span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => onUpdate({ hasRCD: true })}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                        state.hasRCD
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Aanwezig
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdate({ hasRCD: false })}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                        !state.hasRCD
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Geen RCD
                    </button>
                  </div>
                </div>

                {state.hasRCD ? (
                  <div className="sm:col-span-4">
                    <label className="eng-label" htmlFor="rcdSens">
                      Aanspreekstroom I<sub>Δn</sub>
                    </label>
                    <select
                      id="rcdSens"
                      value={state.rcdSensitivityMa}
                      onChange={(e) =>
                        onUpdate({
                          rcdSensitivityMa: Number(e.target.value) as 30 | 100 | 300,
                        })
                      }
                      className="eng-select font-mono"
                    >
                      <option value={30}>30 mA (aanvullend)</option>
                      <option value={100}>100 mA (brandbeveiliging)</option>
                      <option value={300}>300 mA (brandbeveiliging)</option>
                    </select>
                  </div>
                ) : state.earthingSystem === 'TT' ? (
                  <div className="sm:col-span-4">
                    <label className="eng-label" htmlFor="earthResistance">
                      Aardweerstand R<sub>a</sub> (Ω)
                    </label>
                    <input
                      id="earthResistance"
                      type="number"
                      min={0}
                      step={0.1}
                      value={state.earthResistance}
                      onChange={(e) =>
                        onUpdate({ earthResistance: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="eng-input font-mono tabular-nums"
                    />
                  </div>
                ) : (
                  <div className="sm:col-span-4">
                    <label className="eng-label" htmlFor="sourceImpedance">
                      Bronimpedantie Z<sub>s,bron</sub> (Ω)
                    </label>
                    <input
                      id="sourceImpedance"
                      type="number"
                      min={0}
                      step={0.05}
                      value={state.sourceImpedance}
                      onChange={(e) =>
                        onUpdate({ sourceImpedance: Math.max(0, Number(e.target.value) || 0) })
                      }
                      placeholder="0 = Tabel 53.F"
                      className="eng-input font-mono tabular-nums"
                    />
                  </div>
                )}
              </div>

              {/* Optional thermal short-circuit Ik,max & upstream impedance */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="eng-label" htmlFor="ikMax">
                    Kortsluitstroom begin I<sub>k,max</sub> (kA, optioneel)
                  </label>
                  <input
                    id="ikMax"
                    type="number"
                    min={0}
                    step={0.5}
                    value={state.maxShortCircuitCurrentKa || ''}
                    onChange={(e) =>
                      onUpdate({
                        maxShortCircuitCurrentKa:
                          e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                      })
                    }
                    placeholder="Bijv. 6 kA (thermische toets)"
                    className="eng-input font-mono tabular-nums"
                  />
                </div>
                {state.earthingSystem === 'TN' && state.hasRCD && (
                  <div className="sm:col-span-4">
                    <label className="eng-label" htmlFor="sourceImpTN">
                      Bronimpedantie Z<sub>s,bron</sub> (Ω)
                    </label>
                    <input
                      id="sourceImpTN"
                      type="number"
                      min={0}
                      step={0.05}
                      value={state.sourceImpedance}
                      onChange={(e) =>
                        onUpdate({ sourceImpedance: Math.max(0, Number(e.target.value) || 0) })
                      }
                      placeholder="0 = Tabel 53.F"
                      className="eng-input font-mono tabular-nums"
                    />
                  </div>
                )}
                <div className="sm:col-span-3 flex items-end">
                  <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400 pb-1">
                    {state.earthingSystem === 'TN'
                      ? <>Z<sub>s,bron</sub> = 0 Ω gebruikt NEN 1010 Tabel 53.F.</>
                      : 'TT zonder RCD vereist 0,2 s uitschakeling.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Kabel & Aanlegomstandigheden */}
          <section className="eng-panel p-5 sm:p-6">
            <div className="mb-4 border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                4. Kabel, aanlegmethode en spanningsverlies
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Correctiefactoren en stroombelastbaarheid conform Bijlage 52.B en Rubriek 525.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="eng-label" htmlFor="installationMethod">
                    Installatiemethode (Tabel 52.B.1)
                  </label>
                  <select
                    id="installationMethod"
                    value={state.installationMethod}
                    onChange={(e) =>
                      handleSelectMethod(
                        e.target.value as CalculationState['installationMethod']
                      )
                    }
                    className="eng-select"
                  >
                    {INSTALLATION_METHODS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <span className="eng-label">Geleider</span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    {(['Cu', 'Al'] as const).map((mat) => (
                      <button
                        key={mat}
                        type="button"
                        onClick={() => handleSelectMaterial(mat)}
                        className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                          state.conductorMaterial === mat
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {mat === 'Cu' ? 'Koper' : 'Alu'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <span className="eng-label">Isolatie</span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    {(['PVC', 'XLPE'] as const).map((ins) => (
                      <button
                        key={ins}
                        type="button"
                        onClick={() => onUpdate({ insulationType: ins })}
                        className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                          state.insulationType === ins
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                        title={ins === 'PVC' ? 'Max. 70 °C' : 'Max. 90 °C (o.a. YMvK)'}
                      >
                        {ins}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      className="text-xs font-medium text-slate-700 dark:text-slate-300"
                      htmlFor="ambientTemp"
                    >
                      {isGround ? 'Grondtemperatuur' : 'Omgevingstemp. (lucht)'}
                    </label>
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                      {state.ambientTemperature} °C · k<sub>t</sub>={formatNl(results.correctionFactorTemp, 2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                    <input
                      id="ambientTemp"
                      type="range"
                      min={tempMin}
                      max={tempMax}
                      step={5}
                      value={Math.min(tempMax, Math.max(tempMin, state.ambientTemperature))}
                      onChange={(e) =>
                        onUpdate({ ambientTemperature: Number(e.target.value) })
                      }
                      className="flex-1 accent-blue-700"
                    />
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <label className="eng-label" htmlFor="grouping">
                    Groepering ({method.groupingTableName})
                  </label>
                  <select
                    id="grouping"
                    value={state.numberOfGroupedCables}
                    onChange={(e) =>
                      onUpdate({ numberOfGroupedCables: Number(e.target.value) })
                    }
                    className="eng-select font-mono"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20].map((n) => (
                      <option key={n} value={n}>
                        {n} stroomketen{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="eng-label" htmlFor="cableLength">
                    Kabellengte (L)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({ cableLength: Math.max(1, state.cableLength - 1) })
                      }
                      className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      aria-label="Lengte verlagen"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <div className="relative flex-1">
                      <input
                        id="cableLength"
                        type="number"
                        min={1}
                        value={state.cableLength === 0 ? '' : state.cableLength}
                        onChange={(e) =>
                          onUpdate({
                            cableLength: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="eng-input pr-8 font-mono font-semibold tabular-nums"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                        m
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdate({ cableLength: state.cableLength + 1 })}
                      className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      aria-label="Lengte verhogen"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {isGround && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="eng-label" htmlFor="soilRes">
                      Bodemwarmteweerstand (Tabel 52.B.16)
                    </label>
                    <select
                      id="soilRes"
                      value={state.soilThermalResistivity}
                      onChange={(e) =>
                        onUpdate({ soilThermalResistivity: Number(e.target.value) })
                      }
                      className="eng-select"
                    >
                      {SOIL_RESISTIVITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-12 dark:border-slate-800">
                <div className="sm:col-span-5">
                  <label className="eng-label" htmlFor="vdLimit">
                    Max. spanningsverlies (Tabel 52.G.1)
                  </label>
                  <select
                    id="vdLimit"
                    value={state.maxVoltageDropPercent}
                    onChange={(e) =>
                      onUpdate({
                        maxVoltageDropPercent: Number(e.target.value) as 3 | 5 | 6 | 8,
                      })
                    }
                    className="eng-select"
                  >
                    {VOLTAGE_DROP_LIMITS.map((l) => (
                      <option key={l.value} value={l.value}>
                        {l.label} — {l.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="eng-label" htmlFor="upstreamVd">
                    Verlies voortraject (%)
                  </label>
                  <input
                    id="upstreamVd"
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={state.upstreamVoltageDropPercent}
                    onChange={(e) =>
                      onUpdate({
                        upstreamVoltageDropPercent: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="eng-input font-mono tabular-nums"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="eng-label" htmlFor="peMode">
                    PE-beschermingsleiding (Tabel 54.2)
                  </label>
                  <select
                    id="peMode"
                    value={state.peSectionMode}
                    onChange={(e) =>
                      onUpdate({
                        peSectionMode: e.target.value as 'equal' | 'half' | 'custom',
                      })
                    }
                    className="eng-select"
                  >
                    <option value="equal">Gelijk aan fasegeleider</option>
                    <option value="half">Gereduceerd (Tabel 54.2)</option>
                    <option value="custom">Afwijkende doorsnede</option>
                  </select>
                </div>

                {state.peSectionMode === 'custom' && (
                  <div className="sm:col-span-3">
                    <label className="eng-label" htmlFor="peCustom">
                      PE-doorsnede (mm²)
                    </label>
                    <input
                      id="peCustom"
                      type="number"
                      min={1.5}
                      step={0.5}
                      value={state.peCustomSection}
                      onChange={(e) =>
                        onUpdate({ peCustomSection: Math.max(1.5, Number(e.target.value) || 1.5) })
                      }
                      className="eng-input font-mono tabular-nums"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Live Engineering Output & Validations */}
        <aside className="space-y-4 xl:sticky xl:top-20">
          {/* Primary Result Card */}
          <div className={`rounded-xl border p-5 transition-colors ${overallColor}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {results.isManualMode
                    ? 'Gecontroleerde aderdoorsnede'
                    : 'Geadviseerde aderdoorsnede'}
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-5xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                    {String(results.selectedCrossSection).replace('.', ',')}
                  </span>
                  <span className="text-lg font-medium text-slate-500 dark:text-slate-400">
                    mm²
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {results.recommendedCableType}
                  <span className="mx-1.5 text-slate-400">·</span>
                  {state.conductorMaterial === 'Cu' ? 'Koper' : 'Aluminium'}
                  <span className="mx-1.5 text-slate-400">·</span>
                  {state.insulationType} {state.insulationType === 'PVC' ? '70 °C' : '90 °C'}
                </div>
              </div>
              <div className="text-right text-xs text-slate-600 dark:text-slate-400">
                <div>PE-ader</div>
                <div className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {String(results.peCrossSection).replace('.', ',')} mm²
                </div>
              </div>
            </div>

            <div
              className={`mt-4 flex items-center gap-2 border-t border-black/10 pt-3 text-xs font-semibold dark:border-white/10 ${overallTextColor}`}
            >
              {results.overallStatus === 'pass' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : results.overallStatus === 'warning' ? (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{overallLabel}</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              Maatgevend: {governingLabel}
              <span className="mx-1.5">·</span>
              k<sub>tot</sub> = {formatNl(results.totalCorrectionFactor, 2)}
            </div>

            {/* Primary Actions */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSaveToProject}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
              >
                <FolderPlus className="h-4 w-4" />
                Opslaan in dossier
              </button>
              <button
                type="button"
                onClick={onOpenReport}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <FileText className="h-4 w-4" />
                Bekijk rapport
              </button>
            </div>
          </div>

          {/* Utilization Bars */}
          <div className="eng-panel p-4 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Belasting (I<sub>B</sub> / I<sub>n</sub>)</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatNl(results.loadUtilizationPercent, 0)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    results.isOverloaded
                      ? 'bg-red-600'
                      : results.loadUtilizationPercent > 85
                      ? 'bg-amber-500'
                      : 'bg-blue-700'
                  }`}
                  style={{ width: `${loadPercentClamped}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Benutting kabel (I<sub>Z,min</sub> / I<sub>Z</sub>)
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatNl(results.capacityUtilizationPercent, 0)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    results.isInsufficientCapacity
                      ? 'bg-red-600'
                      : results.capacityUtilizationPercent > 85
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${capPercentClamped}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Spanningsverlies (ΔU / {state.maxVoltageDropPercent}%)
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatNl(results.totalVoltageDropPercent, 2)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    results.isVoltageDropExceeded
                      ? 'bg-red-600'
                      : vdRatioClamped > 85
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${vdRatioClamped}%` }}
                />
              </div>
            </div>
          </div>

          {/* 5 Normative Validations */}
          <div className="eng-panel overflow-hidden">
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                NEN 1010:2020 Toetsing
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.validations.map((item) => (
                <div key={item.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </span>
                    <StatusBadgeText status={item.status} />
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums">
                    <span
                      className={
                        item.status === 'fail'
                          ? 'font-semibold text-red-700 dark:text-red-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {item.valueLabel}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">
                      {item.reference}
                    </span>
                  </div>
                  {item.status !== 'pass' && (
                    <p
                      className={`mt-1 text-[11px] leading-snug ${
                        item.status === 'fail'
                          ? 'text-red-700 dark:text-red-400 font-medium'
                          : item.status === 'warning'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.message}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Warnings (if any) */}
          {results.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Technische opmerkingen
              </div>
              <ul className="space-y-1 text-[11px] leading-relaxed">
                {results.warnings.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Adjacent Cross-Section Comparison */}
          <div className="eng-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Vergelijking doorsneden
              </h3>
              <span className="text-[11px] text-slate-400">Klik om te toetsen</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 font-medium">mm²</th>
                    <th className="px-2 py-2 font-medium text-right">I<sub>Z</sub> (A)</th>
                    <th className="px-2 py-2 font-medium text-right">ΔU (%)</th>
                    <th className="px-2 py-2 font-medium text-right">L<sub>max</sub></th>
                    <th className="px-3 py-2 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                  {comparisonRows.map((row) => {
                    const isSelected = Math.abs(row.section - results.selectedCrossSection) < 0.01;
                    return (
                      <tr
                        key={row.section}
                        onClick={() => handleQuickCheckSection(row.section)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-50/90 font-semibold text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="px-3 py-2">{String(row.section).replace('.', ',')}</td>
                        <td
                          className={`px-2 py-2 text-right ${
                            row.meetsCapacity ? '' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {formatNl(row.izCorrected, 1)}
                        </td>
                        <td
                          className={`px-2 py-2 text-right ${
                            row.meetsVoltageDrop ? '' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {formatNl(row.totalVoltageDropPercent, 2)}
                        </td>
                        <td
                          className={`px-2 py-2 text-right ${
                            row.meetsShortCircuit ? '' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {row.maxShortCircuitLength === null ? 'RCD' : `${row.maxShortCircuitLength}m`}
                        </td>
                        <td className="px-3 py-2 text-right font-sans">
                          {row.meetsAll ? (
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              OK
                            </span>
                          ) : (
                            <span className="text-red-600 dark:text-red-400 font-semibold">
                              Fout
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
