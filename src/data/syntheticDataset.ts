/**
 * SPECTRO-SCAN Synthetic Dataset
 * 
 * Based on paper: Non-Invasive NIR Spectrophotometric Malaria Detection (GIET University, Odisha)
 * 
 * Spectral model parameters derived from paper:
 *  - Wavelength range: 600–1100 nm, 10 nm step (51 data points per record)
 *  - Hemozoin (β-hematin) absorption peak: 852 nm (Gaussian, σ = 38 nm)
 *  - Oxygenated Hb (HbO₂) isosbestic point: 810 nm
 *  - Deoxygenated Hb (HHb) dominant: 660 nm
 *  - Water absorption: 980 nm
 *  - Parasitemia range: 0 – 4.8%
 *  - Hemoglobin range: 4.5 – 17.5 g/dL
 *  - SpO₂ range: 85 – 100 %
 *  - Temperature range: 36.2 – 40.8 °C
 *
 * Dataset composition (2000 records):
 *  - NEGATIVE (healthy / non-malarial): 38%  →  760 records
 *  - POSITIVE_FALCIPARUM:               38%  →  760 records  (dominant Odisha strain)
 *  - POSITIVE_VIVAX:                    18%  →  360 records
 *  - POSITIVE_MIXED:                     6%  →  120 records
 *
 * Each record includes:
 *  - Patient demographics (id, name, age, gender, location, symptoms, vitals)
 *  - Simulated spectral data (SpectralDataPoint[])
 *  - Pre-computed DiagnosticResult
 *  - ML feature vector (mlFeatures: MLFeatureVector)
 *  - Ground-truth label (groundTruth)
 */

import { ScreeningRecord, PatientData, DiagnosticResult, SpectralDataPoint, MalariaDiagnosis, ParasitemiaSeverity, AnemiaSeverity } from '../types/spectro';

// ─── ML Feature Vector (flat, ready for model inference) ────────────────────
export interface MLFeatureVector {
  // Spectral statistics
  absorbance_mean: number;
  absorbance_std: number;
  absorbance_min: number;
  absorbance_max: number;
  absorbance_range: number;

  // Key channel absorbances (OD at specific wavelengths)
  od_660: number;   // Deoxy-Hb peak
  od_700: number;   // Reference
  od_750: number;   // Pre-isosbestic
  od_810: number;   // Isosbestic Hb
  od_850: number;   // Hemozoin peak
  od_880: number;   // Post-Hz slope
  od_940: number;   // Oxy-Hb
  od_1050: number;  // Tissue baseline

  // Hemozoin index
  hemozoin_od: number;   // od_850 minus baseline interpolated between 810 and 940
  hemozoin_index: number; // hemozoin_od * 1000

  // Spectral ratios
  ratio_850_810: number;   // Hz peak / isosbestic
  ratio_660_940: number;   // R-ratio for SpO2
  ratio_850_700: number;   // Hz / reference
  slope_810_940: number;   // dOD slope in Hb oxygen region

  // Component channel means
  hz_component_mean: number;
  oxy_hb_component_mean: number;
  deoxy_hb_component_mean: number;
  water_component_mean: number;

  // 1st derivative statistics
  derivative_mean: number;
  derivative_std: number;
  derivative_max_abs: number;

  // Patient vitals & demographics
  age: number;
  gender_male: number;   // 1 = Male, 0 = Female/Other
  temperature: number;
  fever_days: number;

  // Symptom flags (0/1)
  sym_fever: number;
  sym_chills: number;
  sym_sweating: number;
  sym_headache: number;
  sym_fatigue: number;
  sym_nausea: number;
  sym_body_ache: number;
  symptom_count: number;
}

export interface SyntheticRecord extends ScreeningRecord {
  mlFeatures: MLFeatureVector;
  groundTruth: {
    diagnosis: MalariaDiagnosis;
    hemozoinLevel: number;   // 0.0–1.0
    totalHb: number;         // g/dL (true input)
    trueSpo2: number;        // % (true input)
  };
}

