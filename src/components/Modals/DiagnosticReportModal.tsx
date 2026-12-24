import React from 'react';
import { X, Printer, ShieldCheck, ShieldAlert } from 'lucide-react';
import { ScreeningRecord } from '../../types/spectro';

interface DiagnosticReportModalProps {
  record: ScreeningRecord | null;
  onClose: () => void;
}

export const DiagnosticReportModal: React.FC<DiagnosticReportModalProps> = ({
  record,
  onClose
}) => {
  if (!record) return null;

  const { patient, result } = record;
  const isPos = result.diagnosis !== 'NEGATIVE';
  const isPf = result.diagnosis === 'POSITIVE_FALCIPARUM';
  const isPv = result.diagnosis === 'POSITIVE_VIVAX';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-8 text-slate-800">
        
        {/* Modal Action Bar (Hidden in Print) */}
        <div className="print:hidden flex items-center justify-between px-6 py-3 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              {record.id}
            </span>
            <span className="text-xs text-slate-500 font-medium">Diagnostic Report Slip</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-7 space-y-5 bg-white text-slate-800 print:p-4 print:m-0">
          
          {/* Header of Report */}
          <div className="flex items-start justify-between border-b-2 border-teal-600 pb-3">
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                SPECTRO-SCAN CLINICAL REPORT
              </h1>
              <p className="text-xs text-teal-700 font-semibold mt-0.5">
                Non-Invasive Spectrophotometric Malaria &amp; Hemoglobin Screening
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                GIET University • Rapid Point-of-Care Health Triage
              </p>
            </div>

            <div className="text-right font-mono text-xs">
              <div className="font-bold text-slate-900">{record.id}</div>
              <div className="text-slate-500 text-[10px] mt-0.5">Date: {record.timestamp}</div>
              <div className="text-slate-500 text-[10px]">Unit: {record.operatorId}</div>
            </div>
          </div>

          {/* Patient Details & Clinical Vitals Grid */}
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Patient Demographics
              </span>
              <div className="font-bold text-sm text-slate-900">{patient.name}</div>
              <div className="text-slate-600">
                ID: <strong className="font-mono">{patient.id}</strong> • Age: <strong>{patient.age} Yrs</strong> • Gender: <strong>{patient.gender}</strong>
              </div>
              <div className="text-slate-500 text-[11px]">
                Location: {patient.village}, {patient.block}, {patient.district}
              </div>
              <div className="text-slate-500 text-[11px]">
                ASHA Health Worker: <span className="font-mono">{patient.ashaWorkerId}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Clinical Presentation
              </span>
              <div className="text-slate-700">
                Temperature: <strong className="text-amber-700">{patient.temperature}°C</strong> ({((patient.temperature * 9/5) + 32).toFixed(1)}°F)
              </div>
              <div className="text-slate-700">
                Fever Duration: <strong>{patient.feverDays} Days</strong>
              </div>
              <div className="text-slate-500 text-[11px]">
                Symptoms: {[
                  patient.symptoms.fever ? 'Fever' : null,
                  patient.symptoms.chills ? 'Chills' : null,
                  patient.symptoms.sweating ? 'Sweats' : null,
                  patient.symptoms.headache ? 'Headache' : null,
                  patient.symptoms.fatigue ? 'Fatigue' : null,
                  patient.symptoms.nausea ? 'Nausea' : null,
                  patient.symptoms.bodyAche ? 'Bodyache' : null,
                ].filter(Boolean).join(', ') || 'None reported'}
              </div>
            </div>
          </div>

          {/* Giant Diagnosis Box */}
          <div className={`p-4 rounded-xl border ${
            !isPos 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
              : isPf
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                AI Diagnostic Result
              </span>
              <span className="text-xs font-mono font-bold">
                Confidence: {result.confidence}%
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-black">
              {!isPos && 'NEGATIVE — No Malaria Parasites Detected'}
              {isPf && 'MALARIA POSITIVE: Plasmodium falciparum'}
              {isPv && 'MALARIA POSITIVE: Plasmodium vivax'}
              {result.diagnosis === 'POSITIVE_MIXED' && 'MALARIA POSITIVE: Mixed Infection (Pf + Pv)'}
            </h2>
            <p className="text-xs opacity-85 mt-0.5">
              {result.icmrRecommendation.category}
            </p>
          </div>

          {/* Quantitative Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 text-[10px] block">Parasitemia Load</span>
              <div className="text-base font-black font-mono text-slate-900 mt-0.5">
                {result.parasitemiaPercentage.toFixed(2)}%
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                ≈ {result.parasiteDensityEstimate.toLocaleString()} /µL
              </span>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 text-[10px] block">Total Hemoglobin (Hb)</span>
              <div className="text-base font-black font-mono text-teal-700 mt-0.5">
                {result.hemoglobin} g/dL
              </div>
              <span className="text-[10px] text-slate-400">
                Status: {result.anemiaSeverity}
              </span>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 text-[10px] block">Hemozoin Optical Index</span>
              <div className="text-base font-black font-mono text-slate-800 mt-0.5">
                {result.hemozoinOpticalDensity.toFixed(4)}
              </div>
              <span className="text-[10px] text-slate-400">
                OD@850nm
              </span>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 text-[10px] block">Oxygen Sat. &amp; Pulse</span>
              <div className="text-base font-black font-mono text-slate-900 mt-0.5">
                {result.spo2}% / {result.heartRate}
              </div>
              <span className="text-[10px] text-slate-400">
                SpO₂ / BPM
              </span>
            </div>
          </div>

          {/* ICMR Treatment Guidance */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <span className="font-bold text-teal-800 block text-xs">
              ICMR / NVBDCP Prescription Guideline:
            </span>
            <div className="text-slate-900 font-bold">
              {result.icmrRecommendation.firstLineDrug}
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              {result.icmrRecommendation.dosageGuideline}
            </p>
            {result.icmrRecommendation.urgentReferral && (
              <p className="text-rose-700 font-bold text-[11px] mt-1">
                ⚠️ WARNING: Urgent referral indicated to District Hospital / CHC.
              </p>
            )}
          </div>

          {/* Signatures */}
          <div className="pt-4 border-t border-slate-200 flex items-end justify-between text-xs text-slate-500">
            <div>
              <p className="text-[10px]">
                SPECTRO-SCAN Non-Invasive Malaria Diagnostic Platform
              </p>
              <p className="text-[10px]">
                GIET University, Gunupur, Odisha
              </p>
            </div>

            <div className="text-center">
              <div className="w-36 border-b border-slate-300 mb-1"></div>
              <span className="text-[10px]">ASHA / Medical Officer Signature</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
