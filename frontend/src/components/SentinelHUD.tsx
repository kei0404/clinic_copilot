import type { SentinelState } from "../hooks/useSmartCardStream";

interface SentinelHUDProps {
  state: SentinelState;
  alertMessage: string;
  sourceInstitution: string;
  sourceDate: string;
  onDismiss: () => void;
}

export function SentinelHUD({
  state,
  alertMessage,
  sourceInstitution,
  sourceDate,
  onDismiss,
}: SentinelHUDProps) {
  // Dormant: 完全非表示（DOMにボーダーすら残さない）
  if (state === "dormant") return null;

  const isRed = state === "red";

  return (
    <div
      className={`rounded-xl p-4 fade-in-up ${
        isRed
          ? "bg-red-600 sentinel-pulse ring-2 ring-red-400"
          : "bg-amber-50 ring-2 ring-amber-400"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">{isRed ? "🔴" : "🟡"}</span>
          <div>
            <p
              className={`text-sm font-bold leading-snug ${
                isRed ? "text-white" : "text-amber-900"
              }`}
            >
              {isRed ? "安全警告" : "注意"}
            </p>
            <p
              className={`mt-1 text-xs leading-relaxed ${
                isRed ? "text-red-100" : "text-amber-800"
              }`}
            >
              {alertMessage}
            </p>
            {sourceInstitution && (
              <p
                className={`mt-1.5 text-xs font-medium ${
                  isRed ? "text-red-200" : "text-amber-600"
                }`}
              >
                出典: {sourceInstitution}
                {sourceDate && ` / ${sourceDate}`}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onDismiss}
          className={`flex-shrink-0 text-xs px-2 py-1 rounded-lg font-medium transition-colors ${
            isRed
              ? "bg-red-500 text-white hover:bg-red-400"
              : "bg-amber-200 text-amber-800 hover:bg-amber-300"
          }`}
        >
          確認済み
        </button>
      </div>
    </div>
  );
}