// ─── Extinction coefficients (same as opticalPhysics.ts) ────────────────────
function getExtinctionHHb(lambda: number): number {
  if (lambda < 660) return 0.85 + (660 - lambda) * 0.002;
  if (lambda <= 810) return 0.85 - ((lambda - 660) / 150) * 0.55;
  return 0.30 - ((lambda - 810) / 290) * 0.12;
}

function getExtinctionHbO2(lambda: number): number {
  if (lambda < 660) return 0.12 - (660 - lambda) * 0.0003;
  if (lambda <= 810) return 0.12 + ((lambda - 660) / 150) * 0.18;
  if (lambda <= 940) return 0.30 + ((lambda - 810) / 130) * 0.28;
  return 0.58 - ((lambda - 940) / 160) * 0.15;
}

function getExtinctionHemozoin(lambda: number): number {
  const center = 852;
  const width = 38;
  const peak = Math.exp(-Math.pow((lambda - center) / width, 2));
  const broadAbsorption = 0.45 * Math.exp(-(lambda - 600) / 450);
  return broadAbsorption + 0.85 * peak;
}

function getExtinctionWater(lambda: number): number {
  if (lambda < 900) return 0.02;
  return 0.02 + 0.35 * Math.exp(-Math.pow((lambda - 980) / 45, 2));
}

function getTissueBaseline(lambda: number): number {
  return 0.40 * Math.pow(800 / lambda, 1.2);
}

// ─── Spectrum generation ─────────────────────────────────────────────────────
function generateSpectrum(
  hemozoinLevel: number,
  totalHb: number,
  spo2: number,
  noiseLevel = 0.003,
  rng: () => number = Math.random
): SpectralDataPoint[] {
  const points: SpectralDataPoint[] = [];
  const sO2Fraction = spo2 / 100;
  const hbFraction = totalHb / 14.0;

  for (let wl = 600; wl <= 1100; wl += 10) {
    const eHHb = getExtinctionHHb(wl);
    const eHbO2 = getExtinctionHbO2(wl);
    const eHz = getExtinctionHemozoin(wl);
    const eWater = getExtinctionWater(wl);
    const baseline = getTissueBaseline(wl);

    const deoxyComp = (1 - sO2Fraction) * hbFraction * eHHb * 0.75;
    const oxyComp = sO2Fraction * hbFraction * eHbO2 * 0.75;
    const hzComp = hemozoinLevel * eHz * 0.65;
    const waterComp = eWater * 0.25;

    const noise = (rng() - 0.5) * noiseLevel;
    const totalOD = baseline + deoxyComp + oxyComp + hzComp + waterComp + noise;

    points.push({
      wavelength: wl,
      absorbance: Number(Math.max(0.05, totalOD).toFixed(4)),
      hemozoinComponent: Number(hzComp.toFixed(4)),
      oxyHbComponent: Number(oxyComp.toFixed(4)),
      deoxyHbComponent: Number(deoxyComp.toFixed(4)),
      waterComponent: Number(waterComp.toFixed(4)),
      baseline: Number(baseline.toFixed(4)),
    });
  }

  // 1st derivative
  const step = 10;
  for (let i = 0; i < points.length; i++) {
    if (i === 0) {
      points[i].derivative1 = Number(((points[1].absorbance - points[0].absorbance) / step).toFixed(5));
    } else if (i === points.length - 1) {
      points[i].derivative1 = Number(((points[i].absorbance - points[i - 1].absorbance) / step).toFixed(5));
    } else {
      points[i].derivative1 = Number(((points[i + 1].absorbance - points[i - 1].absorbance) / (2 * step)).toFixed(5));
    }
  }

  return points;
}

