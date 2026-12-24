export type MalariaDiagnosis = 
  | 'NEGATIVE'
  | 'POSITIVE_FALCIPARUM'
  | 'POSITIVE_VIVAX'
  | 'POSITIVE_MIXED';

export type ParasitemiaSeverity = 'NONE' | 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';

export type AnemiaSeverity = 'NORMAL' | 'MILD' | 'MODERATE' | 'SEVERE';

export interface SpectralDataPoint {
  wavelength: number; // in nm, e.g. 600 - 1100
  absorbance: number; // Optical Density (OD)
  hemozoinComponent?: number;
  oxyHbComponent?: number;
  deoxyHbComponent?: number;
  waterComponent?: number;
  baseline?: number;
  derivative1?: number; // dOD / dlambda
}

export interface OpticalChannelReading {
  wavelength: number; // nm
  absorbance: number; // OD
  label: string; // e.g. "660nm (Deoxy-Hb)", "810nm (Isosbestic)", "850nm (Hemozoin)", "940nm (Oxy-Hb)"
  color: string;
}

export interface PatientData {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  district: string;
  block: string;
  village: string;
  ashaWorkerId: string;
  feverDays: number;
  temperature: number; // in °C
  symptoms: {
    fever: boolean;
    chills: boolean;
    sweating: boolean;
    headache: boolean;
    fatigue: boolean;
    nausea: boolean;
    bodyAche: boolean;
  };
}

export interface DiagnosticResult {
  diagnosis: MalariaDiagnosis;
  confidence: number; // 0 - 100%
  species: 'None' | 'Plasmodium falciparum' | 'Plasmodium vivax' | 'Mixed (P. falciparum + P. vivax)';
  parasitemiaPercentage: number; // 0.00% to >4.0%
  parasitemiaSeverity: ParasitemiaSeverity;
  parasiteDensityEstimate: number; // parasites / µL
  hemoglobin: number; // g/dL (non-invasive estimate)
  anemiaSeverity: AnemiaSeverity;
  hemozoinOpticalDensity: number; // OD at 850nm above baseline
  hemozoinIndex: number; // arbitrary normalized units
  oxyHbRatio: number; // %
  deoxyHbRatio: number; // %
  spo2: number; // %
  heartRate: number; // BPM
  perfusionIndex: number; // %
  signalQualityIndex: number; // % (0-100)
  icmrRecommendation: {
    category: string;
    firstLineDrug: string;
    dosageGuideline: string;
    urgentReferral: boolean;
    notes: string;
  };
  scannedAt: string;
}

export interface ScreeningRecord {
  id: string;
  timestamp: string;
  patient: PatientData;
  result: DiagnosticResult;
  operatorId: string;
  synced: boolean;
}

export interface DistrictBurdenData {
  districtName: string;
  state: string;
  totalScreened: number;
  positives: number;
  falciparumPercentage: number;
  vivaxPercentage: number;
  anemiaRate: number;
  riskLevel: 'HIGH_ENDEMIC' | 'MODERATE' | 'LOW' | 'SURVEILLANCE';
  coordinates: { x: number; y: number };
}
