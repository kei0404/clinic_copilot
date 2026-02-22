import { useNavigate, useParams } from "react-router-dom";
import { useSmartCardStream } from "../hooks/useSmartCardStream";
import { RiskGauge } from "./RiskGauge";
import { RoadmapBullets } from "./RoadmapBullets";
import { SentinelHUD } from "./SentinelHUD";
import { useI18n } from "../i18n";

interface ClinicPilotCardProps {
  patientId?: string;
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

export function ClinicPilotCard({ patientId: propPatientId }: ClinicPilotCardProps) {
  const { id: paramId } = useParams<{ id: string }>();
  const patientId = propPatientId ?? paramId ?? "P001";
  const navigate = useNavigate();
  const { t, toggleLang } = useI18n();
  const { data, mockPrescribe, dismissSentinel } = useSmartCardStream(patientId);

  const { patientInfo, riskAnalysis, communication, sentinelState, sentinelAlert, isLoading, isMockMode, status } = data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-black">Ai</span>
            </div>
            <div>
              <span className="text-base font-black text-slate-800">{t("appName")}</span>
              <span className="ml-1.5 text-xs text-slate-400">{t("appSubtitle")}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isMockMode && (
              <span className="text-xs bg-amber-100 text-amber-700 ring-1 ring-amber-300 px-2 py-0.5 rounded-full font-medium">
                {t("mockMode")}
              </span>
            )}
            {isLoading && status && (
              <span className="text-xs bg-blue-100 text-blue-700 ring-1 ring-blue-300 px-2 py-1 rounded-full font-medium animate-pulse">
                {t("generating")} {status.message}
              </span>
            )}
            {!isLoading && (
              <span className="text-xs bg-green-100 text-green-700 ring-1 ring-green-300 px-2 py-0.5 rounded-full font-medium">
                {t("generationDone")}
              </span>
            )}
            <button
              onClick={toggleLang}
              className="text-xs font-bold bg-white ring-1 ring-slate-200 text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-all"
            >
              {t("langToggle")}
            </button>
          </div>
        </div>

        {/* 患者リストに戻るボタン */}
        <button
          onClick={() => navigate("/")}
          className="mb-3 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          {t("backToSelect")}
        </button>

        {/* 患者情報ヘッダー */}
        {patientInfo ? (
          <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200 mb-4 fade-in-up">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-black text-slate-800">{patientInfo.name}</h1>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {patientInfo.patient_id}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-0.5">
                  {patientInfo.age}歳 / 
                  {patientInfo.sex === "male" ? t("male") : t("female")} —{" "}
                  {patientInfo.chief_complaint}
                </p>
              </div>
              <div className="text-right">
                {patientInfo.allergies?.length > 0 && (
                  <span className="text-xs bg-red-50 text-red-600 ring-1 ring-red-200 px-2 py-1 rounded-full font-medium">
                    {t("allergyLabel")}: {patientInfo.allergies[0].substance}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200 mb-4">
            <SkeletonBlock className="h-6 w-48 mb-2" />
            <SkeletonBlock className="h-4 w-64" />
          </div>
        )}

        {/* Risk Gauge */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              {t("headerRisk")}
            </span>
          </div>
          {riskAnalysis ? (
            <RiskGauge
              riskScore={riskAnalysis.risk_score}
              riskPercentage={riskAnalysis.risk_percentage}
              riskCategory={riskAnalysis.risk_category}
              evidencePath={riskAnalysis.evidence_path ?? []}
              secondaryRisks={riskAnalysis.secondary_risks ?? []}
              causalSummary={riskAnalysis.causal_summary ?? ""}
            />
          ) : (
            <div className="bg-red-50 rounded-xl p-4 ring-1 ring-red-200">
              <SkeletonBlock className="h-8 w-32 mb-3" />
              <SkeletonBlock className="h-2 w-full mb-2" />
              <SkeletonBlock className="h-4 w-3/4" />
            </div>
          )}
        </div>

        {/* Clinical Roadmap */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              {t("bodyRoadmap")}
            </span>
          </div>
          {communication ? (
            <RoadmapBullets
              roadmap={communication.roadmap ?? []}
              communicationTip={communication.communication_tip ?? ""}
            />
          ) : (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="bg-white rounded-xl p-4 ring-1 ring-slate-200">
                  <SkeletonBlock className="h-4 w-3/4 mb-2" />
                  <SkeletonBlock className="h-3 w-full mb-1" />
                  <SkeletonBlock className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sentinel HUD */}
        <div className="mb-4">
          <SentinelHUD
            state={sentinelState}
            alertMessage={sentinelAlert?.message ?? ""}
            sourceInstitution={sentinelAlert?.sourceInstitution ?? ""}
            sourceDate={sentinelAlert?.sourceDate ?? ""}
            onDismiss={dismissSentinel}
          />
        </div>

        {/* アクションボタン */}
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => mockPrescribe("イブプロフェン")}
            className="flex-1 bg-slate-800 text-white text-sm font-bold py-3 px-4 rounded-xl hover:bg-slate-700 active:scale-95 transition-all"
          >
            {t("btnMockPrescribe")}
          </button>
          <button
            onClick={() => navigate(`/patient/${patientId}/explain`)}
            disabled={!communication}
            className="flex-1 bg-blue-600 text-white text-sm font-bold py-3 px-4 rounded-xl hover:bg-blue-500 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t("btnPatientExplain")}
          </button>
        </div>

        {/* 免責 */}
        <p className="mt-4 text-center text-xs text-slate-400 leading-relaxed">
          {t("disclaimer")}
        </p>
      </div>
    </div>
  );
}