// ─── Diagnostic result computation ───────────────────────────────────────────
function computeResult(
  spectrum: SpectralDataPoint[],
  feverDays: number,
  temperature: number,
  forcedDiagnosis?: MalariaDiagnosis
): DiagnosticResult {
  const getOD = (targetWl: number) => {
    const pt = spectrum.reduce((prev, curr) =>
      Math.abs(curr.wavelength - targetWl) < Math.abs(prev.wavelength - targetWl) ? curr : prev
    );
    return pt.absorbance;
  };

  const od660 = getOD(660);
  const od810 = getOD(810);
  const od850 = getOD(850);
  const od940 = getOD(940);

  const baseline850 = od810 + ((850 - 810) / (940 - 810)) * (od940 - od810);
  const hemozoinOD = Math.max(0, Number((od850 - baseline850).toFixed(4)));

  let calculatedHb = (od810 * 18.5) - 2.8;
  if (hemozoinOD > 0.015) {
    const degradationFactor = Math.min(0.55, hemozoinOD * 4.2);
    calculatedHb = calculatedHb * (1 - degradationFactor);
  }
  const hemoglobin = Number(Math.max(4.5, Math.min(17.5, calculatedHb)).toFixed(1));

  let anemiaSeverity: AnemiaSeverity = 'NORMAL';
  if (hemoglobin < 7.0) anemiaSeverity = 'SEVERE';
  else if (hemoglobin < 10.0) anemiaSeverity = 'MODERATE';
  else if (hemoglobin < 12.0) anemiaSeverity = 'MILD';

  const rRatio = od660 / Math.max(0.01, od940);
  const spo2 = Math.min(100, Math.max(85, Math.round(110 - 25 * rRatio)));
  const heartRate = Math.round(72 + (temperature > 37.5 ? (temperature - 37.0) * 10 : 0) + (Math.random() * 4 - 2));

  const THRESHOLD_HZ = 0.022;
  let diagnosis: MalariaDiagnosis = forcedDiagnosis ?? (hemozoinOD >= THRESHOLD_HZ ? 'POSITIVE_FALCIPARUM' : 'NEGATIVE');
  let species: DiagnosticResult['species'] = 'None';
  let confidence = 99.2;
  let parasitemia = 0.0;
  let parasitemiaSeverity: ParasitemiaSeverity = 'NONE';
  let parasiteDensity = 0;

  if (diagnosis !== 'NEGATIVE') {
    parasitemia = Number(Math.max(0.12, Math.min(4.8, ((hemozoinOD - 0.015) * 28.5))).toFixed(2));
    parasiteDensity = Math.round(parasitemia * 50000);

    if (parasitemia >= 2.0) parasitemiaSeverity = 'SEVERE';
    else if (parasitemia >= 1.0) parasitemiaSeverity = 'HIGH';
    else if (parasitemia >= 0.3) parasitemiaSeverity = 'MODERATE';
    else parasitemiaSeverity = 'LOW';

    if (diagnosis === 'POSITIVE_FALCIPARUM') {
      species = 'Plasmodium falciparum';
      confidence = Number((96.8 + Math.random() * 2.8).toFixed(1));
    } else if (diagnosis === 'POSITIVE_VIVAX') {
      species = 'Plasmodium vivax';
      confidence = Number((95.2 + Math.random() * 3.5).toFixed(1));
      parasitemia = Number(Math.max(0.12, Math.min(2.5, parasitemia * 0.72)).toFixed(2));
      parasiteDensity = Math.round(parasitemia * 50000);
    } else if (diagnosis === 'POSITIVE_MIXED') {
      species = 'Mixed (P. falciparum + P. vivax)';
      confidence = Number((94.5 + Math.random() * 4.5).toFixed(1));
    }
  } else {
    confidence = Number((98.5 + Math.random() * 1.4).toFixed(1));
  }

  const recommendation = (() => {
    if (diagnosis === 'NEGATIVE') return {
      category: 'Non-Malarial Case / Normal',
      firstLineDrug: 'Symptomatic Support (Paracetamol / Adequate Hydration)',
      dosageGuideline: 'Monitor body temperature. Re-screen if high fever persists >48 hours.',
      urgentReferral: false,
      notes: 'No optical hemozoin biocrystal signature detected.'
    };
    if (diagnosis === 'POSITIVE_FALCIPARUM') {
      const isSevere = parasitemiaSeverity === 'SEVERE' || anemiaSeverity === 'SEVERE';
      return {
        category: isSevere ? 'CRITICAL: Severe Falciparum Malaria' : 'High Risk: Uncomplicated P. falciparum',
        firstLineDrug: isSevere ? 'Inj. Artesunate (IV/IM) 2.4 mg/kg' : 'ACT-AL (Artemether 20mg + Lumefantrine 120mg)',
        dosageGuideline: isSevere
          ? 'Emergency IV Artesunate at 0h, 12h, 24h then once daily + Immediate Hospital Transfer.'
          : 'Age/weight-based oral ACT course + Single dose Primaquine on Day 2.',
        urgentReferral: isSevere,
        notes: isSevere ? 'URGENT: High parasitemia or severe anemia. Emergency referral required.' : 'Dominant Odisha strain. Start ACT immediately.'
      };
    }
    if (diagnosis === 'POSITIVE_VIVAX') {
      return {
        category: 'Moderate Risk: Plasmodium vivax Malaria',
        firstLineDrug: 'Chloroquine (25 mg/kg over 3 days) + Primaquine (0.25 mg/kg for 14 days)',
        dosageGuideline: 'Day 1: 10mg/kg base, Day 2: 10mg/kg, Day 3: 5mg/kg. 14-day Primaquine for radical cure.',
        urgentReferral: parasitemiaSeverity === 'SEVERE',
        notes: '14-day radical cure required to eradicate liver hypnozoites and prevent relapse.'
      };
    }
    return {
      category: 'Complex: Mixed Infection (P. falciparum + P. vivax)',
      firstLineDrug: 'ACT-AL (3-Day Course) + Primaquine (0.25 mg/kg for 14 days)',
      dosageGuideline: 'Full Artemisinin-based Combination Therapy first, then 14-day Primaquine course.',
      urgentReferral: true,
      notes: 'Dual species co-infection. Close clinical monitoring at PHC.'
    };
  })();

  return {
    diagnosis, confidence, species,
    parasitemiaPercentage: parasitemia, parasitemiaSeverity, parasiteDensityEstimate: parasiteDensity,
    hemoglobin, anemiaSeverity,
    hemozoinOpticalDensity: hemozoinOD, hemozoinIndex: Math.round(hemozoinOD * 1000),
    oxyHbRatio: Math.round(spo2), deoxyHbRatio: 100 - Math.round(spo2),
    spo2, heartRate,
    perfusionIndex: Number((3.5 + Math.random() * 2.5).toFixed(1)),
    signalQualityIndex: Math.round(94 + Math.random() * 5),
    icmrRecommendation: recommendation,
    scannedAt: new Date().toISOString(),
  };
}

