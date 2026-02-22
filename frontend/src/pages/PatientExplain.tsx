import { useNavigate, useParams } from "react-router-dom";
import { FALLBACK_COMMUNICATION, FALLBACK_PATIENT_INFO } from "../mock/fallback_data";
import { useI18n } from "../i18n";

function getPatientCard() {
  try {
    const stored = sessionStorage.getItem("airi_patient_card");
    if (stored) return JSON.parse(stored);
  } catch {}
  return FALLBACK_COMMUNICATION.patient_card;
}

function getPatientInfo() {
  try {
    const stored = sessionStorage.getItem("airi_patient_info");
    if (stored) return JSON.parse(stored);
  } catch {}
  return FALLBACK_PATIENT_INFO;
}

export function PatientExplain() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { t, toggleLang } = useI18n();
  const patientCard = getPatientCard();
  const patientInfo = getPatientInfo();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col p-6 md:p-10">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
            <span className="text-white text-base font-black">Ai</span>
          </div>
          <div>
            <p className="text-xs text-blue-500 font-medium">Airi — {t("explainTitle")}</p>
            <p className="text-sm font-bold text-slate-700">{patientInfo.name} 様</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleLang}
            className="text-xs font-bold bg-white ring-1 ring-slate-200 text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-all"
          >
            {t("langToggle")}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            {t("explainBack")}
          </button>
        </div>
      </div>

      {/* メインカード */}
      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full">
        {/* 挨拶 */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-6 fade-in-up">
          <div className="text-4xl mb-4">👋</div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight mb-3">
            {patientCard.greeting}
          </h1>
          <p className="text-base md:text-lg text-slate-600 leading-relaxed">
            {patientCard.summary}
          </p>
        </div>

        {/* 今日のポイント */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-6 fade-in-up">
          <h2 className="text-lg font-black text-slate-700 mb-5 flex items-center gap-2">
            <span className="text-2xl">📝</span>
            {t("explainGreeting")}
          </h2>
          <div className="space-y-4">
            {patientCard.key_points?.map((point: string, idx: number) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-black">{idx + 1}</span>
                </div>
                <p className="text-base md:text-lg text-slate-700 leading-relaxed pt-0.5">
                  {point}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 次のステップ */}
        <div className="bg-blue-600 rounded-3xl p-8 shadow-lg mb-6 fade-in-up">
          <h2 className="text-lg font-black text-white mb-3 flex items-center gap-2">
            <span className="text-2xl">📅</span>
            {t("explainNextStep")}
          </h2>
          <p className="text-base md:text-lg text-blue-100 leading-relaxed">
            {patientCard.next_steps}
          </p>
        </div>

        {/* 理解度チェックボタン */}
        <button
          onClick={() => navigate(`/patient/${id}/consent`)}
          className="w-full bg-slate-800 text-white text-lg font-bold py-5 rounded-2xl hover:bg-slate-700 active:scale-95 transition-all shadow-lg"
        >
          {t("explainConsentBtn")}
        </button>

        {/* 免責 */}
        <p className="mt-4 text-center text-xs text-slate-400">
          {t("systemNote")}
        </p>
      </div>
    </div>
  );
}
