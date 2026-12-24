import React, { useState, useMemo } from 'react';
import {
  Brain,
  BarChart2,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ChevronRight,
  Table,
} from 'lucide-react';
import { TrainedModel, ModelBenchmark } from '../../ml/model';
import { MLPrediction } from '../../ml/model';
import { MLFeatureVector } from '../../data/syntheticDataset';
import { DATASET_STATS } from '../../data/syntheticDataset';
import { MalariaDiagnosis } from '../../types/spectro';

interface MLDashboardProps {
  /** Trained best model + all benchmarks, or null if not yet trained */
  bestModel: TrainedModel | null;
  allBenchmarks: ModelBenchmark[] | null;
  isTraining: boolean;
  lastPrediction: MLPrediction | null;
  currentFeatures: MLFeatureVector | null;
  onTrainModels: () => void;
  onRunMLPrediction: () => void;
}

const DIAG_COLOR: Record<MalariaDiagnosis, string> = {
  NEGATIVE: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  POSITIVE_FALCIPARUM: 'text-rose-700 bg-rose-50 border-rose-200',
  POSITIVE_VIVAX: 'text-amber-700 bg-amber-50 border-amber-200',
  POSITIVE_MIXED: 'text-purple-700 bg-purple-50 border-purple-200',
};

const DIAG_LABEL: Record<MalariaDiagnosis, string> = {
  NEGATIVE: 'Negative',
  POSITIVE_FALCIPARUM: 'P. falciparum',
  POSITIVE_VIVAX: 'P. vivax',
  POSITIVE_MIXED: 'Mixed (Pf+Pv)',
};

function AccuracyBar({ value, color = 'bg-teal-500' }: { value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
      <span className="text-xs font-mono font-bold text-slate-700 w-12 text-right">
        {(value * 100).toFixed(1)}%
      </span>
    </div>
  );
}