// ─── ML Feature extraction ───────────────────────────────────────────────────
export function extractMLFeatures(spectrum: SpectralDataPoint[], patient: PatientData): MLFeatureVector {
  const abs = spectrum.map(p => p.absorbance);
  const derivs = spectrum.map(p => p.derivative1 ?? 0);

  const mean = (arr: number[]) => arr.reduce((s, v) => s + v, 0) / arr.length;
  const std = (arr: number[]) => {
    const m = mean(arr);
    return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length);
  };

  const getOD = (wl: number) => {
    const pt = spectrum.reduce((prev, curr) =>
      Math.abs(curr.wavelength - wl) < Math.abs(prev.wavelength - wl) ? curr : prev
    );
    return pt.absorbance;
  };

  const od660 = getOD(660);
  const od700 = getOD(700);
  const od750 = getOD(750);
  const od810 = getOD(810);
  const od850 = getOD(850);
  const od880 = getOD(880);
  const od940 = getOD(940);
  const od1050 = getOD(1050);

  const baseline850 = od810 + ((850 - 810) / (940 - 810)) * (od940 - od810);
  const hemozoin_od = Math.max(0, od850 - baseline850);

  const hzMean = mean(spectrum.map(p => p.hemozoinComponent ?? 0));
  const oxyMean = mean(spectrum.map(p => p.oxyHbComponent ?? 0));
  const deoxyMean = mean(spectrum.map(p => p.deoxyHbComponent ?? 0));
  const waterMean = mean(spectrum.map(p => p.waterComponent ?? 0));

  const syms = patient.symptoms;

  return {
    absorbance_mean: Number(mean(abs).toFixed(5)),
    absorbance_std: Number(std(abs).toFixed(5)),
    absorbance_min: Number(Math.min(...abs).toFixed(5)),
    absorbance_max: Number(Math.max(...abs).toFixed(5)),
    absorbance_range: Number((Math.max(...abs) - Math.min(...abs)).toFixed(5)),
    od_660: od660, od_700: od700, od_750: od750,
    od_810: od810, od_850: od850, od_880: od880,
    od_940: od940, od_1050: od1050,
    hemozoin_od: Number(hemozoin_od.toFixed(5)),
    hemozoin_index: Math.round(hemozoin_od * 1000),
    ratio_850_810: Number((od850 / Math.max(0.001, od810)).toFixed(5)),
    ratio_660_940: Number((od660 / Math.max(0.001, od940)).toFixed(5)),
    ratio_850_700: Number((od850 / Math.max(0.001, od700)).toFixed(5)),
    slope_810_940: Number(((od940 - od810) / 130).toFixed(6)),
    hz_component_mean: Number(hzMean.toFixed(5)),
    oxy_hb_component_mean: Number(oxyMean.toFixed(5)),
    deoxy_hb_component_mean: Number(deoxyMean.toFixed(5)),
    water_component_mean: Number(waterMean.toFixed(5)),
    derivative_mean: Number(mean(derivs).toFixed(6)),
    derivative_std: Number(std(derivs).toFixed(6)),
    derivative_max_abs: Number(Math.max(...derivs.map(Math.abs)).toFixed(6)),
    age: patient.age,
    gender_male: patient.gender === 'Male' ? 1 : 0,
    temperature: patient.temperature,
    fever_days: patient.feverDays,
    sym_fever: syms.fever ? 1 : 0,
    sym_chills: syms.chills ? 1 : 0,
    sym_sweating: syms.sweating ? 1 : 0,
    sym_headache: syms.headache ? 1 : 0,
    sym_fatigue: syms.fatigue ? 1 : 0,
    sym_nausea: syms.nausea ? 1 : 0,
    sym_body_ache: syms.bodyAche ? 1 : 0,
    symptom_count: Object.values(syms).filter(Boolean).length,
  };
}

