import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Printer,
  Trash2,
  XCircle,
} from 'lucide-react';
import { formatNl } from '../nen1010';
import type { ProjectMeta, SavedCircuit } from '../types';

interface ProjectScheduleViewProps {
  meta: ProjectMeta;
  circuits: SavedCircuit[];
  onUpdateMeta: (patch: Partial<ProjectMeta>) => void;
  onLoadCircuit: (circuit: SavedCircuit) => void;
  onDuplicateCircuit: (id: string) => void;
  onDeleteCircuit: (id: string) => void;
  onClearAll: () => void;
  onLoadExampleProject: () => void;
  onPrintSchedule: () => void;
  onNewCircuit: () => void;
}

export function ProjectScheduleView({
  meta,
  circuits,
  onUpdateMeta,
  onLoadCircuit,
  onDuplicateCircuit,
  onDeleteCircuit,
  onClearAll,
  onLoadExampleProject,
  onPrintSchedule,
  onNewCircuit,
}: ProjectScheduleViewProps) {
  const passCount = circuits.filter((c) => c.summary.overallStatus === 'pass').length;
  const warnCount = circuits.filter((c) => c.summary.overallStatus === 'warning').length;
  const failCount = circuits.filter((c) => c.summary.overallStatus === 'fail').length;

  const handleExportCsv = () => {
    const header = [
      'Groep',
      'Spanning (V)',
      'Fasen',
      'Bedrijfsstroom IB (A)',
      'Beveiliging',
      'Lengte (m)',
      'Kabeltype',
      'Doorsnede (mm2)',
      'Iz (A)',
      'Spanningsverlies (%)',
      'Lmax (m)',
      'Status',
    ];
    const rows = circuits.map((c) => [
      c.state.circuitName,
      c.state.voltage,
      c.state.phases,
      formatNl(c.summary.operatingCurrent, 2),
      `${c.state.protectionCharacteristic}${c.state.protectionCurrent}A`,
      c.state.cableLength,
      c.summary.recommendedCableType,
      String(c.summary.selectedCrossSection).replace('.', ','),
      formatNl(c.summary.correctedCapacity, 1),
      formatNl(c.summary.totalVoltageDropPercent, 2),
      c.summary.maxShortCircuitLength === null ? 'RCD' : c.summary.maxShortCircuitLength,
      c.summary.overallStatus === 'pass'
        ? 'Voldoet'
        : c.summary.overallStatus === 'warning'
        ? 'Let op'
        : 'Afgekeurd',
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(';')
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (meta.projectRef || meta.projectName || 'kabelstaat')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/gi, '-');
    a.download = `${safeName}-nen1010.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Project Metadata */}
      <section className="eng-panel p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Projectgegevens
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Worden automatisch overgenomen op alle A4-rapporten en in de CSV-kabelstaat.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={circuits.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Exporteer CSV
            </button>
            <button
              type="button"
              onClick={onPrintSchedule}
              disabled={circuits.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer className="h-3.5 w-3.5" />
              Kabelstaat afdrukken
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="eng-label" htmlFor="metaCustomer">
              Opdrachtgever / klant
            </label>
            <input
              id="metaCustomer"
              type="text"
              value={meta.customerName}
              onChange={(e) => onUpdateMeta({ customerName: e.target.value })}
              placeholder="Bijv. Jansen Vastgoed BV"
              className="eng-input"
            />
          </div>
          <div>
            <label className="eng-label" htmlFor="metaProject">
              Projectnaam
            </label>
            <input
              id="metaProject"
              type="text"
              value={meta.projectName}
              onChange={(e) => onUpdateMeta({ projectName: e.target.value })}
              placeholder="Bijv. Renovatie Bedrijfshal A"
              className="eng-input"
            />
          </div>
          <div>
            <label className="eng-label" htmlFor="metaRef">
              Projectnummer / ref.
            </label>
            <input
              id="metaRef"
              type="text"
              value={meta.projectRef}
              onChange={(e) => onUpdateMeta({ projectRef: e.target.value })}
              placeholder="Bijv. 2026-0142"
              className="eng-input font-mono"
            />
          </div>
          <div>
            <label className="eng-label" htmlFor="metaEngineer">
              Opgesteld door
            </label>
            <input
              id="metaEngineer"
              type="text"
              value={meta.engineerName}
              onChange={(e) => onUpdateMeta({ engineerName: e.target.value })}
              placeholder="Naam engineer"
              className="eng-input"
            />
          </div>
          <div>
            <label className="eng-label" htmlFor="metaDate">
              Datum
            </label>
            <input
              id="metaDate"
              type="date"
              value={meta.date}
              onChange={(e) => onUpdateMeta({ date: e.target.value })}
              className="eng-input font-mono"
            />
          </div>
        </div>
      </section>

      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="eng-panel px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Opgeslagen groepen</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {circuits.length}
          </div>
        </div>
        <div className="eng-panel px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Voldoet</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {passCount}
          </div>
        </div>
        <div className="eng-panel px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Met aandachtspunt</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
            {warnCount}
          </div>
        </div>
        <div className="eng-panel px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Afgekeurd</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-700 dark:text-red-400">
            {failCount}
          </div>
        </div>
      </div>

      {/* Circuit Schedule Table */}
      <section className="eng-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Kabelstaat ({circuits.length})
          </h3>
          <div className="flex items-center gap-3">
            {circuits.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
              >
                Dossier leegmaken
              </button>
            )}
            <button
              type="button"
              onClick={onNewCircuit}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Nieuwe groep
            </button>
          </div>
        </div>

        {circuits.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <FolderOpen className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Nog geen groepen opgeslagen in dit dossier
            </h4>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              Bereken een kabel op het tabblad Berekening en klik op &ldquo;Opslaan in dossier&rdquo;, of laad een voorbeeldproject om de volledige kabelstaat te bekijken.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onNewCircuit}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Naar calculator
              </button>
              <button
                type="button"
                onClick={onLoadExampleProject}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Voorbeeldproject laden
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Groep</th>
                  <th className="px-3 py-3 font-medium">Spanning</th>
                  <th className="px-3 py-3 font-medium text-right">I<sub>B</sub> (A)</th>
                  <th className="px-3 py-3 font-medium">Beveiliging</th>
                  <th className="px-3 py-3 font-medium text-right">Lengte</th>
                  <th className="px-3 py-3 font-medium">Kabeltype</th>
                  <th className="px-3 py-3 font-medium text-right">I<sub>Z</sub> (A)</th>
                  <th className="px-3 py-3 font-medium text-right">ΔU (%)</th>
                  <th className="px-3 py-3 font-medium text-right">L<sub>max</sub></th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Acties</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {circuits.map((c) => (
                  <tr
                    key={c.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {c.state.circuitName || 'Naamloze groep'}
                      {c.state.sizingMode === 'manual' && (
                        <span className="ml-2 text-[11px] font-normal text-slate-500">
                          (controle)
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-slate-600 tabular-nums dark:text-slate-300">
                      {c.state.voltage} V · {c.state.phases}F
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {formatNl(c.summary.operatingCurrent, 1)}
                    </td>
                    <td className="px-3 py-3 font-mono tabular-nums">
                      {c.state.protectionCharacteristic}
                      {c.state.protectionCurrent} A
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {c.state.cableLength} m
                    </td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {c.summary.recommendedCableType}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {formatNl(c.summary.correctedCapacity, 1)}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono tabular-nums ${
                        c.summary.totalVoltageDropPercent > c.state.maxVoltageDropPercent
                          ? 'font-semibold text-red-700 dark:text-red-400'
                          : ''
                      }`}
                    >
                      {formatNl(c.summary.totalVoltageDropPercent, 2)}%
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {c.summary.maxShortCircuitLength === null
                        ? 'RCD'
                        : `${c.summary.maxShortCircuitLength} m`}
                    </td>
                    <td className="px-3 py-3">
                      {c.summary.overallStatus === 'pass' ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          OK
                        </span>
                      ) : c.summary.overallStatus === 'warning' ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Let op
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-400">
                          <XCircle className="h-3.5 w-3.5" />
                          Fout
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onLoadCircuit(c)}
                          className="rounded px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
                        >
                          Openen
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateCircuit(c.id)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          title="Dupliceren"
                          aria-label="Dupliceren"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCircuit(c.id)}
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                          title="Verwijderen"
                          aria-label="Verwijderen"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
