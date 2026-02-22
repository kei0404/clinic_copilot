interface RoadmapItem {
  priority: number;
  action: string;
  detail: string;
  guideline_ref: string;
  source_document: string;
}

interface RoadmapBulletsProps {
  roadmap: RoadmapItem[];
  communicationTip: string;
}

const PRIORITY_COLORS = [
  "bg-blue-600",
  "bg-indigo-500",
  "bg-violet-500",
];

export function RoadmapBullets({ roadmap, communicationTip }: RoadmapBulletsProps) {
  return (
    <div className="space-y-3">
      {/* 3箇条ロードマップ */}
      {roadmap.map((item, idx) => (
        <div
          key={idx}
          className="bg-white rounded-xl p-4 ring-1 ring-slate-200 fade-in-up"
          style={{ animationDelay: `${idx * 0.1}s` }}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex-shrink-0 w-7 h-7 rounded-full ${PRIORITY_COLORS[idx] ?? "bg-slate-500"} flex items-center justify-center`}
            >
              <span className="text-white text-xs font-black">{item.priority}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 leading-snug">{item.action}</p>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">{item.detail}</p>
              {/* インライン参照 */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 ring-1 ring-blue-200 px-2 py-0.5 rounded-full">
                  <span>📋</span>
                  {item.guideline_ref}
                </span>
                <span className="inline-flex items-center gap-1 text-xs bg-slate-50 text-slate-600 ring-1 ring-slate-200 px-2 py-0.5 rounded-full">
                  <span>📄</span>
                  {item.source_document}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* コミュニケーションTip */}
      {communicationTip && (
        <div className="bg-amber-50 rounded-xl p-4 ring-1 ring-amber-200 fade-in-up">
          <div className="flex items-start gap-2">
            <span className="text-lg flex-shrink-0">💬</span>
            <div>
              <p className="text-xs font-bold text-amber-800 mb-1">コミュニケーションTip（MedGen）</p>
              <p className="text-xs text-amber-700 leading-relaxed">{communicationTip}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
