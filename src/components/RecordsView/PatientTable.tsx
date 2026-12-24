import React, { useState, useMemo } from 'react';
import { 
  Search, 
  FileSpreadsheet, 
  FileCode, 
  Eye, 
  RefreshCw,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Users,
  Activity,
  Droplet,
  CloudCheck,
  ArrowUpDown
} from 'lucide-react';
import { ScreeningRecord } from '../../types/spectro';
import { exportRecordsToCSV, exportRecordsToJSON } from '../../utils/exportUtils';

interface PatientTableProps {
  records: ScreeningRecord[];
  onSelectRecord: (record: ScreeningRecord) => void;
  onSyncRecords: () => void;
  isSyncing: boolean;
}

export const PatientTable: React.FC<PatientTableProps> = ({
  records,
  onSelectRecord,
  onSyncRecords,
  isSyncing
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'POSITIVE' | 'NEGATIVE'>('ALL');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');

  // Summary Metrics
  const stats = useMemo(() => {
    const total = records.length;
    const positives = records.filter(r => r.result.diagnosis !== 'NEGATIVE').length;
    const severeAnemia = records.filter(r => r.result.hemoglobin < 7.0).length;
    const syncedCount = records.filter(r => r.synced).length;
    return { total, positives, severeAnemia, syncedCount };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const matchesSearch = 
        r.patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.patient.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.patient.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.patient.block.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = 
        statusFilter === 'ALL' ? true :
        statusFilter === 'POSITIVE' ? r.result.diagnosis !== 'NEGATIVE' :
        r.result.diagnosis === 'NEGATIVE';

      const matchesDistrict = 
        districtFilter === 'ALL' ? true : r.patient.district === districtFilter;

      return matchesSearch && matchesStatus && matchesDistrict;
    });
  }, [records, searchTerm, statusFilter, districtFilter]);

  return (
    <div className="space-y-6 transition-colors duration-200">
      
      {/* Telemetry KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Encounters</span>
            <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">{stats.total}</div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">Logged field encounters</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Malaria Positives</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-3xl font-black font-mono text-rose-600 dark:text-rose-400">{stats.positives}</div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">
            {((stats.positives / Math.max(1, stats.total)) * 100).toFixed(1)}% test positivity rate
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Severe Anemia</span>
            <Droplet className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400">{stats.severeAnemia}</div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">Hb &lt; 7.0 g/dL high-risk alert</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Cloud Telemetry</span>
            <RefreshCw className={`w-4 h-4 text-emerald-600 dark:text-emerald-400 ${isSyncing ? 'animate-spin' : ''}`} />
          </div>
          <div className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400">{stats.syncedCount}</div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">Synced to State Health Portal</p>
        </div>

      </div>

      {/* Main Table Console Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        
        {/* Header & Export Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>Patient Screening Registry &amp; Field Telemetry</span>
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">
              Historical spectrophotometric diagnostic records
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onSyncRecords}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-teal-600' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Cloud'}</span>
            </button>

            <button
              onClick={() => exportRecordsToCSV(records)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/80 text-xs font-bold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => exportRecordsToJSON(records)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by patient name, ID, village, or district..."
              className="w-full bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-medium"
            />
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700 shrink-0">
            {(['ALL', 'POSITIVE', 'NEGATIVE'] as const).map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === status
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {status === 'ALL' ? 'All Encounters' : status === 'POSITIVE' ? 'Positives' : 'Negatives'}
              </button>
            ))}
          </div>

          {/* District Dropdown */}
          <div className="w-full sm:w-44 shrink-0">
            <select
              value={districtFilter}
              onChange={e => setDistrictFilter(e.target.value)}
              className="w-full bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-teal-500 font-semibold"
            >
              <option value="ALL">All Districts</option>
              <option value="Rayagada">Rayagada</option>
              <option value="Koraput">Koraput</option>
              <option value="Malkangiri">Malkangiri</option>
              <option value="Gajapati">Gajapati</option>
              <option value="Kalahandi">Kalahandi</option>
            </select>
          </div>

        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 dark:bg-slate-800/90 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200/80 dark:border-slate-700/80">
              <tr>
                <th className="py-3.5 px-5">Subject Name &amp; ID</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Diagnostic Classification</th>
                <th className="py-3.5 px-4">Parasitemia</th>
                <th className="py-3.5 px-4">Hemoglobin (Hb)</th>
                <th className="py-3.5 px-4">Screening Timestamp</th>
                <th className="py-3.5 px-5 text-right">Medical Slip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No clinical encounters match your search query.
                  </td>
                </tr>
              ) : (
                filteredRecords.slice(0, 100).map((record) => {
                  const isPos = record.result.diagnosis !== 'NEGATIVE';
                  const isPf = record.result.diagnosis === 'POSITIVE_FALCIPARUM';
                  const isPv = record.result.diagnosis === 'POSITIVE_VIVAX';
                  
                  const initials = record.patient.name
                    ? record.patient.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                    : 'PT';

                  return (
                    <tr key={record.id} className="hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors">
                      
                      {/* Patient Info with Avatar */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 font-mono ${
                            isPos 
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800' 
                              : 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800'
                          }`}>
                            {initials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">{record.patient.name || 'Anonymous Subject'}</div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {record.patient.id} • {record.patient.age}y / {record.patient.gender}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{record.patient.district}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[130px]">
                          {record.patient.block}
                        </div>
                      </td>

                      {/* Diagnosis */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            !isPos 
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : isPf
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              : isPv
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                              : 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          }`}>
                            {!isPos ? 'Negative' : isPf ? 'P. falciparum' : isPv ? 'P. vivax' : 'Mixed (Pf+Pv)'}
                          </span>
                          <span className="text-[11px] font-mono font-medium text-slate-400">
                            {record.result.confidence}%
                          </span>
                        </div>
                      </td>

                      {/* Parasitemia */}
                      <td className="py-3.5 px-4 font-mono">
                        <span className={`font-bold ${isPos ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}`}>
                          {record.result.parasitemiaPercentage.toFixed(2)}%
                        </span>
                        {isPos && (
                          <span className="text-[10px] text-slate-400 block font-normal">
                            ≈ {record.result.parasiteDensityEstimate.toLocaleString()} /µL
                          </span>
                        )}
                      </td>

                      {/* Hemoglobin */}
                      <td className="py-3.5 px-4 font-mono">
                        <span className={`font-bold ${
                          record.result.hemoglobin < 7 
                            ? 'text-rose-600 dark:text-rose-400' 
                            : record.result.hemoglobin < 11 
                            ? 'text-amber-600 dark:text-amber-400' 
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}>
                          {record.result.hemoglobin} g/dL
                        </span>
                        <span className="text-[10px] text-slate-400 block capitalize">
                          {record.result.anemiaSeverity.toLowerCase()}
                        </span>
                      </td>

                      {/* Timestamp */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-400 font-mono">
                        {record.timestamp}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => onSelectRecord(record)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>View Slip</span>
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-2">
          <span>Displaying {Math.min(100, filteredRecords.length)} of {filteredRecords.length} encounters</span>
          <span>Optical NIR Registry • GIET/ICMR Standard</span>
        </div>

      </div>

    </div>
  );
};
