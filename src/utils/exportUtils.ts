import { ScreeningRecord } from '../types/spectro';

export function exportRecordsToCSV(records: ScreeningRecord[]): void {
  const headers = [
    'Record ID',
    'Timestamp',
    'Patient ID',
    'Patient Name',
    'Age',
    'Gender',
    'District',
    'Block',
    'Village',
    'ASHA Worker ID',
    'Fever Days',
    'Temperature (°C)',
    'Diagnosis',
    'Species',
    'Confidence (%)',
    'Parasitemia (%)',
    'Parasitemia Severity',
    'Estimated Parasites/µL',
    'Hemoglobin (g/dL)',
    'Anemia Severity',
    'Hemozoin OD (850nm)',
    'SpO2 (%)',
    'Heart Rate (BPM)',
    'First Line Drug (ICMR)',
    'Urgent Referral Required',
    'Operator Unit'
  ];

  const rows = records.map(r => [
    `"${r.id}"`,
    `"${r.timestamp}"`,
    `"${r.patient.id}"`,
    `"${r.patient.name}"`,
    r.patient.age,
    `"${r.patient.gender}"`,
    `"${r.patient.district}"`,
    `"${r.patient.block}"`,
    `"${r.patient.village}"`,
    `"${r.patient.ashaWorkerId}"`,
    r.patient.feverDays,
    r.patient.temperature,
    `"${r.result.diagnosis}"`,
    `"${r.result.species}"`,
    r.result.confidence,
    r.result.parasitemiaPercentage,
    `"${r.result.parasitemiaSeverity}"`,
    r.result.parasiteDensityEstimate,
    r.result.hemoglobin,
    `"${r.result.anemiaSeverity}"`,
    r.result.hemozoinOpticalDensity,
    r.result.spo2,
    r.result.heartRate,
    `"${r.result.icmrRecommendation.firstLineDrug}"`,
    r.result.icmrRecommendation.urgentReferral ? 'YES' : 'NO',
    `"${r.operatorId}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `SPECTRO_SCAN_Field_Records_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportRecordsToJSON(records: ScreeningRecord[]): void {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(records, null, 2))}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `SPECTRO_SCAN_Export_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
