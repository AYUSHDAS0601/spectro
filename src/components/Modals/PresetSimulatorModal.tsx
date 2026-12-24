import React from 'react';
import { X, Sparkles, ArrowRight, Check } from 'lucide-react';
import { PRESET_SCENARIOS, PresetScenario } from '../../data/mockData';

interface PresetSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScenario: (scenario: PresetScenario) => void;
  currentScenarioId?: string;
}

export const PresetSimulatorModal: React.FC<PresetSimulatorModalProps> = ({
  isOpen,
  onClose,
  onSelectScenario,
  currentScenarioId
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-7 text-slate-800 dark:text-slate-200 space-y-4 transition-colors">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Load Simulated Clinical Benchmark
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Test spectroscopic multi-wavelength deconvolution against ground-truth profiles
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Cards */}
        <div className="space-y-2.5">
          {PRESET_SCENARIOS.map((scenario) => {
            const isSelected = currentScenarioId === scenario.id;

            return (
              <div
                key={scenario.id}
                onClick={() => {
                  onSelectScenario(scenario);
                  onClose();
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                  isSelected
                    ? 'border-teal-500 dark:border-teal-400 bg-teal-50/60 dark:bg-teal-950/30 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      {scenario.name}
                    </span>
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-teal-700 dark:text-teal-400 bg-teal-100/80 dark:bg-teal-900/60 px-2 py-0.5 rounded-full">
                        <Check className="w-3 h-3 stroke-[3]" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {scenario.description}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    <span>Hz OD: <strong>{scenario.hemozoinLevel}</strong></span>
                    <span>Hb: <strong>{scenario.totalHb} g/dL</strong></span>
                    <span>SpO2: <strong>{scenario.spo2}%</strong></span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 font-bold">
                  <span>Load Case</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
