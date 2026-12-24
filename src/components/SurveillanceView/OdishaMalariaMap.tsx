import React, { useState } from 'react';
import { ODISHA_DISTRICTS } from '../../data/mockData';
import { DistrictBurdenData } from '../../types/spectro';
import { MapPin } from 'lucide-react';

export const OdishaMalariaMap: React.FC = () => {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictBurdenData>(ODISHA_DISTRICTS[0]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-600" />
            <span>Odisha State Regional Surveillance Heatmap</span>
          </h3>
          <p className="text-xs text-slate-500">
            Real-time prevalence and screening counts across tribal endemic districts
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium">
          <span className="flex items-center gap-1 text-rose-700">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span> High Endemic (&gt;15%)
          </span>
          <span className="flex items-center gap-1 text-amber-700">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span> Moderate (5–15%)
          </span>
          <span className="flex items-center gap-1 text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Low (&lt;5%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Visual Map Grid */}
        <div className="lg:col-span-2 relative min-h-[300px] bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between overflow-hidden">
          <div className="relative h-full w-full min-h-[250px]">
            {ODISHA_DISTRICTS.map((dist) => {
              const isSelected = selectedDistrict.districtName === dist.districtName;
              const positivityRate = ((dist.positives / dist.totalScreened) * 100).toFixed(1);

              return (
                <button
                  key={dist.districtName}
                  onClick={() => setSelectedDistrict(dist)}
                  style={{
                    left: `${dist.coordinates.x}%`,
                    top: `${dist.coordinates.y}%`,
                  }}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all ${
                    isSelected ? 'scale-125 z-20' : 'hover:scale-110 z-10'
                  }`}
                >
                  <div className="relative flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-[10px] font-bold border-2 shadow-sm ${
                      dist.riskLevel === 'HIGH_ENDEMIC'
                        ? 'bg-rose-100 border-rose-500 text-rose-800'
                        : dist.riskLevel === 'MODERATE'
                        ? 'bg-amber-100 border-amber-500 text-amber-800'
                        : 'bg-emerald-100 border-emerald-500 text-emerald-800'
                    }`}>
                      {positivityRate}%
                    </div>

                    <span className="mt-1 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-800 font-semibold whitespace-nowrap shadow-sm">
                      {dist.districtName.split(' ')[0]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="relative text-[10px] font-mono text-slate-500 flex items-center justify-between pt-2 border-t border-slate-200/80">
            <span>Odisha Tribal Corridor Surveillance (Rayagada/Koraput Axis)</span>
            <span>Live Field Sync</span>
          </div>
        </div>

        {/* Selected District Detail Card */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                District Profile
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                selectedDistrict.riskLevel === 'HIGH_ENDEMIC'
                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                  : selectedDistrict.riskLevel === 'MODERATE'
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}>
                {selectedDistrict.riskLevel.replace('_', ' ')}
              </span>
            </div>

            <h4 className="text-sm font-extrabold text-slate-900">
              {selectedDistrict.districtName}
            </h4>
            <p className="text-xs text-slate-500">
              State: {selectedDistrict.state}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-2 bg-white rounded-lg border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">Total Screened:</span>
              <strong className="text-slate-800 font-mono">{selectedDistrict.totalScreened.toLocaleString()}</strong>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">Positives:</span>
              <strong className="text-rose-600 font-mono">
                {selectedDistrict.positives.toLocaleString()} ({((selectedDistrict.positives / selectedDistrict.totalScreened) * 100).toFixed(1)}%)
              </strong>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">P. falciparum:</span>
              <strong className="text-amber-700 font-mono">{selectedDistrict.falciparumPercentage}%</strong>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">Anemia Rate:</span>
              <strong className="text-teal-700 font-mono">{selectedDistrict.anemiaRate}%</strong>
            </div>
          </div>

          <div className="p-2.5 bg-teal-50 rounded-lg border border-teal-200 text-[11px] text-teal-800">
            <strong>Status:</strong> Frontline ASHA screening active in tribal primary health centers.
          </div>
        </div>

      </div>
    </div>
  );
};
