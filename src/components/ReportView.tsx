import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Printer,
  XCircle,
} from 'lucide-react';
import { formatNl, getInstallationMethod } from '../nen1010';
import type { CalculationState, ProjectMeta, Result, SavedCircuit } from '../types';

interface ReportViewProps {
  mode: 'single' | 'schedule';
  state: CalculationState;
  results: Result;
  meta: ProjectMeta;
  circuits: SavedCircuit[];
  onUpdateMeta: (patch: Partial<ProjectMeta>) => void;
  onChangeMode: (mode: 'single' | 'schedule') => void;
  onBack: () => void;
}

export function ReportView({
  mode,
  state,
  results,
  meta,
  circuits,
  onUpdateMeta,
  onChangeMode,
  onBack,
}: ReportViewProps) {
  const [showFormulas, setShowFormulas] = useState(true);
  const method = getInstallationMethod(state.installationMethod);

  const formattedDate = meta.date
    ? new Date(meta.date + 'T00:00:00').toLocaleDateString('nl-NL')
    : new Date().toLocaleDateString('nl-NL');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-6 sm:px-6 print:max-w-none print:p-0 print:m-0">
      {/* Screen-only toolbar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Terug
          </button>

          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onChangeMode('single')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'single'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Rekenrapport (1 A4)
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('schedule')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'schedule'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Kabelstaat ({circuits.length})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {mode === 'single' && (
            <button
              type="button"
              onClick={() => setShowFormulas((v) => !v)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {showFormulas ? 'Formules verbergen' : 'Formules tonen'}
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Printer className="h-4 w-4" />
            Afdrukken / PDF (A4)
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <article className="print-only-root mx-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8 print:rounded-none print:border-none print:p-0 print:shadow-none print:text-black">
        {/* Letterhead */}
        <header className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-3 print:border-black print:pb-2">
          <div>
            <div className="text-xl font-extrabold tracking-tight text-blue-800 print:text-black">
              FACTA
            </div>
            <div className="-mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 print:text-black">
              elektrotechniek
            </div>
            <div className="mt-1 text-[11px] text-slate-600 print:text-black">
              Uitgeest, Nederland
            </div>
          </div>

          <div className="text-right">
            <h1 className="text-sm font-bold text-slate-900 print:text-black">
              {mode === 'single'
                ? 'Kabelberekeningsrapport'
                : 'Projectkabelstaat'}
            </h1>
            <div className="mt-0.5 font-mono text-[10px] text-slate-600 print:text-black">
              Norm: NEN 1010:2020 · Datum: {formattedDate}
            </div>
            {meta.projectRef && (
              <div className="font-mono text-[10px] font-semibold text-slate-800 print:text-black">
                Ref.: {meta.projectRef}
              </div>
            )}
          </div>
        </header>

        {/* Project / Client Meta Strip */}
        <section className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 border-b border-slate-200 pb-3 text-[11px] sm:grid-cols-4 print:mt-2 print:border-black/30 print:pb-2">
          <div>
            <label className="block text-[9px] font-semibold uppercase tracking-wide text-slate-500 print:text-black">
              Klantnaam
            </label>
            <input
              type="text"
              value={meta.customerName}
              onChange={(e) => onUpdateMeta({ customerName: e.target.value })}
              placeholder="Klant invullen..."
              className="w-full border-b border-slate-200 bg-transparent py-0.5 text-[11px] font-semibold text-slate-900 outline-none focus:border-blue-700 print:border-none print:p-0 print:text-black"
            />
          </div>
          <div>
            <label className="block text-[9px] font-semibold uppercase tracking-wide text-slate-500 print:text-black">
              Projectnaam
            </label>
            <input
              type="text"
              value={meta.projectName}
              onChange={(e) => onUpdateMeta({ projectName: e.target.value })}
              placeholder="Project invullen..."
              className="w-full border-b border-slate-200 bg-transparent py-0.5 text-[11px] font-semibold text-slate-900 outline-none focus:border-blue-700 print:border-none print:p-0 print:text-black"
            />
          </div>
          <div>
            <label className="block text-[9px] font-semibold uppercase tracking-wide text-slate-500 print:text-black">
              Projectreferentie
            </label>
            <input
              type="text"
              value={meta.projectRef}
              onChange={(e) => onUpdateMeta({ projectRef: e.target.value })}
              placeholder="Referentie..."
              className="w-full border-b border-slate-200 bg-transparent py-0.5 font-mono text-[11px] font-semibold text-slate-900 outline-none focus:border-blue-700 print:border-none print:p-0 print:text-black"
            />
          </div>
          <div>
            <label className="block text-[9px] font-semibold uppercase tracking-wide text-slate-500 print:text-black">
              Opgesteld door
            </label>
            <input
              type="text"
              value={meta.engineerName}
              onChange={(e) => onUpdateMeta({ engineerName: e.target.value })}
              placeholder="Naam..."
              className="w-full border-b border-slate-200 bg-transparent py-0.5 text-[11px] font-semibold text-slate-900 outline-none focus:border-blue-700 print:border-none print:p-0 print:text-black"
            />
          </div>
        </section>

        {mode === 'single' ? (
          <div className="mt-3 space-y-3 print:mt-2.5 print:space-y-2">
            {/* Hero Result Banner */}
            <section className="print-no-break flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 print:rounded print:border-black print:bg-white print:py-2.5">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-600 print:text-black">
                  {results.isManualMode
                    ? 'Gecontroleerde Aderdoorsnede (bestaande kabel)'
                    : 'Geadviseerde Aderdoorsnede'}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold leading-none text-slate-900 tabular-nums print:text-3xl print:text-black">
                    {String(results.selectedCrossSection).replace('.', ',')} mm²
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-700 print:text-black">
                    {results.recommendedCableType}
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-slate-600 print:text-black">
                  Groep: <strong>{state.circuitName || '—'}</strong>
                  <span className="mx-1.5">·</span>
                  {state.conductorMaterial === 'Cu' ? 'Koper (Cu)' : 'Aluminium (Al)'}
                  <span className="mx-1.5">·</span>
                  {state.insulationType} ({state.insulationType === 'PVC' ? '70 °C' : '90 °C'})
                  <span className="mx-1.5">·</span>
                  PE: {String(results.peCrossSection).replace('.', ',')} mm²
                </div>
              </div>

              <div className="text-right">
                <div
                  className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                    results.overallStatus === 'pass'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-800 print:border-black print:bg-white print:text-black'
                      : results.overallStatus === 'warning'
                      ? 'border-amber-700 bg-amber-50 text-amber-800 print:border-black print:bg-white print:text-black'
                      : 'border-red-700 bg-red-50 text-red-800 print:border-2 print:border-black print:bg-white print:text-black'
                  }`}
                >
                  {results.overallStatus === 'pass' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : results.overallStatus === 'warning' ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  {results.overallStatus === 'pass'
                    ? 'Voldoet'
                    : results.overallStatus === 'warning'
                    ? 'Let op'
                    : 'Afgekeurd'}
                </div>

                {(results.isVoltageDropExceeded ||
                  results.isOverloaded ||
                  results.isInsufficientCapacity ||
                  results.isShortCircuitExceeded ||
                  results.isThermalExceeded) && (
                  <div className="mt-1 space-y-0.5 text-[10px] font-bold text-red-700 print:text-black print:underline">
                    {results.isVoltageDropExceeded && (
                      <div>
                        Spanningsverlies overschreden ({formatNl(results.totalVoltageDropPercent, 2)}% &gt; {state.maxVoltageDropPercent}%)
                      </div>
                    )}
                    {results.isInsufficientCapacity && (
                      <div>
                        Stroombelastbaarheid te laag ({formatNl(results.correctedCapacity, 1)} A &lt; {formatNl(results.minRequiredCapacity, 1)} A)
                      </div>
                    )}
                    {results.isOverloaded && (
                      <div>
                        Overbelast ({formatNl(results.operatingCurrent, 2)} A &gt; {state.protectionCurrent} A)
                      </div>
                    )}
                    {results.isShortCircuitExceeded && (
                      <div>
                        Kabellengte overschreden ({state.cableLength} m &gt; {results.maxShortCircuitLength} m)
                      </div>
                    )}
                    {results.isThermalExceeded && (
                      <div>
                        Thermische kortsluitvastheid onvoldoende
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Input Parameters Grid (compact 2-column table) */}
            <section className="print-no-break grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2 print:gap-3">
              <div>
                <h2 className="mb-1 border-b border-slate-300 pb-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 print:border-black print:text-black">
                  Elektrische gegevens en beveiliging
                </h2>
                <table className="w-full text-[11px] print:text-[10px]">
                  <tbody className="divide-y divide-slate-100 print:divide-black/15">
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Vermogen / invoer</td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {state.inputMode === 'power'
                          ? `${formatNl(state.powerInWatts, 0)} W`
                          : `${formatNl(state.currentInAmps, 1)} A`}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Spanning / fasen / cos φ</td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {state.voltage} V / {state.phases}F / {formatNl(state.cosPhi, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Bedrijfsstroom (I<sub>B</sub>)</td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {formatNl(results.operatingCurrent, 2)} A
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Beveiliging (I<sub>n</sub> / kar.)</td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {state.protectionType === 'automaat' ? 'MCB' : 'Smeltpatroon'}{' '}
                        {state.protectionCharacteristic}
                        {state.protectionCurrent} A ({state.disconnectionTime} s)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Stelsel / aardlek (RCD)</td>
                      <td className="py-1 text-right font-mono font-semibold">
                        {state.earthingSystem}-stelsel /{' '}
                        {state.hasRCD ? `${state.rcdSensitivityMa} mA` : 'Geen RCD'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h2 className="mb-1 border-b border-slate-300 pb-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 print:border-black print:text-black">
                  Aanlegomstandigheden en correctiefactoren
                </h2>
                <table className="w-full text-[11px] print:text-[10px]">
                  <tbody className="divide-y divide-slate-100 print:divide-black/15">
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Installatiemethode</td>
                      <td className="py-1 text-right font-semibold">{method.shortLabel}</td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Kabellengte / aderaantal</td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {state.cableLength} m / {state.numberOfCores || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">
                        {method.environment === 'ground' ? 'Grondtemp.' : 'Omgevingstemp.'} / k<sub>t</sub>
                      </td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {state.ambientTemperature} °C / {formatNl(results.correctionFactorTemp, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">Groepering / k<sub>g</sub></td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {state.numberOfGroupedCables} kabels / {formatNl(results.correctionFactorGrouping, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 print:text-black">
                        {method.environment === 'ground'
                          ? <>Bodemweerstand / k<sub>tot</sub></>
                          : 'Totale reductiefactor'}
                      </td>
                      <td className="py-1 text-right font-mono font-semibold tabular-nums">
                        {method.environment === 'ground'
                          ? `${formatNl(state.soilThermalResistivity, 1)} K·m/W / `
                          : ''}
                        {formatNl(results.totalCorrectionFactor, 2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Formula Breakdown (toggleable on screen, always shown on print) */}
            <section
              className={`print-no-break rounded-lg border border-slate-200 bg-slate-50/70 p-3 print:block print:rounded print:border-black/40 print:bg-white print:p-2 ${
                showFormulas ? 'block' : 'hidden'
              }`}
            >
              <h2 className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 print:text-black">
                Rekenonderbouwing (NEN 1010:2020)
              </h2>
              <div className="grid grid-cols-1 gap-2 font-mono text-[10px] leading-relaxed text-slate-800 sm:grid-cols-2 print:grid-cols-2 print:text-[9px] print:text-black">
                <div>
                  <div>
                    <strong>I<sub>Z,min</sub></strong> = I₂ / 1,45 = ({formatNl(results.i2Factor, 2)} ×{' '}
                    {state.protectionCurrent}) / 1,45 ={' '}
                    <strong>{formatNl(results.minRequiredCapacity, 2)} A</strong>
                  </div>
                  <div>
                    <strong>I<sub>Z</sub></strong> = I<sub>tab</sub> × k<sub>t</sub> × k<sub>g</sub>
                    {method.environment === 'ground' ? <> × k<sub>b</sub></> : ''} ={' '}
                    {formatNl(results.tableCapacity, 1)} × {formatNl(results.totalCorrectionFactor, 2)} ={' '}
                    <strong>{formatNl(results.correctedCapacity, 1)} A</strong>
                  </div>
                </div>
                <div>
                  <div>
                    <strong>ΔU</strong> = b · I<sub>B</sub> · L · (ρ/S·cosφ + x·sinφ) ={' '}
                    <strong>
                      {formatNl(results.voltageDrop, 2)} V ({formatNl(results.voltageDropPercent, 2)}%)
                    </strong>
                    {state.upstreamVoltageDropPercent > 0
                      ? ` · tot. ${formatNl(results.totalVoltageDropPercent, 2)}%`
                      : ''}
                  </div>
                  <div>
                    <strong>ρ<sub>bedrijf</sub></strong> = {formatNl(results.resistivityOperating, 4)}{' '}
                    Ω·mm²/m · <strong>k</strong> = {results.thermalKFactor} ·{' '}
                    <strong>Z<sub>s,max</sub></strong> = {formatNl(results.maxPermissibleZs, 2)} Ω
                  </div>
                </div>
              </div>
            </section>

            {/* 5-point Validation Table */}
            <section className="print-no-break">
              <h2 className="mb-1 border-b border-slate-300 pb-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 print:border-black print:text-black">
                Validatie-overzicht
              </h2>
              <table className="w-full text-[11px] print:text-[10px]">
                <thead className="bg-slate-50 text-left text-[10px] text-slate-600 print:border-b print:border-black print:bg-white print:text-black">
                  <tr>
                    <th className="px-2 py-1.5 font-semibold">Controlepunt</th>
                    <th className="px-2 py-1.5 font-semibold">Waarde</th>
                    <th className="px-2 py-1.5 font-semibold">Eis</th>
                    <th className="px-2 py-1.5 font-semibold">Norm</th>
                    <th className="px-2 py-1.5 text-right font-semibold">Oordeel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-black/20">
                  {results.validations.map((v) => (
                    <tr
                      key={v.id}
                      className={
                        v.status === 'fail'
                          ? 'bg-red-50/70 print:bg-white'
                          : ''
                      }
                    >
                      <td className="px-2 py-1.5 font-semibold text-slate-900 print:text-black">
                        {v.title}
                      </td>
                      <td
                        className={`px-2 py-1.5 font-mono tabular-nums ${
                          v.status === 'fail'
                            ? 'font-bold text-red-700 print:text-black print:underline'
                            : 'text-slate-800 print:text-black'
                        }`}
                      >
                        {v.valueLabel}
                      </td>
                      <td className="px-2 py-1.5 font-mono text-slate-600 print:text-black">
                        {v.requirementLabel}
                      </td>
                      <td className="px-2 py-1.5 font-mono text-[10px] text-slate-500 print:text-black">
                        {v.reference}
                      </td>
                      <td
                        className={`px-2 py-1.5 text-right font-bold uppercase ${
                          v.status === 'pass'
                            ? 'text-emerald-700 print:text-black'
                            : v.status === 'warning'
                            ? 'text-amber-700 print:text-black'
                            : v.status === 'fail'
                            ? 'text-red-700 print:text-black print:underline'
                            : 'text-slate-400 print:text-black'
                        }`}
                      >
                        {v.status === 'pass'
                          ? 'Voldoet'
                          : v.status === 'warning'
                          ? 'Let op'
                          : v.status === 'fail'
                          ? 'Afgekeurd'
                          : 'N.v.t.'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Normative References Strip */}
            <section className="print-no-break grid grid-cols-2 gap-2 text-[10px] sm:grid-cols-4 print:grid-cols-4 print:text-[9px]">
              <div className="rounded border border-slate-200 px-2.5 py-1.5 print:border-black/40">
                <div className="text-[8px] uppercase text-slate-500 print:text-black">Stroomtabel</div>
                <div className="font-semibold">{results.references.capacity}</div>
              </div>
              <div className="rounded border border-slate-200 px-2.5 py-1.5 print:border-black/40">
                <div className="text-[8px] uppercase text-slate-500 print:text-black">Temp. correctie</div>
                <div className="font-semibold">{results.references.kTemp}</div>
              </div>
              <div className="rounded border border-slate-200 px-2.5 py-1.5 print:border-black/40">
                <div className="text-[8px] uppercase text-slate-500 print:text-black">Groepering</div>
                <div className="font-semibold">{results.references.kGroup}</div>
              </div>
              <div className="rounded border border-slate-200 px-2.5 py-1.5 print:border-black/40">
                <div className="text-[8px] uppercase text-slate-500 print:text-black">Kortsluiting</div>
                <div className="font-semibold">{results.references.shortCircuit}</div>
              </div>
            </section>

            {/* Disclaimer + Signature */}
            <footer className="print-no-break grid grid-cols-1 gap-4 border-t border-slate-300 pt-3 sm:grid-cols-[1fr_200px] print:grid-cols-[1fr_180px] print:border-black print:pt-2">
              <p className="text-[10px] italic leading-relaxed text-slate-600 print:text-[9px] print:text-black">
                Alle berekeningen zijn uitgevoerd conform NEN 1010:2020. De resultaten zijn
                gebaseerd op een {state.earthingSystem}-stelsel bij een nominale spanning van
                230V/400V. Controleer bij complexe netten of afwijkende kabeltypen altijd de
                gegevens van de kabelfabrikant en de feitelijke gemeten lusimpedantie.
              </p>
              <div className="flex flex-col justify-end">
                <div className="text-[9px] font-semibold uppercase tracking-wide text-slate-500 print:text-black">
                  Handtekening
                </div>
                <div className="h-7 border-b border-slate-900 print:border-black" />
                <div className="mt-1 text-[9px] text-slate-500 print:text-black">
                  Datum: {formattedDate}
                </div>
              </div>
            </footer>
          </div>
        ) : (
          /* Schedule Print Sheet */
          <div className="mt-3 space-y-3">
            {circuits.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Nog geen groepen opgeslagen in het projectdossier.
              </p>
            ) : (
              <table className="w-full text-left text-[10px] print:text-[9px]">
                <thead className="border-b border-slate-900 bg-slate-50 print:border-black print:bg-white">
                  <tr>
                    <th className="px-2 py-1.5 font-semibold">Groep</th>
                    <th className="px-1.5 py-1.5 font-semibold">Net</th>
                    <th className="px-1.5 py-1.5 text-right font-semibold">I<sub>B</sub></th>
                    <th className="px-1.5 py-1.5 font-semibold">Beveil.</th>
                    <th className="px-1.5 py-1.5 text-right font-semibold">L</th>
                    <th className="px-1.5 py-1.5 font-semibold">Kabeltype</th>
                    <th className="px-1.5 py-1.5 text-right font-semibold">I<sub>Z</sub></th>
                    <th className="px-1.5 py-1.5 text-right font-semibold">ΔU%</th>
                    <th className="px-1.5 py-1.5 text-right font-semibold">L<sub>max</sub></th>
                    <th className="px-2 py-1.5 text-right font-semibold">Oordeel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono tabular-nums print:divide-black/20">
                  {circuits.map((c) => (
                    <tr key={c.id} className="print-no-break">
                      <td className="px-2 py-1.5 font-sans font-semibold">
                        {c.state.circuitName || '—'}
                      </td>
                      <td className="px-1.5 py-1.5">
                        {c.state.voltage}V/{c.state.phases}F
                      </td>
                      <td className="px-1.5 py-1.5 text-right">
                        {formatNl(c.summary.operatingCurrent, 1)} A
                      </td>
                      <td className="px-1.5 py-1.5">
                        {c.state.protectionCharacteristic}
                        {c.state.protectionCurrent}A
                      </td>
                      <td className="px-1.5 py-1.5 text-right">{c.state.cableLength} m</td>
                      <td className="px-1.5 py-1.5 font-semibold">
                        {c.summary.recommendedCableType}
                      </td>
                      <td className="px-1.5 py-1.5 text-right">
                        {formatNl(c.summary.correctedCapacity, 1)} A
                      </td>
                      <td
                        className={`px-1.5 py-1.5 text-right ${
                          c.summary.totalVoltageDropPercent > c.state.maxVoltageDropPercent
                            ? 'font-bold text-red-700 print:text-black print:underline'
                            : ''
                        }`}
                      >
                        {formatNl(c.summary.totalVoltageDropPercent, 2)}%
                      </td>
                      <td className="px-1.5 py-1.5 text-right">
                        {c.summary.maxShortCircuitLength === null
                          ? 'RCD'
                          : `${c.summary.maxShortCircuitLength}m`}
                      </td>
                      <td className="px-2 py-1.5 text-right font-sans font-bold uppercase">
                        {c.summary.overallStatus === 'pass'
                          ? 'OK'
                          : c.summary.overallStatus === 'warning'
                          ? 'Let op'
                          : 'Fout'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <footer className="print-no-break flex items-end justify-between border-t border-slate-300 pt-3 print:border-black">
              <p className="max-w-lg text-[9px] italic text-slate-600 print:text-black">
                Alle berekeningen zijn uitgevoerd conform NEN 1010:2020. De resultaten zijn
                gebaseerd op een {state.earthingSystem}-stelsel bij een nominale spanning van
                230V/400V.
              </p>
              <div className="w-44">
                <div className="text-[9px] uppercase text-slate-500 print:text-black">
                  Handtekening
                </div>
                <div className="h-6 border-b border-slate-900 print:border-black" />
              </div>
            </footer>
          </div>
        )}
      </article>
    </div>
  );
}
