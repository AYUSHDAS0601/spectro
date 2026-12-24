import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon,
  Droplet, 
  Heart, 
  Percent, 
  Printer, 
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Info,
  ChevronRight,
  Activity,
  Fingerprint,
  Zap,
  Radio,
  FileCheck
} from 'lucide-react';
import { DiagnosticResult, PatientData } from '../../types/spectro';

interface ResultCardProps {
  result: DiagnosticResult | null;
  patient: PatientData;
  onOpenReport: () => void;
  onSaveAndNew: () => void;
  onViewSpectrum?: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  patient,
  onOpenReport,
  onSaveAndNew,
  onViewSpectrum
}) => {
  // Empty State before scan
  if (!result) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center min-h-[540px] shadow-xs transition-colors duration-200">
        
        {/* Animated Optical Sensor Bay */}
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-3xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-inner ring-8 ring-teal-50 dark:ring-teal-950/30">
            <Fingerprint className="w-12 h-12 stroke-[1.75]" />
          </div>
          <span className="absolute -bottom-1 -right-1 flex h-6 w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-6 w-6 bg-emerald-500 border-2 border-white dark:border-slate-900 items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-white"></span>
            </span>
          </span>
        </div>

        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
          Spectrophotometric Sensor Online
        </h3>
        
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
          Finger clip engaged. Review subject intake vitals on the left, then click <strong className="text-teal-600 dark:text-teal-400 font-bold">Initiate Optical Diagnostic Scan</strong> for automated spectroscopic triage.
        </p>

        {/* Optical Channel Status Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-lg mb-6 text-left">
          {[
            { wl: '660nm', label: 'Deoxy-Hb', color: 'text-rose-500' },
            { wl: '810nm', label: 'Isosbestic', color: 'text-emerald-500' },
            { wl: '850nm', label: 'Hemozoin', color: 'text-cyan-500' },
            { wl: '940nm', label: 'Oxy-Hb', color: 'text-purple-500' },
          ].map(ch => (
            <div key={ch.wl} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">{ch.wl}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </div>
              <span className={`text-[10px] font-medium ${ch.color}`}>{ch.label}</span>
            </div>
          ))}
        </div>

        {/* 3 Step Guidance */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg text-left">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center mb-1.5 font-mono">
              1
            </span>
            <strong className="block text-slate-800 dark:text-slate-200 text-xs font-bold mb-0.5">Patient Intake</strong>
            <span className="text-[11px] text-slate-400 leading-normal block">Age, fever days &amp; symptoms</span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center mb-1.5 font-mono">
              2
            </span>
            <strong className="block text-slate-800 dark:text-slate-200 text-xs font-bold mb-0.5">NIR Laser Sweep</strong>
            <span className="text-[11px] text-slate-400 leading-normal block">Multi-wavelength absorption sweep</span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center mb-1.5 font-mono">
              3
            </span>
            <strong className="block text-slate-800 dark:text-slate-200 text-xs font-bold mb-0.5">Instant AI Triage</strong>
            <span className="text-[11px] text-slate-400 leading-normal block">Hemozoin OD, Hb &amp; ICMR protocol</span>
          </div>
        </div>
      </div>
    );
  }

  const isPositive = result.diagnosis !== 'NEGATIVE';
  const isFalciparum = result.diagnosis === 'POSITIVE_FALCIPARUM';
  const isVivax = result.diagnosis === 'POSITIVE_VIVAX';
  const isMixed = result.diagnosis === 'POSITIVE_MIXED';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5 transition-colors duration-200">
      
      {/* Primary Diagnosis Hero Readout */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        !isPositive
          ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-200 shadow-sm shadow-emerald-500/10'
          : isFalciparum
          ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-950 dark:text-rose-200 shadow-sm shadow-rose-500/10'
          : isVivax
          ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-200 shadow-sm shadow-amber-500/10'
          : 'bg-purple-50/90 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/60 text-purple-950 dark:text-purple-200 shadow-sm shadow-purple-500/10'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
              !isPositive 
                ? 'bg-emerald-600 text-white shadow-emerald-600/30' 
                : 'bg-rose-600 text-white shadow-rose-600/30 animate-pulse'
            }`}>
              {!isPositive ? <ShieldCheck className="w-8 h-8" /> : <ShieldAlert className="w-8 h-8" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-slate-900/90 border border-black/5 dark:border-white/10 font-mono">
                  Optical AI Diagnostic
                </span>
                <span className="text-xs font-bold font-mono opacity-85">
                  {result.confidence}% Confidence
                </span>
              </div>
              
              <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1">
                {!isPositive && 'NEGATIVE — No Malaria Detected'}
                {isFalciparum && 'MALARIA POSITIVE: P. falciparum'}
                {isVivax && 'MALARIA POSITIVE: P. vivax'}
                {isMixed && 'MALARIA POSITIVE: Mixed (Pf + Pv)'}
              </h2>

              <p className="text-xs font-medium opacity-80 mt-1 leading-relaxed max-w-xl">
                {!isPositive && 'Normal optical baseline. No 850nm Hemozoin biocrystal absorption peak identified in blood deconvolution.'}
                {isFalciparum && 'Dominant Odisha strain. Acute Hemozoin peak detected at 850nm. High risk of severe cerebral complications.'}
                {isVivax && 'Relapsing strain identified. Requires 14-day radical cure to clear dormant liver hypnozoites.'}
                {isMixed && 'Dual species co-infection detected via multi-wavelength deconvolution analysis.'}
              </p>
            </div>
          </div>

          {result.icmrRecommendation.urgentReferral && (
            <div className="px-4 py-2.5 rounded-2xl bg-rose-600 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-rose-600/30 shrink-0 self-start sm:self-center">
              <AlertOctagon className="w-4 h-4 animate-bounce" />
              <span>URGENT HOSPITAL TRANSFER</span>
            </div>
          )}
        </div>
      </div>

      {/* Tri-Metric Precision HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        
        {/* Parasitemia Density Card */}
        <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="font-semibold text-xs">Parasitemia Load</span>
            <Percent className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-black font-mono tracking-tight ${
              isPositive ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
            }`}>
              {result.parasitemiaPercentage.toFixed(2)}%
            </span>
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
              ({result.parasitemiaSeverity})
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-mono">
            ≈ {result.parasiteDensityEstimate.toLocaleString()} parasites/µL
          </p>
        </div>

        {/* Hemoglobin Card */}
        <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="font-semibold text-xs">Hemoglobin (Hb)</span>
            <Droplet className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-black font-mono tracking-tight ${
              result.hemoglobin < 7 
                ? 'text-rose-600 dark:text-rose-400' 
                : result.hemoglobin < 11 
                ? 'text-amber-600 dark:text-amber-400' 
                : 'text-emerald-700 dark:text-emerald-400'
            }`}>
              {result.hemoglobin}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">g/dL</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1.5 font-medium">
            <span>Status:</span>
            <span className={`font-bold ${
              result.anemiaSeverity === 'SEVERE' ? 'text-rose-600 dark:text-rose-400' : result.anemiaSeverity === 'MODERATE' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
            }`}>
              {result.anemiaSeverity} Anemia
            </span>
          </p>
        </div>

        {/* Cardiopulmonary Vitals with animated rhythm */}
        <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="font-semibold text-xs">Cardiopulmonary</span>
            <Heart className="w-4 h-4 text-pink-500 animate-pulse" />
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <div>
              <span className="text-2xl font-black font-mono text-slate-900 dark:text-white block">{result.spo2}%</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider block">SpO₂ Oxygen</span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono text-pink-600 dark:text-pink-400 block">{result.heartRate}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider block">BPM Pulse</span>
            </div>
          </div>
        </div>

      </div>

      {/* Optical Biocrystal Telemetry */}
      <div className="p-4 bg-slate-50/60 dark:bg-slate-800/30 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
        <div>
          <span>Hemozoin Peak OD (850nm): </span>
          <strong className="text-slate-800 dark:text-slate-200 font-bold">{result.hemozoinOpticalDensity} AU</strong>
        </div>
        <div>
          <span>Perfusion Index: </span>
          <strong className="text-slate-800 dark:text-slate-200 font-bold">{result.perfusionIndex}%</strong>
        </div>
        <div>
          <span>Signal Quality: </span>
          <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{result.signalQualityIndex}% (Optics Calibrated)</strong>
        </div>
      </div>

      {/* Official ICMR Treatment Protocol Card */}
      <div className="p-5 bg-slate-50/90 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
        <div className="flex items-center gap-2 font-bold text-teal-900 dark:text-teal-300 text-xs">
          <Info className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>Recommended Clinical Action (ICMR NVBDCP Protocol)</span>
        </div>

        <div className="space-y-1">
          <div className="font-black text-sm text-slate-900 dark:text-white">
            {result.icmrRecommendation.firstLineDrug}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {result.icmrRecommendation.dosageGuideline}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="text-xs text-slate-400 font-medium font-mono">
          REF: SPEC-{result.scannedAt.slice(0, 10)}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto ml-auto">
          <button
            onClick={onOpenReport}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all shadow-xs cursor-pointer border border-slate-200 dark:border-slate-700"
          >
            <Printer className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <span>Print Clinical Slip</span>
          </button>

          <button
            onClick={onSaveAndNew}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-md shadow-teal-600/20 active:scale-95 cursor-pointer"
          >
            <span>Next Patient</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