// ─── Deterministic pseudo-RNG (seeded) ───────────────────────────────────────
function seededRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// ─── Name/location pools ─────────────────────────────────────────────────────
const ODISHA_NAMES_MALE = [
  'Ramesh Majhi', 'Suresh Naik', 'Dambaru Jani', 'Manoj Majhi', 'Bikash Patel',
  'Hemant Sabar', 'Laxman Gond', 'Pradeep Oram', 'Santosh Bhoi', 'Rabi Das',
  'Deepak Murmu', 'Ajay Munda', 'Pramod Sahu', 'Nitesh Kerketta', 'Binod Hembram',
  'Chandra Soren', 'Ashok Baiga', 'Dilip Khadia', 'Sanjay Paikra', 'Rakesh Panna',
  'Vijay Nag', 'Umesh Minj', 'Govind Toppo', 'Tarun Ekka', 'Subhash Barla',
  'Arun Tigga', 'Prabhat Xalxo', 'Nirmal Lakra', 'Shyam Kujur', 'Mukesh Tirkey',
  'Manish Oraon', 'Dilip Khalkho', 'Amit Dungdung', 'Vikas Kindo', 'Ranvir Tete',
  'Ranjit Kachhap', 'Phulchand Dung', 'Sunil Munda', 'Rohit Bilung', 'Naresh Mahato',
];
const ODISHA_NAMES_FEMALE = [
  'Sunita Sabar', 'Puspanjali Naik', 'Geeta Pradhan', 'Laxmi Gouda', 'Priyanka Sabar',
  'Rekha Majhi', 'Anita Sahu', 'Savitri Oram', 'Champa Bhoi', 'Durga Murmu',
  'Meena Munda', 'Sushila Kerketta', 'Basanti Hembram', 'Rita Soren', 'Paro Baiga',
  'Uma Khadia', 'Kalpana Paikra', 'Mamta Panna', 'Manju Nag', 'Shanti Minj',
  'Preeti Toppo', 'Kamla Ekka', 'Sabita Barla', 'Jyoti Tigga', 'Rohini Xalxo',
  'Bharati Lakra', 'Sarita Kujur', 'Nirmala Tirkey', 'Radha Oraon', 'Parvati Khalkho',
  'Sumitra Dungdung', 'Binita Kindo', 'Rupa Tete', 'Kajal Kachhap', 'Nalini Dung',
  'Seema Munda', 'Babita Bilung', 'Gayatri Mahato', 'Kavita Pradhan', 'Mira Patel',
];
const DISTRICTS = [
  { d: 'Rayagada', blocks: ['Gunupur', 'Bissam Cuttack', 'Kashipur', 'Chandragiri', 'Padmapur'] },
  { d: 'Koraput',  blocks: ['Laxmipur', 'Boipariguda', 'Koraput Town', 'Narayanpatna', 'Bandhugaon'] },
  { d: 'Malkangiri', blocks: ['Mathili', 'Motu', 'Korkunda', 'Chitrakonda', 'Malkangiri Town'] },
  { d: 'Kalahandi', blocks: ['Bhawanipatna', 'Junagarh', 'Narla', 'Dharmagarh', 'Lanjigarh'] },
  { d: 'Gajapati',  blocks: ['Mohana', 'Guma', 'Gosani', 'Nuagada', 'Rayagada'] },
  { d: 'Nuapada',   blocks: ['Nuapada Town', 'Khariar', 'Komna', 'Boden', 'Sinapali'] },
  { d: 'Mayurbhanj', blocks: ['Baripada', 'Udala', 'Jashipur', 'Bahalda', 'Bangriposi'] },
  { d: 'Sundargarh', blocks: ['Rourkela', 'Bonai', 'Gurundia', 'Bargaon', 'Lathikata'] },
];