export const MLDashboard: React.FC<MLDashboardProps> = ({
  bestModel,
  allBenchmarks,
  isTraining,
  lastPrediction,
  currentFeatures,
  onTrainModels,
  onRunMLPrediction,
}) => {
  const [showConfMatrix, setShowConfMatrix] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  const displayedBench = useMemo(() => {
    if (!allBenchmarks) return null;
    return allBenchmarks.find(b => b.modelName === (selectedModel ?? bestModel?.name)) ?? allBenchmarks[0];
  }, [allBenchmarks, selectedModel, bestModel]);

  const diagLabels: MalariaDiagnosis[] = ['NEGATIVE', 'POSITIVE_FALCIPARUM', 'POSITIVE_VIVAX', 'POSITIVE_MIXED'];

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">ML Diagnostic Engine</h2>
              <p className="text-xs text-slate-500">3 algorithms trained on {DATASET_STATS.totalRecords.toLocaleString()} synthetic records · {DATASET_STATS.featureCount} features</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {bestModel && currentFeatures && (
              <button
                onClick={onRunMLPrediction}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Run ML Prediction
              </button>
            )}
            <button
              onClick={onTrainModels}
              disabled={isTraining}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {isTraining ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Brain className="w-3.5 h-3.5" />
              )}
              {isTraining ? 'Training…' : bestModel ? 'Re-train' : 'Train Models'}
            </button>
          </div>
        </div>

        {/* Dataset stats strip */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Records', value: '2,000' },
            { label: 'NEGATIVE', value: '760' },
            { label: 'P. falciparum', value: '760' },
            { label: 'P. vivax + Mixed', value: '480' },
          ].map(stat => (
            <div key={stat.label} className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">{stat.label}</div>
              <div className="text-lg font-black font-mono text-slate-900 mt-0.5">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Model Comparison */}
      {allBenchmarks ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-teal-600" />
              Model Comparison (80/20 Test Set)
            </h3>
            {bestModel && (
              <div className="flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                <Award className="w-3 h-3" />
                Best: {bestModel.name.split(' ')[0]}
              </div>
            )}
          </div>

          <div className="space-y-3">
            {allBenchmarks.map(bench => (
              <div
                key={bench.modelName}
                onClick={() => setSelectedModel(bench.modelName)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  bench.modelName === (selectedModel ?? bestModel?.name)
                    ? 'border-teal-300 bg-teal-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    {bench.accuracy === Math.max(...allBenchmarks.map(b => b.accuracy)) && (
                      <Award className="w-3.5 h-3.5 text-teal-600" />
                    )}
                    <span className="text-xs font-semibold text-slate-800">{bench.modelName}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{bench.trainTimeMs}ms</span>
                </div>
                <AccuracyBar
                  value={bench.accuracy}
                  color={bench.accuracy === Math.max(...allBenchmarks.map(b => b.accuracy)) ? 'bg-teal-500' : 'bg-slate-400'}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xs">
          {isTraining ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
              <p className="text-sm font-semibold text-slate-700">Training 3 ML models on 1,600 records…</p>
              <p className="text-xs text-slate-500">Gaussian Naive Bayes · kNN (k=7) · Gradient Boosting (80 rounds)</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Brain className="w-10 h-10 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">Models not yet trained</p>
              <p className="text-xs text-slate-500 max-w-sm">Click "Train Models" to train and benchmark all 3 algorithms on the 2,000-record synthetic dataset.</p>
              <button
                onClick={onTrainModels}
                className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Brain className="w-3.5 h-3.5" />
                Train Now
              </button>
            </div>
          )}
        </div>
      )}

      {/* Per-Class F1 Scores */}
      {displayedBench && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Per-Class F1 Scores — {displayedBench.modelName.split(' ')[0]}
            </h3>
            <button
              onClick={() => setShowConfMatrix(!showConfMatrix)}
              className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800 font-semibold cursor-pointer"
            >
              <Table className="w-3.5 h-3.5" />
              {showConfMatrix ? 'Hide' : 'Confusion Matrix'}
              <ChevronRight className={`w-3 h-3 transition-transform ${showConfMatrix ? 'rotate-90' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {diagLabels.map(diag => (
              <div key={diag} className={`p-2.5 rounded-lg border ${DIAG_COLOR[diag]} flex items-center gap-2`}>
                <div className="flex-1">
                  <div className="text-[10px] font-semibold opacity-80">{DIAG_LABEL[diag]}</div>
                  <AccuracyBar value={displayedBench.f1PerClass[diag]} color="bg-current opacity-40" />
                </div>
                <span className="text-sm font-black font-mono">{(displayedBench.f1PerClass[diag] * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>

          {/* Confusion Matrix */}
          {showConfMatrix && (
            <div className="mt-3 overflow-x-auto">
              <p className="text-[10px] text-slate-500 mb-2 font-medium">Rows = Actual · Columns = Predicted</p>
              <table className="text-xs w-full">
                <thead>
                  <tr>
                    <th className="text-left text-slate-500 font-medium pr-2 pb-1">↓Actual / Pred→</th>
                    {diagLabels.map(d => (
                      <th key={d} className="text-center pb-1 px-2 font-bold text-slate-700 text-[10px]">
                        {DIAG_LABEL[d].split(' ')[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayedBench.confusionMatrix.map((row, i) => (
                    <tr key={i}>
                      <td className="pr-2 py-1 text-[10px] font-medium text-slate-600">{DIAG_LABEL[diagLabels[i]]}</td>
                      {row.map((val, j) => (
                        <td
                          key={j}
                          className={`text-center px-2 py-1 rounded font-mono font-bold text-[11px] ${
                            i === j
                              ? 'bg-teal-100 text-teal-900'
                              : val > 0
                              ? 'bg-rose-50 text-rose-700'
                              : 'text-slate-400'
                          }`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Live ML Prediction Result */}
      {lastPrediction && (
        <div className={`border rounded-2xl p-5 shadow-xs ${DIAG_COLOR[lastPrediction.diagnosis]}`}>
          <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
            {lastPrediction.diagnosis === 'NEGATIVE'
              ? <CheckCircle2 className="w-4 h-4" />
              : <AlertTriangle className="w-4 h-4" />}
            ML Prediction Result
            <span className="ml-auto text-[10px] font-normal opacity-70">{lastPrediction.modelUsed}</span>
          </h3>

          <div className="text-xl font-black mb-1">{DIAG_LABEL[lastPrediction.diagnosis]}</div>
          <div className="text-sm font-semibold opacity-80 mb-4">{lastPrediction.confidence}% Confidence</div>

          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(lastPrediction.probabilities) as [MalariaDiagnosis, number][]).map(([diag, prob]) => (
              <div key={diag} className="bg-white/60 rounded-lg p-2 border border-current/10">
                <div className="text-[10px] font-medium opacity-80 mb-1">{DIAG_LABEL[diag]}</div>
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 bg-black/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-current rounded-full transition-all"
                      style={{ width: `${prob}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold font-mono">{prob}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
