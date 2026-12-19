/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Moon, Printer, Sun } from 'lucide-react';
import { CalculatorView } from './components/CalculatorView';
import { ProjectScheduleView } from './components/ProjectScheduleView';
import { ReferenceTablesView } from './components/ReferenceTablesView';
import { ReportView } from './components/ReportView';
import { CIRCUIT_PRESETS } from './constants';
import { DEFAULT_CALCULATION_STATE, calculateCable } from './nen1010';
import type { CalculationState, ProjectMeta, SavedCircuit } from './types';

type ActiveView = 'calculator' | 'project' | 'tables' | 'report';

const STORAGE_KEYS = {
  circuits: 'kb_nen1010_circuits_v2',
  meta: 'kb_nen1010_meta_v2',
  theme: 'kb_nen1010_theme',
};

function getInitialMeta(): ProjectMeta {
  const today = new Date().toISOString().slice(0, 10);
  const fallback: ProjectMeta = {
    projectName: '',
    customerName: '',
    projectRef: '',
    engineerName: '',
    location: 'Uitgeest, Nederland',
    date: today,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.meta);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function getInitialCircuits(): SavedCircuit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.circuits);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildSavedCircuit(state: CalculationState): SavedCircuit {
  const res = calculateCable(state);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    state: { ...state },
    summary: {
      selectedCrossSection: res.selectedCrossSection,
      recommendedCableType: res.recommendedCableType,
      operatingCurrent: res.operatingCurrent,
      correctedCapacity: res.correctedCapacity,
      voltageDropPercent: res.voltageDropPercent,
      totalVoltageDropPercent: res.totalVoltageDropPercent,
      maxShortCircuitLength: res.maxShortCircuitLength,
      overallStatus: res.overallStatus,
    },
  };
}

export default function App() {
  const [view, setView] = useState<ActiveView>('calculator');
  const [reportMode, setReportMode] = useState<'single' | 'schedule'>('single');
  const [state, setState] = useState<CalculationState>(DEFAULT_CALCULATION_STATE);
  const [meta, setMeta] = useState<ProjectMeta>(getInitialMeta);
  const [circuits, setCircuits] = useState<SavedCircuit[]>(getInitialCircuits);
  const [toast, setToast] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.meta, JSON.stringify(meta));
    } catch {
      // ignore
    }
  }, [meta]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.circuits, JSON.stringify(circuits));
    } catch {
      // ignore
    }
  }, [circuits]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const results = useMemo(() => calculateCable(state), [state]);

  const updateState = (patch: Partial<CalculationState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const updateMeta = (patch: Partial<ProjectMeta>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setState({ ...DEFAULT_CALCULATION_STATE });
    setToast('Standaardwaarden hersteld');
  };

  const handleSaveToProject = () => {
    const entry = buildSavedCircuit(state);
    setCircuits((prev) => [entry, ...prev]);
    setToast(`Opgeslagen in dossier: ${state.circuitName || 'Naamloze groep'}`);
  };

  const handleLoadCircuit = (circuit: SavedCircuit) => {
    setState({ ...DEFAULT_CALCULATION_STATE, ...circuit.state });
    setView('calculator');
    setToast(`Groep geladen: ${circuit.state.circuitName || 'Naamloze groep'}`);
  };

  const handleDuplicateCircuit = (id: string) => {
    const original = circuits.find((c) => c.id === id);
    if (!original) return;
    const copyState = {
      ...original.state,
      circuitName: `${original.state.circuitName} (kopie)`,
    };
    setCircuits((prev) => [buildSavedCircuit(copyState), ...prev]);
    setToast('Groep gedupliceerd');
  };

  const handleDeleteCircuit = (id: string) => {
    setCircuits((prev) => prev.filter((c) => c.id !== id));
    setToast('Groep verwijderd');
  };

  const handleClearAll = () => {
    setCircuits([]);
    setToast('Projectdossier leeggemaakt');
  };

  const handleLoadExampleProject = () => {
    const sampleMeta: ProjectMeta = {
      ...meta,
      customerName: meta.customerName || 'Voorbeeldbedrijf BV',
      projectName: meta.projectName || 'Installatie Kantoor & Werkplaats',
      projectRef: meta.projectRef || '2026-0104',
      engineerName: meta.engineerName || 'FACTA Elektrotechniek',
    };
    setMeta(sampleMeta);
    const items = CIRCUIT_PRESETS.map((p) =>
      buildSavedCircuit({ ...DEFAULT_CALCULATION_STATE, ...p.patch })
    );
    setCircuits(items);
    setToast('Voorbeeldproject met 5 groepen geladen');
  };

  const handleOpenSingleReport = () => {
    setReportMode('single');
    setView('report');
  };

  const handleOpenScheduleReport = () => {
    setReportMode('schedule');
    setView('report');
  };

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'calculator', label: 'Berekening' },
    { id: 'project', label: circuits.length > 0 ? `Dossier (${circuits.length})` : 'Projectdossier' },
    { id: 'tables', label: 'Normtabellen' },
    { id: 'report', label: 'Rapport' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 print:block print:min-h-0 print:bg-white print:text-black">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 print:hidden">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => setView('calculator')}
            className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-900 dark:text-white"
          >
            KabelBerekenaar
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            aria-label="Hoofdnavigatie"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative py-5 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-700 dark:bg-blue-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={handleOpenSingleReport}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <Printer className="h-3.5 w-3.5" />
              A4-rapport
            </button>
          </div>
        </div>

        {/* Mobile navigation strip */}
        <nav
          className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5 md:hidden dark:border-slate-800"
          aria-label="Mobiele navigatie"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                view === item.id
                  ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 print:block">
        {view === 'calculator' && (
          <CalculatorView
            state={state}
            results={results}
            onUpdate={updateState}
            onReset={handleReset}
            onSaveToProject={handleSaveToProject}
            onOpenReport={handleOpenSingleReport}
          />
        )}

        {view === 'project' && (
          <ProjectScheduleView
            meta={meta}
            circuits={circuits}
            onUpdateMeta={updateMeta}
            onLoadCircuit={handleLoadCircuit}
            onDuplicateCircuit={handleDuplicateCircuit}
            onDeleteCircuit={handleDeleteCircuit}
            onClearAll={handleClearAll}
            onLoadExampleProject={handleLoadExampleProject}
            onPrintSchedule={handleOpenScheduleReport}
            onNewCircuit={() => setView('calculator')}
          />
        )}

        {view === 'tables' && (
          <ReferenceTablesView state={state} results={results} />
        )}

        {view === 'report' && (
          <ReportView
            mode={reportMode}
            state={state}
            results={results}
            meta={meta}
            circuits={circuits}
            onUpdateMeta={updateMeta}
            onChangeMode={setReportMode}
            onBack={() => setView('calculator')}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
          <div>
            FACTA elektrotechniek · Uitgeest · Conform NEN 1010:2020 (230 V / 400 V)
          </div>
          <button
            type="button"
            onClick={() => setDarkMode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {darkMode ? 'Licht thema' : 'Donker thema'}
          </button>
        </div>
      </footer>

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-slate-600 dark:bg-slate-800 print:hidden"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