// ─── Dataset generation ───────────────────────────────────────────────────────
function generateDataset(): SyntheticRecord[] {
  const records: SyntheticRecord[] = [];
  const rng = seededRng(42); // Deterministic seed for reproducibility

  // Distribution: NEGATIVE 38%, FALCIPARUM 38%, VIVAX 18%, MIXED 6%
  type DiagConfig = { diag: MalariaDiagnosis; count: number; hzMin: number; hzMax: number; hbMin: number; hbMax: number; spo2Min: number; spo2Max: number; feverMin: number; feverMax: number; tempMin: number; tempMax: number };
  const diagGroups: DiagConfig[] = [
    { diag: 'NEGATIVE',           count: 760, hzMin: 0.000, hzMax: 0.020, hbMin: 9.5,  hbMax: 17.5, spo2Min: 95, spo2Max: 100, feverMin: 0, feverMax: 1, tempMin: 36.2, tempMax: 37.8 },
    { diag: 'POSITIVE_FALCIPARUM',count: 760, hzMin: 0.080, hzMax: 0.850, hbMin: 4.5,  hbMax: 13.5, spo2Min: 85, spo2Max: 97,  feverMin: 2, feverMax: 8, tempMin: 38.0, tempMax: 40.8 },
    { diag: 'POSITIVE_VIVAX',     count: 360, hzMin: 0.030, hzMax: 0.450, hbMin: 7.0,  hbMax: 13.0, spo2Min: 88, spo2Max: 98,  feverMin: 2, feverMax: 7, tempMin: 37.8, tempMax: 40.2 },
    { diag: 'POSITIVE_MIXED',     count: 120, hzMin: 0.100, hzMax: 0.700, hbMin: 4.5,  hbMax: 11.5, spo2Min: 85, spo2Max: 95,  feverMin: 3, feverMax: 9, tempMin: 38.5, tempMax: 41.0 },
  ];

  const lerp = (min: number, max: number, t: number) => min + (max - min) * t;
  const now = Date.now();

  let recIdx = 0;
  for (const group of diagGroups) {
    for (let i = 0; i < group.count; i++) {
      const r1 = rng(), r2 = rng(), r3 = rng(), r4 = rng(), r5 = rng();
      const r6 = rng(), r7 = rng(), r8 = rng(), r9 = rng(), r10 = rng();

      const hemozoinLevel = lerp(group.hzMin, group.hzMax, r1);
      const totalHb = lerp(group.hbMin, group.hbMax, r2);
      const spo2 = Math.round(lerp(group.spo2Min, group.spo2Max, r3));
      const feverDays = Math.round(lerp(group.feverMin, group.feverMax, r4));
      const temperature = Number(lerp(group.tempMin, group.tempMax, r5).toFixed(1));
      const age = Math.round(lerp(5, 72, r6));
      const isMale = r7 < 0.52;
      const gender: 'Male' | 'Female' = isMale ? 'Male' : 'Female';

      const namePool = isMale ? ODISHA_NAMES_MALE : ODISHA_NAMES_FEMALE;
      const name = namePool[Math.floor(r8 * namePool.length)];

      const distInfo = DISTRICTS[Math.floor(r9 * DISTRICTS.length)];
      const block = distInfo.blocks[Math.floor(r10 * distInfo.blocks.length)];

      // Symptom logic – correlated with diagnosis
      const isPositive = group.diag !== 'NEGATIVE';
      const highLoad = group.diag === 'POSITIVE_FALCIPARUM' || group.diag === 'POSITIVE_MIXED';
      const syms = {
        fever:     isPositive ? rng() < 0.90 : rng() < 0.05,
        chills:    isPositive ? rng() < 0.75 : rng() < 0.04,
        sweating:  isPositive ? rng() < 0.70 : rng() < 0.05,
        headache:  isPositive ? rng() < 0.65 : rng() < 0.10,
        fatigue:   isPositive ? rng() < 0.80 : rng() < 0.12,
        nausea:    highLoad   ? rng() < 0.55 : rng() < 0.08,
        bodyAche:  isPositive ? rng() < 0.62 : rng() < 0.06,
      };

      const ashaId = `ASHA-OD-${distInfo.d.substring(0,3).toUpperCase()}-${100 + Math.floor(rng() * 900)}`;
      const patientId = `PT-2026-${String(1000 + recIdx).padStart(4, '0')}`;
      const timeOffset = Math.floor(rng() * 30 * 24 * 60 * 60 * 1000); // up to 30 days ago
      const timestamp = new Date(now - timeOffset);

      const patient: PatientData = {
        id: patientId,
        name,
        age,
        gender,
        district: distInfo.d,
        block,
        village: `Village-${recIdx + 1}`,
        ashaWorkerId: ashaId,
        feverDays,
        temperature,
        symptoms: syms,
      };

      const spectrum = generateSpectrum(hemozoinLevel, totalHb, spo2, 0.003, rng);
      const result = computeResult(spectrum, feverDays, temperature, group.diag);
      const mlFeatures = extractMLFeatures(spectrum, patient);

      records.push({
        id: `REC-2026-${String(recIdx + 1).padStart(4, '0')}`,
        timestamp: timestamp.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        patient,
        result: { ...result, scannedAt: timestamp.toISOString() },
        operatorId: ashaId,
        synced: rng() < 0.85,
        mlFeatures,
        groundTruth: {
          diagnosis: group.diag,
          hemozoinLevel: Number(hemozoinLevel.toFixed(4)),
          totalHb: Number(totalHb.toFixed(2)),
          trueSpo2: spo2,
        },
      });

      recIdx++;
    }
  }

  return records;
}

