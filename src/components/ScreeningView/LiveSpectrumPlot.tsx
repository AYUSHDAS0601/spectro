import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine 
} from 'recharts';
import { SpectralDataPoint, OpticalChannelReading } from '../../types/spectro';
import { FlaskConical, Eye, EyeOff, Info } from 'lucide-react';

interface LiveSpectrumPlotProps {
  spectrum: SpectralDataPoint[];
  channels: OpticalChannelReading[];
  isScanning: boolean;
}

export const LiveSpectrumPlot: React.FC<LiveSpectrumPlotProps> = ({
  spectrum,
  channels,
  isScanning
}) => {
  const [showComponents, setShowComponents] = useState(true);

  return (
    <div className="space-y-4">
      
      {/* Informational Intro Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>NIR Spectral Absorption Analysis (600nm – 1100nm)</span>
              {isScanning && (
                <span className="flex items-center gap-1 text-[10px] text-teal-700 font-medium bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-ping"></span>
                  Reading Sensor
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500">
              Non-invasive optical extinction profile isolating the <strong className="text-rose-600">850nm Hemozoin biocrystal peak</strong> from Oxy-Hb (940nm) &amp; Deoxy-Hb (660nm).
            </p>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setShowComponents(!showComponents)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          {showComponents ? <EyeOff className="w-3.5 h-3.5 text-slate-600" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showComponents ? 'Hide Components' : 'Show Biomarkers'}</span>
        </button>
      </div>

      {/* Main Chart Container */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="h-72 w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={spectrum} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="odLightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="hzLightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0.0}/>
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="wavelength" 
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
                unit="nm"
                tickLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis 
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
                tickLine={{ stroke: '#cbd5e1' }}
                domain={[0, 'dataMax + 0.1']}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  borderColor: '#e2e8f0', 
                  borderRadius: '0.75rem',
                  fontSize: '11px',
                  color: '#0f172a',
                  boxShadow: '0 4px 15px -2px rgba(0, 0, 0, 0.08)'
                }}
                formatter={(val: any, name: string) => {
                  if (typeof val !== 'number') return [val, name];
                  const labels: Record<string, string> = {
                    absorbance: 'Total Absorbance',
                    hemozoinComponent: 'Hemozoin Biocrystal (Hz)',
                    oxyHbComponent: 'Oxy-Hemoglobin (HbO2)',
                    deoxyHbComponent: 'Deoxy-Hemoglobin (HHb)',
                    baseline: 'Tissue Scatter Baseline'
                  };
                  return [`${val.toFixed(3)} OD`, labels[name] || name];
                }}
                labelFormatter={(label) => `Wavelength: ${label} nm`}
              />

              {/* Key Diagnostic Reference Lines */}
              <ReferenceLine x={660} stroke="#ef4444" strokeDasharray="3 3" label={{ value: '660nm (HHb)', fill: '#ef4444', fontSize: 9, position: 'top' }} />
              <ReferenceLine x={810} stroke="#10b981" strokeDasharray="3 3" label={{ value: '810nm (Isosbestic)', fill: '#059669', fontSize: 9, position: 'top' }} />
              <ReferenceLine x={850} stroke="#e11d48" strokeWidth={2} label={{ value: '850nm (Hemozoin Peak)', fill: '#e11d48', fontSize: 10, position: 'insideTopLeft' }} />
              <ReferenceLine x={940} stroke="#8b5cf6" strokeDasharray="3 3" label={{ value: '940nm (HbO2)', fill: '#7c3aed', fontSize: 9, position: 'top' }} />

              {/* Total Absorbance Area */}
              <Area 
                type="monotone" 
                dataKey="absorbance" 
                stroke="#0f766e" 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#odLightGradient)" 
                name="absorbance"
              />

              {/* Biomarker components */}
              {showComponents && (
                <>
                  <Area 
                    type="monotone" 
                    dataKey="hemozoinComponent" 
                    stroke="#e11d48" 
                    strokeWidth={2} 
                    fillOpacity={1}
                    fill="url(#hzLightGradient)" 
                    name="hemozoinComponent"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="oxyHbComponent" 
                    stroke="#7c3aed" 
                    strokeWidth={1.5} 
                    fill="none" 
                    strokeDasharray="4 2"
                    name="oxyHbComponent"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="deoxyHbComponent" 
                    stroke="#ef4444" 
                    strokeWidth={1.5} 
                    fill="none" 
                    strokeDasharray="4 2"
                    name="deoxyHbComponent"
                  />
                </>
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Optical Channel Readings */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
          {channels.slice(0, 4).map(ch => (
            <div key={ch.wavelength} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-700 text-[11px] truncate">{ch.label}</span>
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ch.color }}></span>
              </div>
              <div className="font-mono text-slate-900 font-bold text-sm">
                {ch.absorbance.toFixed(3)} <span className="text-[10px] text-slate-500 font-normal">OD</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
