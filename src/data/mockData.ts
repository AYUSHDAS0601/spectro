import { DistrictBurdenData, PatientData, ScreeningRecord } from '../types/spectro';
import { generateSpectrum, computeDiagnosticResult } from '../utils/opticalPhysics';

export interface PresetScenario {
  id: string;
  name: string;
  category: 'negative' | 'falciparum' | 'vivax' | 'anemia';
  description: string;
  badgeColor: string;
  hemozoinLevel: number;
  totalHb: number;
  spo2: number;
  patient: PatientData;
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'healthy_control',
    name: 'Healthy Volunteer (Negative Screen)',
    category: 'negative',
    description: 'Clean optical baseline, Normal Hb 13.8 g/dL, No Hemozoin optical peak at 850nm',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    hemozoinLevel: 0.005,
    totalHb: 13.8,
    spo2: 98,
    patient: {
      id: 'PT-2026-0891',
      name: 'Ramesh Majhi',
      age: 34,
      gender: 'Male',
      district: 'Rayagada',
      block: 'Gunupur',
      village: 'Kujendri',
      ashaWorkerId: 'ASHA-OD-RAY-104',
      feverDays: 0,
      temperature: 36.8,
      symptoms: {
        fever: false,
        chills: false,
        sweating: false,
        headache: false,
        fatigue: false,
        nausea: false,
        bodyAche: false,
      }
    }
  },
  {
    id: 'pf_early',
    name: 'Early P. falciparum (Low Parasitemia 0.45%)',
    category: 'falciparum',
    description: 'Mild Hemozoin elevation (0.045 OD), Parasitemia ~0.45%, Mild Hb drop (11.4 g/dL)',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    hemozoinLevel: 0.18,
    totalHb: 11.4,
    spo2: 97,
    patient: {
      id: 'PT-2026-0904',
      name: 'Sunita Sabar',
      age: 26,
      gender: 'Female',
      district: 'Rayagada',
      block: 'Bissam Cuttack',
      village: 'Hat Muniguda',
      ashaWorkerId: 'ASHA-OD-RAY-042',
      feverDays: 2,
      temperature: 38.6,
      symptoms: {
        fever: true,
        chills: true,
        sweating: true,
        headache: true,
        fatigue: true,
        nausea: false,
        bodyAche: true,
      }
    }
  },
  {
    id: 'pf_severe',
    name: 'Severe P. falciparum (High Load 2.85% & Severe Anemia)',
    category: 'falciparum',
    description: 'High Hemozoin absorbance (0.125 OD), Parasitemia ~2.85%, Severe Hb degradation (6.2 g/dL)',
    badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    hemozoinLevel: 0.72,
    totalHb: 6.4,
    spo2: 94,
    patient: {
      id: 'PT-2026-0922',
      name: 'Dambaru Jani',
      age: 19,
      gender: 'Male',
      district: 'Koraput',
      block: 'Laxmipur',
      village: 'Kakriguma',
      ashaWorkerId: 'ASHA-OD-KOR-218',
      feverDays: 5,
      temperature: 39.7,
      symptoms: {
        fever: true,
        chills: true,
        sweating: true,
        headache: true,
        fatigue: true,
        nausea: true,
        bodyAche: true,
      }
    }
  },
  {
    id: 'pv_moderate',
    name: 'Plasmodium vivax (Moderate Load 1.15%)',
    category: 'vivax',
    description: 'Moderate Hemozoin elevation (0.065 OD), Parasitemia ~1.15%, Hb 10.2 g/dL',
    badgeColor: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    hemozoinLevel: 0.32,
    totalHb: 10.2,
    spo2: 96,
    patient: {
      id: 'PT-2026-0935',
      name: 'Puspanjali Naik',
      age: 42,
      gender: 'Female',
      district: 'Malkangiri',
      block: 'Mathili',
      village: 'Salimi',
      ashaWorkerId: 'ASHA-OD-MLK-089',
      feverDays: 3,
      temperature: 38.9,
      symptoms: {
        fever: true,
        chills: true,
        sweating: true,
        headache: false,
        fatigue: true,
        nausea: true,
        bodyAche: false,
      }
    }
  },
  {
    id: 'anemic_control',
    name: 'Non-Malarial Severe Anemia (Control)',
    category: 'anemia',
    description: 'Low Hb (6.8 g/dL) but flat 850nm Hemozoin region (Negative for Malaria)',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    hemozoinLevel: 0.002,
    totalHb: 6.8,
    spo2: 97,
    patient: {
      id: 'PT-2026-0951',
      name: 'Geeta Pradhan',
      age: 29,
      gender: 'Female',
      district: 'Gajapati',
      block: 'Mohana',
      village: 'Adaba',
      ashaWorkerId: 'ASHA-OD-GAJ-057',
      feverDays: 0,
      temperature: 37.0,
      symptoms: {
        fever: false,
        chills: false,
        sweating: false,
        headache: false,
        fatigue: true,
        nausea: false,
        bodyAche: false,
      }
    }
  }
];