// ─── Export ───────────────────────────────────────────────────────────────────

/**
 * 2000-record synthetic dataset.
 * Distribution: NEGATIVE 38% | FALCIPARUM 38% | VIVAX 18% | MIXED 6%
 * Generated deterministically (seed = 42) for reproducibility.
 */
export const SYNTHETIC_RECORDS: SyntheticRecord[] = generateDataset();

/**
 * ScreeningRecord[] compatible slice for the UI (first 50 records as seed)
 * Replace generateInitialRecords() with this in App.tsx for a richer table.
 */
export const SYNTHETIC_SCREENING_RECORDS: ScreeningRecord[] = SYNTHETIC_RECORDS.slice(0, 50).map(r => ({
  id: r.id,
  timestamp: r.timestamp,
  patient: r.patient,
  result: r.result,
  operatorId: r.operatorId,
  synced: r.synced,
}));

/** Label encoder for ML classification (used in training pipeline) */
export const DIAGNOSIS_LABEL_MAP: Record<MalariaDiagnosis, number> = {
  NEGATIVE: 0,
  POSITIVE_VIVAX: 1,
  POSITIVE_FALCIPARUM: 2,
  POSITIVE_MIXED: 3,
};

export const DIAGNOSIS_LABEL_DECODE: MalariaDiagnosis[] = [
  'NEGATIVE', 'POSITIVE_VIVAX', 'POSITIVE_FALCIPARUM', 'POSITIVE_MIXED'
];

