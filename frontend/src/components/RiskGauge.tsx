import { useState } from "react";

interface EvidencePoint {
  institution: string;
  date: string;
  value: string;
}

interface EvidencePathItem {
  metric: string;
  trend: string;
  data_points: EvidencePoint[];
  clinical_significance: string;
}

interface SecondaryRisk {
  category: string;
  score: string;
  percentage: number;
}

interface RiskGaugeProps {
  riskScore: string;
  riskPercentage: number;
  riskCategory: string;
  evidencePath: EvidencePathItem[];
  secondaryRisks: SecondaryRisk[];
  causalSummary: string;
}

const RISK_COLORS: Record<string, { bg: string; text: string; ring: string; bar: string }> = {
  High: {
    bg: "bg-red-50",
    text: "text-red-700",
    ring: "ring-red-200",
    bar: "bg-red-500",
  },
  Medium: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    ring: "ring-amber-200",
    bar: "bg-amber-500",
  },
  Low: {
    bg: "bg-green-50",
    text: "text-green-700",
    ring: "ring-green-200",
    bar: "bg-green-500",
  },
};

export function RiskGauge({
  riskScore,
  riskPercentage,
  riskCategory,
  evidencePath,
  secondaryRisks,
  causalSummary,
}: RiskGaugeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const colors = RISK_COLORS[riskScore] ?? RISK_COLORS.Medium;

  return (
    <div className={`rounded-xl p-4 ${colors.bg} ring-1 ${colors.ring} fade-in-up`}>
      {/* メインリスクスコア */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              ModAstera リスクエンジン
            </span>
            <span className="text-lg font-bold text-slate-800">{riskCategory}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className={`text-3xl font-black ${colors.text}`}>{riskPercentage}%</div>
            <div
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} ring-1 ${colors.ring}`}
            >
              {riskScore === "High" ? "高リスク" : riskScore === "Medium" ? "中リスク" : "低リスク"}
            </div>
          </div>
        </div>
      </div>

      {/* プログレスバー */}
      <div className="mt-3 h-2 bg-white/60 rounded-full overflow-hidden">
        <div
          className={`h-full ${colors.bar} rounded-full transition-all duration-1000`}
          style={{ width: `${riskPercentage}%` }}
        />
      </div>

      {/* 因果サマリ */}
      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{causalSummary}</p>

      {/* サブリスク */}
      {secondaryRisks && secondaryRisks.length > 0 && (
        <div className="mt-3 flex gap-2 flex-wrap">
          {secondaryRisks.map((r) => {
            const c = RISK_COLORS[r.score] ?? RISK_COLORS.Medium;
            return (
              <span
                key={r.category}
                className={`text-xs px-2 py-1 rounded-full ${c.bg} ${c.text} ring-1 ${c.ring}`}
              >
                {r.category}: {r.percentage}%
              </span>
            );
          })}
        </div>
      )}

      {/* Evidence Path トグル */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`mt-3 flex items-center gap-1 text-xs font-semibold ${colors.text} hover:opacity-70 transition-opacity`}
      >
        <span className="text-sm">{isExpanded ? "▾" : "▸"}</span>
        Evidence Path（根拠データ）を{isExpanded ? "閉じる" : "展開する"}
      </button>

      {/* Evidence Path 展開 */}
      {isExpanded && (
        <div className="mt-3 space-y-3 fade-in-up">
          {evidencePath.map((item, idx) => (
            <div key={idx} className="bg-white/70 rounded-lg p-3 ring-1 ring-white">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-slate-700">{item.metric}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    item.trend.includes("上昇")
                      ? "bg-red-100 text-red-600"
                      : "bg-blue-100 text-blue-600"
                  }`}
                >
                  {item.trend}
                </span>
              </div>
              <div className="space-y-1">
                {item.data_points.map((dp, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
                    <span className="font-medium text-slate-700">{dp.value}</span>
                    <span className="text-slate-400">—</span>
                    <span>{dp.institution}</span>
                    <span className="text-slate-400">{dp.date}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500 italic">{item.clinical_significance}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
