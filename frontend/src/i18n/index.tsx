import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export type Lang = "ja" | "en";

export const translations = {
  ja: {
    // ── App / Global ──
    appName: "Airi",
    appSubtitle: "Smart Layer v2.0",
    disclaimer: "⚠ 本システムの情報は参考目的です。最終判断は医療者が行ってください。",
    langToggle: "EN",

    // ── PatientSelect ──
    selectTitle: "患者を選択してください",
    selectSubtitle: "診察する患者を選んで Summary を生成します",
    btnSummary: "Summary",
    btnGenerating: "生成中...",
    colId: "患者ID",
    colName: "氏名",
    colAge: "年齢",
    colSex: "性別",
    colComplaint: "主訴",
    sexMale: "男性",
    sexFemale: "女性",
    selectPatientFirst: "患者を選択してください",
    noPatients: "患者データがありません",

    // ── Summary Modal ──
    summaryTitle: "患者サマリ",
    summaryClose: "閉じる",
    summaryLoading: "AIがサマリを生成中...",
    summaryError: "サマリの生成に失敗しました。",
    summaryOpenCard: "Smart Card を開く",

    // ── ClinicPilotCard ──
    mockMode: "📦 静的モックモード",
    generating: "⚡",
    generationDone: "✓ 生成完了",
    headerRisk: "HEADER — Risk Gauge",
    bodyRoadmap: "BODY — Clinical Roadmap (MedGen)",
    btnMockPrescribe: "💊 Mock Prescribe（NSAID）",
    btnPatientExplain: "📋 患者説明画面へ",
    backToSelect: "← 患者選択に戻る",
    allergyLabel: "⚠ アレルギー",
    male: "男性",
    female: "女性",

    // ── RiskGauge ──
    riskTitle: "リスクスコア",
    riskHigh: "高リスク",
    riskMedium: "中リスク",
    riskLow: "低リスク",
    evidencePath: "Evidence Path",
    secondaryRisks: "二次リスク",
    showEvidence: "根拠データを見る ▼",
    hideEvidence: "根拠データを隠す ▲",

    // ── RoadmapBullets ──
    roadmapTitle: "Clinical Roadmap",
    communicationTip: "コミュニケーションのヒント",
    priority: "優先度",
    high: "高",
    medium: "中",
    low: "低",

    // ── SentinelHUD ──
    sentinelRedTitle: "🔴 Sentinel Red — 禁忌検出",
    sentinelYellowTitle: "🟡 Sentinel Yellow — 相互作用注意",
    sentinelGreenTitle: "✅ Sentinel Green — 安全確認済み",
    sentinelSource: "情報源",
    sentinelDismiss: "確認済み",

    // ── PatientExplain ──
    explainTitle: "患者説明カード",
    explainGreeting: "今日の大切なポイント",
    explainNextStep: "次のステップ",
    explainConsentBtn: "✅ 理解度チェックへ進む",
    explainBack: "← 医師画面に戻る",

    // ── ConsentLens ──
    consentTitle: "理解度チェック",
    consentSubtitle: "今日の説明について教えてください",
    consentNote: "正直に答えていただくことで、より良いサポートができます。",
    consentSubmit: "✅ 送信して結果を見る",
    consentResultTitle: "理解度チェック完了",
    consentScore: "理解度スコア",
    consentGaps: "理解ギャップの詳細",
    consentReExplain: "医師への再説明推奨事項",
    consentEmotional: "感情状態",
    consentRecommendation: "推奨",
    consentBack: "← Smart Cardに戻る",
    consentFreeText: "その他、気になることや不安なことがあれば教えてください（任意）",
    consentFreeTextPlaceholder: "例：薬の副作用が心配です、次の検査がいつか忘れました...",
    consentQ1: "1. 今日の診察で、血圧についての説明は理解できましたか？",
    consentQ2: "2. 次回の受診時期について、分かりましたか？",
    consentQ3: "3. お薬の飲み方について、理解できましたか？",
    consentA1_1: "よく理解できた",
    consentA1_2: "だいたい理解できた",
    consentA1_3: "少し分からなかった",
    consentA1_4: "よく分からなかった",
    consentA2_1: "はい、分かりました",
    consentA2_2: "だいたい分かりました",
    consentA2_3: "少し不安です",
    consentA2_4: "分かりませんでした",
    consentA3_1: "よく理解できた",
    consentA3_2: "だいたい理解できた",
    consentA3_3: "少し不安がある",
    consentA3_4: "分からなかった",
    consentPriorityHigh: "高",
    consentPriorityMedium: "中",
    systemNote: "⚠ 本システムの情報は参考目的です。最終時判断は医療者が行ってください。",
  },

  en: {
    // ── App / Global ──
    appName: "Airi",
    appSubtitle: "Smart Layer v2.0",
    disclaimer: "⚠ This system is for reference only. Final decisions must be made by a licensed clinician.",
    langToggle: "JP",

    // ── PatientSelect ──
    selectTitle: "Select a Patient",
    selectSubtitle: "Choose a patient and generate a Summary",
    btnSummary: "Summary",
    btnGenerating: "Generating...",
    colId: "Patient ID",
    colName: "Name",
    colAge: "Age",
    colSex: "Sex",
    colComplaint: "Chief Complaint",
    sexMale: "Male",
    sexFemale: "Female",
    selectPatientFirst: "Please select a patient",
    noPatients: "No patient data available",

    // ── Summary Modal ──
    summaryTitle: "Patient Summary",
    summaryClose: "Close",
    summaryLoading: "AI is generating summary...",
    summaryError: "Failed to generate summary.",
    summaryOpenCard: "Open Smart Card",

    // ── ClinicPilotCard ──
    mockMode: "📦 Static Mock Mode",
    generating: "⚡",
    generationDone: "✓ Generation Complete",
    headerRisk: "HEADER — Risk Gauge",
    bodyRoadmap: "BODY — Clinical Roadmap (MedGen)",
    btnMockPrescribe: "💊 Mock Prescribe (NSAID)",
    btnPatientExplain: "📋 Patient Explain",
    backToSelect: "← Back to Patient List",
    allergyLabel: "⚠ Allergy",
    male: "Male",
    female: "Female",

    // ── RiskGauge ──
    riskTitle: "Risk Score",
    riskHigh: "High Risk",
    riskMedium: "Medium Risk",
    riskLow: "Low Risk",
    evidencePath: "Evidence Path",
    secondaryRisks: "Secondary Risks",
    showEvidence: "Show Evidence ▼",
    hideEvidence: "Hide Evidence ▲",

    // ── RoadmapBullets ──
    roadmapTitle: "Clinical Roadmap",
    communicationTip: "Communication Tip",
    priority: "Priority",
    high: "High",
    medium: "Medium",
    low: "Low",

    // ── SentinelHUD ──
    sentinelRedTitle: "🔴 Sentinel Red — Contraindication Detected",
    sentinelYellowTitle: "🟡 Sentinel Yellow — Drug Interaction Warning",
    sentinelGreenTitle: "✅ Sentinel Green — Safety Confirmed",
    sentinelSource: "Source",
    sentinelDismiss: "Acknowledged",

    // ── PatientExplain ──
    explainTitle: "Patient Explanation Card",
    explainGreeting: "Key Points for Today",
    explainNextStep: "Next Steps",
    explainConsentBtn: "✅ Proceed to Comprehension Check",
    explainBack: "← Back to Doctor View",

    // ── ConsentLens ──
    consentTitle: "Comprehension Check",
    consentSubtitle: "Please tell us about today's explanation",
    consentNote: "Your honest answers help us provide better support.",
    consentSubmit: "✅ Submit and View Results",
    consentResultTitle: "Comprehension Check Complete",
    consentScore: "Comprehension Score",
    consentGaps: "Comprehension Gap Details",
    consentReExplain: "Re-explanation Recommendations for Doctor",
    consentEmotional: "Emotional State",
    consentRecommendation: "Recommendation",
    consentBack: "← Back to Smart Card",
    consentFreeText: "Any other concerns or questions? (Optional)",
    consentFreeTextPlaceholder: "e.g., I'm worried about side effects, I forgot when the next test is...",
    consentQ1: "1. Did you understand the explanation about blood pressure today?",
    consentQ2: "2. Did you understand when your next appointment is?",
    consentQ3: "3. Did you understand how to take your medication?",
    consentA1_1: "Fully understood",
    consentA1_2: "Mostly understood",
    consentA1_3: "Partially unclear",
    consentA1_4: "Did not understand",
    consentA2_1: "Yes, understood",
    consentA2_2: "Mostly understood",
    consentA2_3: "A bit anxious",
    consentA2_4: "Did not understand",
    consentA3_1: "Fully understood",
    consentA3_2: "Mostly understood",
    consentA3_3: "A bit anxious",
    consentA3_4: "Did not understand",
    consentPriorityHigh: "High",
    consentPriorityMedium: "Med",
    systemNote: "⚠ This system is for reference only. Final decisions must be made by a licensed clinician.",
  },
} as const;

type TranslationKey = keyof typeof translations.ja;

interface I18nContextType {
  lang: Lang;
  t: (key: TranslationKey) => string;
  toggleLang: () => void;
}

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ja");

  const t = (key: TranslationKey): string => translations[lang][key] as string;

  const toggleLang = () => setLang((prev) => (prev === "ja" ? "en" : "ja"));

  return (
    <I18nContext.Provider value={{ lang, t, toggleLang }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