export const ODISHA_DISTRICTS: DistrictBurdenData[] = [
  {
    districtName: 'Rayagada (Gunupur/Kashipur)',
    state: 'Odisha',
    totalScreened: 14250,
    positives: 2180,
    falciparumPercentage: 88.5,
    vivaxPercentage: 11.5,
    anemiaRate: 41.2,
    riskLevel: 'HIGH_ENDEMIC',
    coordinates: { x: 42, y: 68 }
  },
  {
    districtName: 'Koraput',
    state: 'Odisha',
    totalScreened: 18400,
    positives: 2490,
    falciparumPercentage: 86.2,
    vivaxPercentage: 13.8,
    anemiaRate: 38.7,
    riskLevel: 'HIGH_ENDEMIC',
    coordinates: { x: 32, y: 76 }
  },
  {
    districtName: 'Malkangiri',
    state: 'Odisha',
    totalScreened: 11200,
    positives: 1940,
    falciparumPercentage: 91.4,
    vivaxPercentage: 8.6,
    anemiaRate: 46.5,
    riskLevel: 'HIGH_ENDEMIC',
    coordinates: { x: 22, y: 88 }
  },
  {
    districtName: 'Kalahandi',
    state: 'Odisha',
    totalScreened: 9600,
    positives: 980,
    falciparumPercentage: 82.3,
    vivaxPercentage: 17.7,
    anemiaRate: 33.1,
    riskLevel: 'MODERATE',
    coordinates: { x: 28, y: 55 }
  },
  {
    districtName: 'Gajapati',
    state: 'Odisha',
    totalScreened: 8750,
    positives: 740,
    falciparumPercentage: 84.6,
    vivaxPercentage: 15.4,
    anemiaRate: 35.8,
    riskLevel: 'MODERATE',
    coordinates: { x: 56, y: 72 }
  },
  {
    districtName: 'Nuapada',
    state: 'Odisha',
    totalScreened: 6400,
    positives: 490,
    falciparumPercentage: 79.1,
    vivaxPercentage: 20.9,
    anemiaRate: 29.4,
    riskLevel: 'MODERATE',
    coordinates: { x: 24, y: 44 }
  },
  {
    districtName: 'Mayurbhanj',
    state: 'Odisha',
    totalScreened: 12500,
    positives: 620,
    falciparumPercentage: 75.0,
    vivaxPercentage: 25.0,
    anemiaRate: 26.3,
    riskLevel: 'SURVEILLANCE',
    coordinates: { x: 74, y: 22 }
  },
  {
    districtName: 'Sundargarh',
    state: 'Odisha',
    totalScreened: 10300,
    positives: 510,
    falciparumPercentage: 72.8,
    vivaxPercentage: 27.2,
    anemiaRate: 24.1,
    riskLevel: 'SURVEILLANCE',
    coordinates: { x: 45, y: 20 }
  }
];

