import { DiagnosticResult, MalariaDiagnosis, OpticalChannelReading, ParasitemiaSeverity, AnemiaSeverity, SpectralDataPoint } from '../types/spectro';

/**
 * Optical Physics & Extinction Coefficients for Blood Components in NIR Window (600nm - 1100nm)
 */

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
  const broadAbsorption = 0.45 * Math.exp(- (lambda - 600) / 450);
  return broadAbsorption + 0.85 * peak;
}

function getExtinctionWater(lambda: number): number {
  if (lambda < 900) return 0.02;
  return 0.02 + 0.35 * Math.exp(-Math.pow((lambda - 980) / 45, 2));
}

function getTissueBaseline(lambda: number): number {
  return 0.40 * Math.pow(800 / lambda, 1.2);
}

/**
 * Generate continuous NIR absorption spectrum (600nm - 1100nm)
 */
export function generateSpectrum(
  hemozoinLevel: number, // 0.0 (clean) to 1.0 (heavy)
  totalHb: number = 13.5, // g/dL
  spo2: number = 98, // %
  noiseLevel: number = 0.003
): SpectralDataPoint[] {
  const points: SpectralDataPoint[] = [];
  const startWavelength = 600;
  const endWavelength = 1100;
  const step = 10;

  const sO2Fraction = spo2 / 100;
  const hbFraction = totalHb / 14.0;

  for (let wl = startWavelength; wl <= endWavelength; wl += step) {
    const eHHb = getExtinctionHHb(wl);
    const eHbO2 = getExtinctionHbO2(wl);
    const eHz = getExtinctionHemozoin(wl);
    const eWater = getExtinctionWater(wl);
    const baseline = getTissueBaseline(wl);

    const deoxyComp = (1 - sO2Fraction) * hbFraction * eHHb * 0.75;
    const oxyComp = sO2Fraction * hbFraction * eHbO2 * 0.75;
    const hzComp = hemozoinLevel * eHz * 0.65;
    const waterComp = eWater * 0.25;

    const noise = (Math.random() - 0.5) * noiseLevel;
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

  // Calculate 1st derivative dOD / dlambda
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

/**
 * Key Optical Channel Absorbance Readings
 */
export function getChannelReadings(spectrum: SpectralDataPoint[]): OpticalChannelReading[] {
  const targetWavelengths = [
    { wl: 660, label: '660nm (Deoxy-Hb)', color: '#ef4444' },
    { wl: 700, label: '700nm (Reference)', color: '#f97316' },
    { wl: 750, label: '750nm (Pre-Isosbestic)', color: '#eab308' },
    { wl: 810, label: '810nm (Isosbestic Hb)', color: '#10b981' },
    { wl: 850, label: '850nm (Hemozoin Peak)', color: '#06b6d4' },
    { wl: 880, label: '880nm (Post-Hz Slope)', color: '#3b82f6' },
    { wl: 940, label: '940nm (Oxy-Hb)', color: '#8b5cf6' },
    { wl: 1050, label: '1050nm (Tissue Baseline)', color: '#ec4899' },
  ];

  return targetWavelengths.map(({ wl, label, color }) => {
    const point = spectrum.reduce((prev, curr) => 
      Math.abs(curr.wavelength - wl) < Math.abs(prev.wavelength - wl) ? curr : prev
    );

    return {
      wavelength: wl,
      absorbance: point.absorbance,
      label,
      color
    };
  });
}

/**
 * AI Diagnostic & Hematology Engine
 */
export function computeDiagnosticResult(
  spectrum: SpectralDataPoint[],
  feverDays: number = 2,
  temperature: number = 38.2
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

  // Baseline interpolation for 850nm (between 810nm and 940nm)
  const baseline850 = od810 + ((850 - 810) / (940 - 810)) * (od940 - od810);
  const hemozoinOD = Math.max(0, Number((od850 - baseline850).toFixed(4)));

  // Hemoglobin calculation using Isosbestic 810nm channel
  let calculatedHb = (od810 * 18.5) - 2.8;
  calculatedHb = Math.max(4.5, Math.min(17.5, calculatedHb));

  if (hemozoinOD > 0.015) {
    const degradationFactor = Math.min(0.55, hemozoinOD * 4.2);
    calculatedHb = calculatedHb * (1 - degradationFactor);
  }
  const hemoglobin = Number(calculatedHb.toFixed(1));

  let anemiaSeverity: AnemiaSeverity = 'NORMAL';
  if (hemoglobin < 7.0) anemiaSeverity = 'SEVERE';
  else if (hemoglobin < 10.0) anemiaSeverity = 'MODERATE';
  else if (hemoglobin < 12.0) anemiaSeverity = 'MILD';

  const rRatio = od660 / Math.max(0.01, od940);
  const spo2 = Math.min(100, Math.max(85, Math.round(110 - 25 * rRatio)));
  const heartRate = Math.round(72 + (temperature > 37.5 ? (temperature - 37.0) * 10 : 0) + (Math.random() * 4 - 2));

  let diagnosis: MalariaDiagnosis = 'NEGATIVE';
  let species: DiagnosticResult['species'] = 'None';
  let confidence = 99.2;
  let parasitemia = 0.0;
  let parasitemiaSeverity: ParasitemiaSeverity = 'NONE';
  let parasiteDensity = 0;

  const THRESHOLD_HZ = 0.022;

  if (hemozoinOD >= THRESHOLD_HZ) {
    parasitemia = Number(((hemozoinOD - 0.015) * 28.5).toFixed(2));
    parasitemia = Math.max(0.12, Math.min(4.8, parasitemia));
    parasiteDensity = Math.round(parasitemia * 50000);

    if (parasitemia >= 2.0) parasitemiaSeverity = 'SEVERE';
    else if (parasitemia >= 1.0) parasitemiaSeverity = 'HIGH';
    else if (parasitemia >= 0.3) parasitemiaSeverity = 'MODERATE';
    else parasitemiaSeverity = 'LOW';

    const pfScore = (hemozoinOD * 1.4) + (feverDays >= 2 ? 0.25 : 0.1);
    
    if (pfScore > 0.12) {
      if (Math.random() < 0.08) {
        diagnosis = 'POSITIVE_MIXED';
        species = 'Mixed (P. falciparum + P. vivax)';
        confidence = Number((94.5 + Math.random() * 4.5).toFixed(1));
      } else {
        diagnosis = 'POSITIVE_FALCIPARUM';
        species = 'Plasmodium falciparum';
        confidence = Number((96.8 + Math.random() * 2.8).toFixed(1));
      }
    } else {
      diagnosis = 'POSITIVE_VIVAX';
      species = 'Plasmodium vivax';
      confidence = Number((95.2 + Math.random() * 3.5).toFixed(1));
    }
  } else {
    confidence = Number((98.5 + Math.random() * 1.4).toFixed(1));
  }

  let recommendation = {
    category: 'Non-Malarial Case / Normal',
    firstLineDrug: 'Symptomatic Support (Paracetamol / Adequate Hydration)',
    dosageGuideline: 'Monitor body temperature. Re-screen if high fever persists >48 hours.',
    urgentReferral: false,
    notes: 'No optical hemozoin biocrystal signature detected. Vitals within normal reference range.'
  };

  if (diagnosis === 'POSITIVE_FALCIPARUM') {
    const isSevere = parasitemiaSeverity === 'SEVERE' || anemiaSeverity === 'SEVERE';
    recommendation = {
      category: isSevere ? 'CRITICAL: Severe Falciparum Malaria' : 'High Risk: Uncomplicated P. falciparum',
      firstLineDrug: isSevere ? 'Inj. Artesunate (IV/IM) 2.4 mg/kg' : 'ACT-AL (Artemether 20mg + Lumefantrine 120mg) 3-Day Course',
      dosageGuideline: isSevere
        ? 'Emergency IV Artesunate at 0h, 12h, 24h then once daily + Immediate Hospital Transfer.'
        : 'Age/weight-based oral ACT course + Single dose Primaquine (0.25 mg/kg) on Day 2 for gametocyte clearance.',
      urgentReferral: isSevere,
      notes: isSevere 
        ? 'URGENT: High parasitemia (>2%) or severe anemia detected. Initiate emergency referral to District Hospital / CHC.'
        : 'Dominant Odisha strain (85%). Start ACT immediately to prevent cerebral progression.'
    };
  } else if (diagnosis === 'POSITIVE_VIVAX') {
    recommendation = {
      category: 'Moderate Risk: Plasmodium vivax Malaria',
      firstLineDrug: 'Chloroquine (25 mg/kg over 3 days) + Primaquine (0.25 mg/kg for 14 days)',
      dosageGuideline: 'Day 1: 10mg/kg base, Day 2: 10mg/kg, Day 3: 5mg/kg. Followed by 14-day Primaquine for radical anti-relapse cure.',
      urgentReferral: parasitemiaSeverity === 'SEVERE',
      notes: '14-day radical cure required to eradicate liver hypnozoites and prevent relapse.'
    };
  } else if (diagnosis === 'POSITIVE_MIXED') {
    recommendation = {
      category: 'Complex: Mixed Infection (P. falciparum + P. vivax)',
      firstLineDrug: 'ACT-AL (3-Day Course) + Primaquine (0.25 mg/kg for 14 days)',
      dosageGuideline: 'Treat with full Artemisinin-based Combination Therapy first, then continue 14-day Primaquine course.',
      urgentReferral: true,
      notes: 'Dual species co-infection. Close clinical monitoring required at Primary Health Centre (PHC).'
    };
  }

  return {
    diagnosis,
    confidence,
    species,
    parasitemiaPercentage: parasitemia,
    parasitemiaSeverity,
    parasiteDensityEstimate: parasiteDensity,
    hemoglobin,
    anemiaSeverity,
    hemozoinOpticalDensity: hemozoinOD,
    hemozoinIndex: Math.round(hemozoinOD * 1000),
    oxyHbRatio: Math.round(spo2),
    deoxyHbRatio: 100 - Math.round(spo2),
    spo2,
    heartRate,
    perfusionIndex: Number((3.5 + Math.random() * 2.5).toFixed(1)),
    signalQualityIndex: Math.round(94 + Math.random() * 5),
    icmrRecommendation: recommendation,
    scannedAt: new Date().toISOString(),
  };
}
