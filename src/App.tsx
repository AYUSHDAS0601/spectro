import React, { useState, useEffect } from 'react';
import { Header, ActiveTab } from './components/Header';
import { PatientTriageForm } from './components/ScreeningView/PatientTriageForm';
import { ResultCard } from './components/ScreeningView/ResultCard';
import { PatientTable } from './components/RecordsView/PatientTable';
import { DiagnosticReportModal } from './components/Modals/DiagnosticReportModal';
import { PresetSimulatorModal } from './components/Modals/PresetSimulatorModal';

import { 
  PatientData, 
  DiagnosticResult, 
  ScreeningRecord, 
  SpectralDataPoint,
  OpticalChannelReading
} from './types/spectro';
import { generateSpectrum, getChannelReadings, computeDiagnosticResult } from './utils/opticalPhysics';
import { PRESET_SCENARIOS, generateInitialRecords, PresetScenario } from './data/mockData';
import { SYNTHETIC_SCREENING_RECORDS } from './data/syntheticDataset';

export const App: React.FC = () => {
  // Theme state: default to dark diagnostic console for stunning clinical high-tech aesthetics
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleToggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Initial Scenario: Early P. falciparum
  const initialPreset = PRESET_SCENARIOS[1];

  const [currentScenarioId, setCurrentScenarioId] = useState<string>(initialPreset.id);
  const [patient, setPatient] = useState<PatientData>(initialPreset.patient);

  // Active Navigation Tab: ONLY 2 tabs ('screen' | 'records')
  const [activeTab, setActiveTab] = useState<ActiveTab>('screen');

  // Optical Spectrum & Channel Readings
  const [spectrum, setSpectrum] = useState<SpectralDataPoint[]>(() => 
    generateSpectrum(initialPreset.hemozoinLevel, initialPreset.totalHb, initialPreset.spo2)
  );

  const [channels, setChannels] = useState<OpticalChannelReading[]>(() => 
    getChannelReadings(generateSpectrum(initialPreset.hemozoinLevel, initialPreset.totalHb, initialPreset.spo2))
  );

  // Diagnostic Result
  const [result, setResult] = useState<DiagnosticResult | null>(() => 
    computeDiagnosticResult(
      generateSpectrum(initialPreset.hemozoinLevel, initialPreset.totalHb, initialPreset.spo2),
      initialPreset.patient.feverDays,
      initialPreset.patient.temperature
    )
  );

  // Records list – seeded with initial + synthetic records
  const [records, setRecords] = useState<ScreeningRecord[]>(() => [
    ...generateInitialRecords(),
    ...SYNTHETIC_SCREENING_RECORDS.slice(0, 45),
  ]);

  // Scanning State
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(100);

  // Modals
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [selectedReportRecord, setSelectedReportRecord] = useState<ScreeningRecord | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Handle Scenario Loading
  const handleSelectScenario = (scenario: PresetScenario) => {
    setCurrentScenarioId(scenario.id);
    setPatient({ ...scenario.patient, id: `PT-2026-${Math.floor(1000 + Math.random() * 9000)}` });
    
    const newSpec = generateSpectrum(scenario.hemozoinLevel, scenario.totalHb, scenario.spo2, 0.003);
    setSpectrum(newSpec);
    setChannels(getChannelReadings(newSpec));

    const newRes = computeDiagnosticResult(newSpec, scenario.patient.feverDays, scenario.patient.temperature);
    setResult(newRes);
    setScanProgress(100);
  };

  // Perform Rapid Non-Invasive Diagnostic Screening
  const handleStartScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);

    const startTime = Date.now();
    const duration = 2600;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, Math.round((elapsed / duration) * 100));
      setScanProgress(progress);

      if (progress < 85) {
        const activeScenario = PRESET_SCENARIOS.find(s => s.id === currentScenarioId) || PRESET_SCENARIOS[1];
        const liveSpec = generateSpectrum(activeScenario.hemozoinLevel, activeScenario.totalHb, activeScenario.spo2, 0.012);
        setSpectrum(liveSpec);
        setChannels(getChannelReadings(liveSpec));
      }

      if (progress >= 100) {
        clearInterval(interval);
        setIsScanning(false);

        const activeScenario = PRESET_SCENARIOS.find(s => s.id === currentScenarioId) || PRESET_SCENARIOS[1];
        const finalSpec = generateSpectrum(activeScenario.hemozoinLevel, activeScenario.totalHb, activeScenario.spo2, 0.002);
        setSpectrum(finalSpec);
        setChannels(getChannelReadings(finalSpec));

        const finalResult = computeDiagnosticResult(finalSpec, patient.feverDays, patient.temperature);
        setResult(finalResult);

        const newRecord: ScreeningRecord = {
          id: `REC-2026-${(records.length + 101).toString().padStart(4, '0')}`,
          timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          patient: { ...patient },
          result: finalResult,
          operatorId: 'ASHA-OD-UNIT-01',
          synced: true
        };
        setRecords(prev => [newRecord, ...prev]);
      }
    }, 80);
  };

  // Reset form for fresh patient intake
  const handleNewPatient = () => {
    const nextId = `PT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setPatient({
      id: nextId,
      name: '',
      age: 28,
      gender: 'Male',
      district: 'Rayagada',
      block: 'Gunupur',
      village: '',
      ashaWorkerId: 'ASHA-OD-RAY-104',
      feverDays: 1,
      temperature: 37.5,
      symptoms: {
        fever: true,
        chills: false,
        sweating: false,
        headache: false,
        fatigue: false,
        nausea: false,
        bodyAche: false,
      }
    });
    setResult(null);
    setScanProgress(0);
    setActiveTab('screen');
  };

  // Sync Records simulation
  const handleSyncRecords = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setRecords(prev => prev.map(r => ({ ...r, synced: true })));
      setIsSyncing(false);
    }, 800);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50/70 text-slate-900'
    }`}>
      
      {/* Subtle Ambient Background Glow */}
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none opacity-40"></div>
      
      {/* High-Tech Terminal Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        onNewPatient={handleNewPatient}
        recordsCount={records.length}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Spacious Console Workspace */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* VIEW 1: RAPID SCREENING CONSOLE */}
        {activeTab === 'screen' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            
            {/* Left Console Column: Patient Intake Form (5 cols) */}
            <div className="lg:col-span-5">
              <PatientTriageForm
                patient={patient}
                setPatient={setPatient}
                isScanning={isScanning}
                scanProgress={scanProgress}
                onStartScan={handleStartScan}
                onSelectPreset={handleSelectScenario}
                currentScenarioId={currentScenarioId}
              />
            </div>

            {/* Right Console Column: Diagnostic Readout & HUD (7 cols) */}
            <div className="lg:col-span-7">
              <ResultCard
                result={result}
                patient={patient}
                onOpenReport={() => {
                  if (result) {
                    setSelectedReportRecord({
                      id: `REC-2026-LIVE`,
                      timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
                      patient,
                      result,
                      operatorId: 'ASHA-OD-UNIT-01',
                      synced: true
                    });
                  }
                }}
                onSaveAndNew={handleNewPatient}
              />
            </div>

          </div>
        )}

        {/* VIEW 2: PATIENT LOGS & REGISTRY */}
        {activeTab === 'records' && (
          <div className="max-w-6xl mx-auto">
            <PatientTable
              records={records}
              onSelectRecord={(rec) => setSelectedReportRecord(rec)}
              onSyncRecords={handleSyncRecords}
              isSyncing={isSyncing}
            />
          </div>
        )}

      </main>

      {/* Printable Clinical Slip Modal */}
      <DiagnosticReportModal
        record={selectedReportRecord}
        onClose={() => setSelectedReportRecord(null)}
      />

      {/* Case Simulator Modal */}
      <PresetSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onSelectScenario={handleSelectScenario}
        currentScenarioId={currentScenarioId}
      />

      {/* Hardware Console Status Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md py-4 px-6 text-center text-xs text-slate-400 dark:text-slate-500 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800 dark:text-slate-200">SPECTRO-SCAN</span>
            <span>• Multi-Beam NIR Optical Diagnostic Array</span>
          </div>
          <div>
            GIET University &amp; ICMR Tribal Endemic Malaria Eradication Initiative
          </div>
        </div>
      </footer>

    </div>
  );
};

export default App;
