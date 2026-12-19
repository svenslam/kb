import { useState } from 'react';
import {
  GROUPING_GROUND_DIRECT,
  GROUPING_GROUND_DUCT,
  GROUPING_LADDER,
  GROUPING_STANDARD,
  GROUPING_TRAY_PERF,
  SHORT_CIRCUIT_TABLES_53F,
  SOIL_RESISTIVITY_CORRECTION,
  TEMP_CORRECTION_AIR,
  TEMP_CORRECTION_GROUND,
  THERMAL_K_FACTOR,
  type RefMethodKey,
} from '../constants';
import { formatNl, getCapacityTable, getInstallationMethod } from '../nen1010';
import type { CalculationState, Result } from '../types';

interface ReferenceTablesViewProps {
  state: CalculationState;
  results: Result;
}

type TableTab = 'capacity' | 'corrections' | 'grouping' | 'shortcircuit';

const REF_COLS: RefMethodKey[] = ['A1', 'A2', 'B1', 'B2', 'C', 'D1', 'D2', 'E'];

export function ReferenceTablesView({ state, results }: ReferenceTablesViewProps) {
  const [tab, setTab] = useState<TableTab>('capacity');
  const method = getInstallationMethod(state.installationMethod);
  const { table, tableName, sections } = getCapacityTable(state);

  const scCharKey = state.protectionCharacteristic === 'gL' ? 'gG' : state.protectionCharacteristic;
  const scTable = SHORT_CIRCUIT_TABLES_53F[scCharKey] || SHORT_CIRCUIT_TABLES_53F.B;
  const scRatings = Object.keys(scTable).map(Number).sort((a, b) => a - b);
  const scSections = [1.5, 2.5, 4, 6, 10, 16, 25];

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            NEN 1010:2020 Normtabellen
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            De actieve waarde uit uw huidige berekening ({results.selectedCrossSection} mm² ·{' '}
            {state.conductorMaterial} · {state.insulationType} · methode {method.code}) is gemarkeerd.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              ['capacity', 'Stroombelastbaarheid'],
              ['corrections', 'Temp. & bodem'],
              ['grouping', 'Groepering'],
              ['shortcircuit', 'Tabel 53.F & k'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'capacity' && (
        <section className="eng-panel overflow-hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {tableName} — {state.insulationType} ({state.insulationType === 'PVC' ? '70 °C' : '90 °C'}),{' '}
              {state.phases === 1 ? '2 belaste aders' : '3 belaste aders'}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Referentie: 30 °C lucht / 20 °C grond (2,5 K·m/W) · Eenheid: Ampère (A)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Doorsnede (mm²)</th>
                  {REF_COLS.map((col) => (
                    <th
                      key={col}
                      className={`px-3 py-2.5 text-right font-mono font-semibold ${
                        method.refMethod === col
                          ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
                          : ''
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                {sections.map((sec) => {
                  const activeRow = sec === results.selectedCrossSection;
                  return (
                    <tr
                      key={sec}
                      className={activeRow ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}
                    >
                      <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                        {String(sec).replace('.', ',')}
                      </td>
                      {REF_COLS.map((col) => {
                        const isCellActive = activeRow && method.refMethod === col;
                        return (
                          <td
                            key={col}
                            className={`px-3 py-2.5 text-right ${
                              isCellActive
                                ? 'bg-blue-700 font-bold text-white'
                                : method.refMethod === col
                                ? 'bg-blue-50/60 font-medium text-blue-900 dark:bg-blue-950/30 dark:text-blue-200'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {formatNl(table[sec]?.[col] ?? 0, 1)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'corrections' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <section className="eng-panel overflow-hidden">
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Tabel 52.B.14 — Luchttemperatuur
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Ref. 30 °C</p>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Temp (°C)</th>
                  <th className="px-3 py-2 text-right font-medium">PVC</th>
                  <th className="px-4 py-2 text-right font-medium">XLPE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                {Object.keys(TEMP_CORRECTION_AIR.PVC)
                  .map(Number)
                  .map((t) => {
                    const active =
                      method.environment === 'air' && state.ambientTemperature === t;
                    return (
                      <tr
                        key={t}
                        className={active ? 'bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950/40 dark:text-blue-200' : ''}
                      >
                        <td className="px-4 py-2">{t} °C</td>
                        <td className="px-3 py-2 text-right">
                          {formatNl(TEMP_CORRECTION_AIR.PVC[t], 2)}
                        </td>
                        <td className="px-4 py-2 text-right">
                          {formatNl(TEMP_CORRECTION_AIR.XLPE[t], 2)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </section>

          <section className="eng-panel overflow-hidden">
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Tabel 52.B.15 — Grondtemperatuur
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Ref. 20 °C (D1 / D2)</p>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Temp (°C)</th>
                  <th className="px-3 py-2 text-right font-medium">PVC</th>
                  <th className="px-4 py-2 text-right font-medium">XLPE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                {Object.keys(TEMP_CORRECTION_GROUND.PVC)
                  .map(Number)
                  .map((t) => {
                    const active =
                      method.environment === 'ground' && state.ambientTemperature === t;
                    return (
                      <tr
                        key={t}
                        className={active ? 'bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950/40 dark:text-blue-200' : ''}
                      >
                        <td className="px-4 py-2">{t} °C</td>
                        <td className="px-3 py-2 text-right">
                          {formatNl(TEMP_CORRECTION_GROUND.PVC[t], 2)}
                        </td>
                        <td className="px-4 py-2 text-right">
                          {formatNl(TEMP_CORRECTION_GROUND.XLPE[t], 2)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </section>

          <section className="eng-panel overflow-hidden">
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Tabel 52.B.16 — Bodemweerstand
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Ref. 2,5 K·m/W</p>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Weerstand (K·m/W)</th>
                  <th className="px-4 py-2 text-right font-medium">Factor k<sub>b</sub></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                {Object.keys(SOIL_RESISTIVITY_CORRECTION)
                  .map(Number)
                  .map((r) => {
                    const active =
                      method.environment === 'ground' && state.soilThermalResistivity === r;
                    return (
                      <tr
                        key={r}
                        className={active ? 'bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950/40 dark:text-blue-200' : ''}
                      >
                        <td className="px-4 py-2">{formatNl(r, 1)}</td>
                        <td className="px-4 py-2 text-right">
                          {formatNl(SOIL_RESISTIVITY_CORRECTION[r], 2)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {tab === 'grouping' && (
        <section className="eng-panel overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reductiefactoren voor groepering — NEN 1010:2020 Bijlage 52.B
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Actieve tabel voor huidige aanlegmethode: <strong>{method.groupingTableName}</strong>
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">Aantal circuits</th>
                  <th className="px-3 py-2.5 text-right font-medium">52.B.17 (Lucht / bundel)</th>
                  <th className="px-3 py-2.5 text-right font-medium">52.B.18 (Direct grond D2)</th>
                  <th className="px-3 py-2.5 text-right font-medium">52.B.19 (Buis grond D1)</th>
                  <th className="px-3 py-2.5 text-right font-medium">52.B.20 (Geperf. goot)</th>
                  <th className="px-4 py-2.5 text-right font-medium">52.B.21 (Kabelladder)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20].map((n) => {
                  const active = state.numberOfGroupedCables === n;
                  return (
                    <tr
                      key={n}
                      className={active ? 'bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950/40 dark:text-blue-200' : ''}
                    >
                      <td className="px-4 py-2.5">{n}</td>
                      <td className="px-3 py-2.5 text-right">
                        {GROUPING_STANDARD[n] ? formatNl(GROUPING_STANDARD[n], 2) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {GROUPING_GROUND_DIRECT[n] ? formatNl(GROUPING_GROUND_DIRECT[n], 2) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {GROUPING_GROUND_DUCT[n] ? formatNl(GROUPING_GROUND_DUCT[n], 2) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {GROUPING_TRAY_PERF[n] ? formatNl(GROUPING_TRAY_PERF[n], 2) : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {GROUPING_LADDER[n] ? formatNl(GROUPING_LADDER[n], 2) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'shortcircuit' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
          <section className="eng-panel overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Tabel 53.F — Maximale kabellengte (m) karakteristiek {scCharKey}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                TN-stelsel, 230 V, koper, PVC, uitschakeltijd 0,4 s (bij XLPE/Al/5 s/Z_bron &gt; 0 wordt analytisch gerekend).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-medium">I<sub>n</sub> (A)</th>
                    {scSections.map((s) => (
                      <th key={s} className="px-3 py-2.5 text-right font-mono font-medium">
                        {String(s).replace('.', ',')} mm²
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                  {scRatings.map((rating) => {
                    const activeRow = rating === state.protectionCurrent;
                    return (
                      <tr
                        key={rating}
                        className={activeRow ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}
                      >
                        <td className="px-4 py-2.5 font-semibold">{rating} A</td>
                        {scSections.map((s) => {
                          const val = scTable[rating]?.[s];
                          const isCell = activeRow && s === results.selectedCrossSection;
                          return (
                            <td
                              key={s}
                              className={`px-3 py-2.5 text-right ${
                                isCell ? 'bg-blue-700 font-bold text-white' : ''
                              }`}
                            >
                              {val !== undefined ? `${val} m` : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="eng-panel overflow-hidden self-start">
            <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Tabel 43.1 — Materiaalfactor k
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Voor geleiders ≤ 300 mm² (S ≥ I·√t / k)
              </p>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">Geleider</th>
                  <th className="px-3 py-2.5 text-right font-medium">PVC (70 °C)</th>
                  <th className="px-4 py-2.5 text-right font-medium">XLPE (90 °C)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                {(['Cu', 'Al'] as const).map((mat) => (
                  <tr key={mat}>
                    <td className="px-4 py-3 font-sans font-semibold">
                      {mat === 'Cu' ? 'Koper (Cu)' : 'Aluminium (Al)'}
                    </td>
                    <td
                      className={`px-3 py-3 text-right ${
                        state.conductorMaterial === mat && state.insulationType === 'PVC'
                          ? 'bg-blue-700 font-bold text-white'
                          : ''
                      }`}
                    >
                      {THERMAL_K_FACTOR[mat].PVC}
                    </td>
                    <td
                      className={`px-4 py-3 text-right ${
                        state.conductorMaterial === mat && state.insulationType === 'XLPE'
                          ? 'bg-blue-700 font-bold text-white'
                          : ''
                      }`}
                    >
                      {THERMAL_K_FACTOR[mat].XLPE}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </div>
  );
}