/** Feature names in same order as MLFeatureVector keys (for model training) */
export const ML_FEATURE_NAMES: (keyof MLFeatureVector)[] = [
  'absorbance_mean', 'absorbance_std', 'absorbance_min', 'absorbance_max', 'absorbance_range',
  'od_660', 'od_700', 'od_750', 'od_810', 'od_850', 'od_880', 'od_940', 'od_1050',
  'hemozoin_od', 'hemozoin_index',
  'ratio_850_810', 'ratio_660_940', 'ratio_850_700', 'slope_810_940',
  'hz_component_mean', 'oxy_hb_component_mean', 'deoxy_hb_component_mean', 'water_component_mean',
  'derivative_mean', 'derivative_std', 'derivative_max_abs',
  'age', 'gender_male', 'temperature', 'fever_days',
  'sym_fever', 'sym_chills', 'sym_sweating', 'sym_headache', 'sym_fatigue', 'sym_nausea', 'sym_body_ache', 'symptom_count',
];

/** Dataset summary statistics */
export const DATASET_STATS = {
  totalRecords: 2000,
  distribution: {
    NEGATIVE: 760,
    POSITIVE_FALCIPARUM: 760,
    POSITIVE_VIVAX: 360,
    POSITIVE_MIXED: 120,
  },
  featureCount: ML_FEATURE_NAMES.length,
  wavelengthRange: '600–1100nm',
  wavelengthStep: 10,
  spectralPoints: 51,
  seed: 42,
  paperReference: 'Non-Invasive NIR Spectrophotometric Malaria Detection, GIET University, Odisha',
};
