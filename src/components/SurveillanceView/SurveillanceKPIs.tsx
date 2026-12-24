import React from 'react';
import { 
  Users, 
  ShieldAlert, 
  IndianRupee, 
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import { ODISHA_DISTRICTS } from '../../data/mockData';

export const SurveillanceKPIs: React.FC = () => {
  const totalScreened = ODISHA_DISTRICTS.reduce((acc, d) => acc + d.totalScreened, 0);
  const totalPositives = ODISHA_DISTRICTS.reduce((acc, d) => acc + d.positives, 0);
  const overallPositivity = ((totalPositives / totalScreened) * 100).toFixed(1);
  const weightedPf = (
    ODISHA_DISTRICTS.reduce((acc, d) => acc + (d.positives * d.falciparumPercentage), 0) / totalPositives
  ).toFixed(1);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* Total Screened */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between text-slate-500 mb-1.5">
          <span className="text-xs font-semibold">Total Screenings</span>
          <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-slate-900 font-mono">
          {totalScreened.toLocaleString()}
        </div>
        <p className="text-[11px] text-emerald-700 mt-1 font-medium">
          ↑ 24.5% surveillance coverage
        </p>
      </div>

      {/* Confirmed Positives */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between text-slate-500 mb-1.5">
          <span className="text-xs font-semibold">Positivity Rate</span>
          <div className="p-2 rounded-lg bg-rose-50 text-rose-700">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-rose-600 font-mono">
            {overallPositivity}%
          </span>
          <span className="text-xs text-slate-500 font-mono">
            ({totalPositives.toLocaleString()})
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          High tribal endemicity zones
        </p>
      </div>

      {/* P. falciparum share */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between text-slate-500 mb-1.5">
          <span className="text-xs font-semibold">P. falciparum Share</span>
          <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-amber-700 font-mono">
            {weightedPf}%
          </span>
          <span className="text-[11px] text-slate-500 font-mono">
            (Dominant)
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          High-risk lethal parasite strain
        </p>
      </div>

      {/* Estimated Field Savings */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between text-slate-500 mb-1.5">
          <span className="text-xs font-semibold">Estimated Savings</span>
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
            <IndianRupee className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-emerald-700 font-mono">
          ₹1.94 Cr
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          Zero consumables &amp; reagents
        </p>
      </div>
    </div>
  );
};
