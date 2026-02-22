import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../i18n";

interface PatientRow {
  patient_id: string;
  name: string;
  age: number;
  sex: string;
  chief_complaint: string;
}

// 患者リスト（バックエンドから取得 or フォールバック）
const FALLBACK_PATIENTS: PatientRow[] = [
  { patient_id: "P001", name: "田中一郎", age: 68, sex: "male", chief_complaint: "定期検診" },
  { patient_id: "P002", name: "山田花子", age: 52, sex: "female", chief_complaint: "動悸・息切れ" },
  { patient_id: "P003", name: "鈴木太郎", age: 45, sex: "male", chief_complaint: "腰痛・膝関節痛" },
];

interface SummaryData {
  patient_id: string;
  patient_name: string;
  summary: string;
  key_risks: string[];
  urgent_actions: string[];
  medications_count: number;
  latest_vitals: Record<string, string>;
}

export function PatientSelect() {
  const { t, toggleLang } = useI18n();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleSummary = async () => {
    if (!selectedId) return;
    setIsLoading(true);
    setError(null);
    setSummaryData(null);

    try {
      const res = await fetch(`/api/summary/${selectedId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SummaryData = await res.json();
      setSummaryData(data);
      setShowModal(true);
    } catch (e) {
      setError(t("summaryError"));
      setShowModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedPatient = FALLBACK_PATIENTS.find((p) => p.patient_id === selectedId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white text-base font-black">Ai</span>
            </div>
            <div>
              <span className="text-lg font-black text-slate-800">{t("appName")}</span>
              <span className="ml-2 text-xs text-slate-400">{t("appSubtitle")}</span>
            </div>
          </div>
          <button
            onClick={toggleLang}
            className="text-xs font-bold bg-white ring-1 ring-slate-200 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-all shadow-sm"
          >
            {t("langToggle")}
          </button>
        </div>

        {/* タイトル */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-800">{t("selectTitle")}</h1>
          <p className="text-sm text-slate-500 mt-1">{t("selectSubtitle")}</p>
        </div>

        {/* 患者テーブル */}
        <div className="bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden shadow-sm mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide w-8"></th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">{t("colId")}</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">{t("colName")}</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">{t("colAge")}</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">{t("colSex")}</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">{t("colComplaint")}</th>
              </tr>
            </thead>
            <tbody>
              {FALLBACK_PATIENTS.map((patient) => {
                const isSelected = selectedId === patient.patient_id;
                return (
                  <tr
                    key={patient.patient_id}
                    onClick={() => setSelectedId(patient.patient_id)}
                    className={`cursor-pointer transition-all border-b border-slate-100 last:border-0 ${
                      isSelected
                        ? "bg-blue-50 ring-inset ring-2 ring-blue-400"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected ? "border-blue-600 bg-blue-600" : "border-slate-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                        {patient.patient_id}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">{patient.name}</td>
                    <td className="px-4 py-3 text-slate-600">{patient.age}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.sex === "male" ? t("sexMale") : t("sexFemale")}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{patient.chief_complaint}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* アクションエリア */}
        <div className="flex gap-3">
          <button
            onClick={handleSummary}
            disabled={!selectedId || isLoading}
            className="flex-1 bg-blue-600 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-blue-500 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {t("btnGenerating")}
              </>
            ) : (
              <>📋 {t("btnSummary")}</>
            )}
          </button>
          <button
            onClick={() => selectedId && navigate(`/card/${selectedId}`)}
            disabled={!selectedId}
            className="flex-1 bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-slate-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            ⚡ Smart Card
          </button>
        </div>

        {!selectedId && (
          <p className="text-center text-xs text-slate-400 mt-3">{t("selectPatientFirst")}</p>
        )}

        {/* 免責 */}
        <p className="mt-6 text-center text-xs text-slate-400 leading-relaxed">{t("disclaimer")}</p>
      </div>

      {/* Summary モーダル */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto">
            {/* モーダルヘッダー */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-800">{t("summaryTitle")}</h2>
                {selectedPatient && (
                  <p className="text-sm text-slate-500 mt-0.5">
                    {selectedPatient.name} ({selectedPatient.patient_id})
                  </p>
                )}
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition-all"
              >
                ✕
              </button>
            </div>

            {/* モーダルコンテンツ */}
            <div className="p-5">
              {isLoading && (
                <div className="flex flex-col items-center py-8 gap-3">
                  <svg className="animate-spin w-8 h-8 text-blue-600" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <p className="text-sm text-slate-500">{t("summaryLoading")}</p>
                </div>
              )}

              {error && !isLoading && (
                <div className="bg-red-50 ring-1 ring-red-200 rounded-xl p-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              {summaryData && !isLoading && (
                <div className="space-y-4">
                  {/* AI サマリ本文 */}
                  <div className="bg-blue-50 ring-1 ring-blue-200 rounded-xl p-4">
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {summaryData.summary}
                    </p>
                  </div>

                  {/* 主要リスク */}
                  {summaryData.key_risks?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                        🔴 Key Risks
                      </h3>
                      <ul className="space-y-1">
                        {summaryData.key_risks.map((risk, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                            <span className="text-red-500 mt-0.5">•</span>
                            {risk}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 緊急アクション */}
                  {summaryData.urgent_actions?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                        ⚡ Urgent Actions
                      </h3>
                      <ul className="space-y-1">
                        {summaryData.urgent_actions.map((action, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                            <span className="text-amber-500 mt-0.5">→</span>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 最新バイタル */}
                  {summaryData.latest_vitals && Object.keys(summaryData.latest_vitals).length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                        📊 Latest Vitals
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(summaryData.latest_vitals).map(([key, val]) => (
                          <div key={key} className="bg-slate-50 rounded-lg p-2.5 ring-1 ring-slate-200">
                            <p className="text-xs text-slate-500">{key}</p>
                            <p className="text-sm font-bold text-slate-800">{val}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Smart Card へ */}
                  <button
                    onClick={() => {
                      setShowModal(false);
                      navigate(`/card/${selectedId}`);
                    }}
                    className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-500 active:scale-95 transition-all text-sm"
                  >
                    {t("summaryOpenCard")} →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