export function generateInitialRecords(): ScreeningRecord[] {
  const samplePatients = [
    {
      patient: {
        id: 'PT-2026-0922',
        name: 'Dambaru Jani',
        age: 19,
        gender: 'Male' as const,
        district: 'Koraput',
        block: 'Laxmipur',
        village: 'Kakriguma',
        ashaWorkerId: 'ASHA-OD-KOR-218',
        feverDays: 5,
        temperature: 39.7,
        symptoms: { fever: true, chills: true, sweating: true, headache: true, fatigue: true, nausea: true, bodyAche: true }
      },
      hz: 0.72,
      hb: 6.4,
      timeOffsetMinutes: 8
    },
    {
      patient: {
        id: 'PT-2026-0918',
        name: 'Laxmi Gouda',
        age: 31,
        gender: 'Female' as const,
        district: 'Rayagada',
        block: 'Gunupur',
        village: 'Marathiguda',
        ashaWorkerId: 'ASHA-OD-RAY-104',
        feverDays: 3,
        temperature: 38.8,
        symptoms: { fever: true, chills: true, sweating: true, headache: true, fatigue: false, nausea: false, bodyAche: true }
      },
      hz: 0.35,
      hb: 10.4,
      timeOffsetMinutes: 32
    },
    {
      patient: {
        id: 'PT-2026-0914',
        name: 'Chandra Mohan Sahu',
        age: 48,
        gender: 'Male' as const,
        district: 'Rayagada',
        block: 'Gunupur',
        village: 'GIET Campus Staff Qtrs',
        ashaWorkerId: 'ASHA-OD-RAY-104',
        feverDays: 0,
        temperature: 36.6,
        symptoms: { fever: false, chills: false, sweating: false, headache: false, fatigue: false, nausea: false, bodyAche: false }
      },
      hz: 0.003,
      hb: 14.2,
      timeOffsetMinutes: 75
    },
    {
      patient: {
        id: 'PT-2026-0909',
        name: 'Manoj Majhi',
        age: 22,
        gender: 'Male' as const,
        district: 'Malkangiri',
        block: 'Mathili',
        village: 'Salimi',
        ashaWorkerId: 'ASHA-OD-MLK-089',
        feverDays: 4,
        temperature: 39.1,
        symptoms: { fever: true, chills: true, sweating: true, headache: true, fatigue: true, nausea: true, bodyAche: true }
      },
      hz: 0.48,
      hb: 8.8,
      timeOffsetMinutes: 140
    },
    {
      patient: {
        id: 'PT-2026-0899',
        name: 'Priyanka Sabar',
        age: 14,
        gender: 'Female' as const,
        district: 'Rayagada',
        block: 'Bissam Cuttack',
        village: 'Muniguda',
        ashaWorkerId: 'ASHA-OD-RAY-042',
        feverDays: 2,
        temperature: 38.4,
        symptoms: { fever: true, chills: true, sweating: true, headache: false, fatigue: true, nausea: false, bodyAche: true }
      },
      hz: 0.22,
      hb: 11.2,
      timeOffsetMinutes: 210
    }
  ];

  const now = Date.now();

  return samplePatients.map((item, idx) => {
    const spec = generateSpectrum(item.hz, item.hb, 97, 0.003);
    const res = computeDiagnosticResult(spec, item.patient.feverDays, item.patient.temperature);
    const date = new Date(now - item.timeOffsetMinutes * 60 * 1000);

    return {
      id: `REC-${date.getFullYear()}-${(idx + 101).toString().padStart(4, '0')}`,
      timestamp: date.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      patient: item.patient,
      result: {
        ...res,
        scannedAt: date.toISOString()
      },
      operatorId: 'ASHA-OD-UNIT-01',
      synced: true
    };
  });
}
