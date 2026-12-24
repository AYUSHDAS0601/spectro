import React from 'react';
import { 
  User, 
  Thermometer, 
  Play, 
  RefreshCw, 
  MapPin, 
  Check, 
  Sparkles,
  Calendar,
  Activity,
  Radio,
  Fingerprint,
  Zap
} from 'lucide-react';
import { PatientData } from '../../types/spectro';
import { PRESET_SCENARIOS, PresetScenario } from '../../data/mockData';

interface PatientTriageFormProps {
  patient: PatientData;
  setPatient: React.Dispatch<React.SetStateAction<PatientData>>;
  isScanning: boolean;
  scanProgress: number;
  onStartScan: () => void;
  onSelectPreset: (scenario: PresetScenario) => void;
  currentScenarioId?: string;
}

export const PatientTriageForm: React.FC<PatientTriageFormProps> = ({
  patient,
  setPatient,
  isScanning,
  scanProgress,
  onStartScan,
  onSelectPreset,
  currentScenarioId
}) => {
  const updateField = <K extends keyof PatientData>(field: K, value: PatientData[K]) => {
    setPatient(prev => ({ ...prev, [field]: value }));
  };

  const toggleSymptom = (key: keyof PatientData['symptoms']) => {
    if (isScanning) return;
    setPatient(prev => ({
      ...prev,
      symptoms: {
        ...prev.symptoms,
        [key]: !prev.symptoms[key]
      }
    }));
  };

  const symptomsList = [
    { key: 'fever', label: 'High Fever' },
    { key: 'chills', label: 'Chills & Rigors' },
    { key: 'sweating', label: 'Diaphoresis' },
    { key: 'headache', label: 'Severe Cephalea' },
    { key: 'fatigue', label: 'Extreme Asthenia' },
    { key: 'nausea', label: 'Nausea & Emesis' },
  ] as const;

  const isFeverHigh = patient.temperature >= 39.0;
  const isFeverModerate = patient.temperature >= 37.5 && patient.temperature < 39.0;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6 transition-colors duration-200">
      
      {/* Console Header & Subject ID */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">Patient Intake Console</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Demographics &amp; Point-of-Care Vitals</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 font-bold">
            {patient.id}
          </span>
        </div>
      </div>

      {/* Quick Test Scenarios */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Preset Diagnostic Scenarios</span>
          </span>
          <span className="text-[11px] text-slate-400">Instant Test</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PRESET_SCENARIOS.map(preset => {
            const isSelected = currentScenarioId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isScanning}
                onClick={() => onSelectPreset(preset)}
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/30 ring-2 ring-teal-500/20'
                    : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80'
                }`}
              >
                <span className="truncate">{preset.name.split(' (')[0]}</span>
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] ml-1 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Demographics Grid */}
      <div className="space-y-4">
        
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Subject Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={patient.name}
              disabled={isScanning}
              onChange={e => updateField('name', e.target.value)}
              placeholder="e.g. Sunita Sabar"
              className="w-full bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-slate-900 dark:text-white text-xs sm:text-sm placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all font-medium"
            />
          </div>
        </div>

        {/* Age, Gender & District */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Age */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Age (Yrs)
            </label>
            <input
              type="number"
              value={patient.age}
              disabled={isScanning}
              onChange={e => updateField('age', Math.max(1, Number(e.target.value)))}
              className="w-full bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-xs sm:text-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-teal-500 font-medium font-mono"
              min={1}
              max={110}
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Gender
            </label>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700">
              {(['Male', 'Female', 'Other'] as const).map(g => (
                <button
                  key={g}
                  type="button"
                  disabled={isScanning}
                  onClick={() => updateField('gender', g)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    patient.gender === g
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* District */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              District (Odisha)
            </label>
            <select
              value={patient.district}
              disabled={isScanning}
              onChange={e => updateField('district', e.target.value)}
              className="w-full bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white text-xs sm:text-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-teal-500 font-semibold"
            >
              <option value="Rayagada">Rayagada</option>
              <option value="Koraput">Koraput</option>
              <option value="Malkangiri">Malkangiri</option>
              <option value="Gajapati">Gajapati</option>
              <option value="Kalahandi">Kalahandi</option>
              <option value="Mayurbhanj">Mayurbhanj</option>
            </select>
          </div>

        </div>

      </div>

      {/* Clinical Telemetry: Temperature & Fever Duration */}
      <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-3.5">
        
        {/* Temperature Readout */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Thermometer className={`w-4 h-4 ${isFeverHigh ? 'text-rose-500 animate-pulse' : isFeverModerate ? 'text-amber-500' : 'text-teal-600'}`} />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Body Temperature</span>
          </div>
          <div className="text-right">
            <span className={`font-mono font-black text-base ${
              isFeverHigh ? 'text-rose-600 dark:text-rose-400' : isFeverModerate ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'
            }`}>
              {patient.temperature.toFixed(1)}°C
            </span>
            <span className="text-xs text-slate-400 font-mono ml-1.5">
              ({((patient.temperature * 9/5) + 32).toFixed(1)}°F)
            </span>
          </div>
        </div>

        {/* 3 Temperature State Chips */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Normal 36.8°C', temp: 36.8 },
            { label: 'Pyrexia 38.5°C', temp: 38.5 },
            { label: 'Hyperpyrexia 39.7°C', temp: 39.7 }
          ].map(item => (
            <button
              key={item.temp}
              type="button"
              disabled={isScanning}
              onClick={() => updateField('temperature', item.temp)}
              className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                Math.abs(patient.temperature - item.temp) < 0.3
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Fever Duration */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Fever Duration:</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { days: 0, label: 'None' },
              { days: 1, label: '1-2d' },
              { days: 3, label: '3-4d' },
              { days: 5, label: '5+d' }
            ].map(item => (
              <button
                key={item.days}
                type="button"
                disabled={isScanning}
                onClick={() => updateField('feverDays', item.days)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  patient.feverDays === item.days
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Presenting Clinical Signs */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Presenting Symptoms
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {symptomsList.map(({ key, label }) => {
            const isChecked = patient.symptoms[key as keyof PatientData['symptoms']];
            return (
              <button
                key={key}
                type="button"
                disabled={isScanning}
                onClick={() => toggleSymptom(key as keyof PatientData['symptoms'])}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                  isChecked
                    ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-400 dark:border-teal-700 text-teal-800 dark:text-teal-300 font-bold'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                  isChecked ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}>
                  {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scanning Laser Animation Banner */}
      {isScanning && (
        <div className="relative overflow-hidden p-4 bg-teal-50/90 dark:bg-teal-950/40 rounded-2xl border border-teal-200 dark:border-teal-800 space-y-2.5">
          <div className="flex justify-between items-center text-xs text-teal-900 dark:text-teal-200 font-bold font-mono">
            <span className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-pulse" />
              <span>Laser Array: Sweeping 600–1100nm Bands...</span>
            </span>
            <span>{scanProgress}%</span>
          </div>

          <div className="w-full h-2.5 bg-teal-100 dark:bg-teal-900/60 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-150"
              style={{ width: `${scanProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Primary Action Button */}
      <button
        onClick={onStartScan}
        disabled={isScanning}
        className={`w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 transition-all shadow-md cursor-pointer ${
          isScanning
            ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 hover:from-teal-700 hover:to-emerald-600 text-white shadow-teal-500/25 active:scale-[0.99] ring-2 ring-teal-500/10'
        }`}
      >
        {isScanning ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="font-mono">Processing Optical Density Channels...</span>
          </>
        ) : (
          <>
            <Play className="w-5 h-5 fill-current" />
            <span>Initiate Optical Diagnostic Scan</span>
          </>
        )}
      </button>

    </div>
  );
};
