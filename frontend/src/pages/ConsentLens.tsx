import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useI18n } from "../i18n";

interface ConsentResult {
  understanding_score: number;
  gaps: { topic: string; concern: string; priority: string }[];
  re_explanation_needed: string[];
  emotional_state: string;
  recommendation: string;
}

export function ConsentLens() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { t, toggleLang } = useI18n();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [freeText, setFreeText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<ConsentResult | null>(null);

  // 翻訳キーを使った質問・選択肢の定義
  const QUESTIONS = [
    {
      id: "q1",
      question: t("consentQ1"),
      options: [t("consentA1_1"), t("consentA1_2"), t("consentA1_3"), t("consentA1_4")],
    },
    {
      id: "q2",
      question: t("consentQ2"),
      options: [t("consentA2_1"), t("consentA2_2"), t("consentA2_3"), t("consentA2_4")],
    },
    {
      id: "q3",
      question: t("consentQ3"),
      options: [t("consentA3_1"), t("consentA3_2"), t("consentA3_3"), t("consentA3_4")],
    },
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const answerList = QUESTIONS.map((q) => ({
      question: q.question,
      answer: answers[q.id] ?? "未回答",
    }));

    try {
      const res = await fetch("/api/consent-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: id ?? "P001",
          answers: answerList,
          free_text: freeText,
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({
        understanding_score: 70,
        gaps: [
          { topic: "血圧管理", concern: "薬の飲み忘れについて不安がある", priority: "high" },
          { topic: "次回受診", concern: "3ヶ月後の受診日程が不明確", priority: "medium" },
        ],
        re_explanation_needed: ["血圧の目標値について", "薬の飲み方と副作用"],
        emotional_state: "少し不安あり",
        recommendation: "血圧管理と服薬方法について再度説明することをお勧めします。",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const allAnswered = QUESTIONS.every((q) => answers[q.id]);

  if (result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 p-6 md:p-10">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
                <span className="text-white text-base font-black">Ai</span>
              </div>
              <div>
                <p className="text-xs text-blue-500 font-medium">Airi — Consent-Lens</p>
                <p className="text-sm font-bold text-slate-700">{t("consentResultTitle")}</p>
              </div>
            </div>
            <button
              onClick={toggleLang}
              className="text-xs font-bold bg-white ring-1 ring-slate-200 text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-all"
            >
              {t("langToggle")}
            </button>
          </div>

          {/* 理解度スコア */}
          <div className="bg-white rounded-3xl p-8 shadow-lg mb-6 fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-slate-700">{t("consentScore")}</h2>
              <span
                className={`text-3xl font-black ${
                  result.understanding_score >= 80
                    ? "text-green-600"
                    : result.understanding_score >= 60
                    ? "text-amber-600"
                    : "text-red-600"
                }`}
              >
                {result.understanding_score}%
              </span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  result.understanding_score >= 80
                    ? "bg-green-500"
                    : result.understanding_score >= 60
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${result.understanding_score}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-slate-500">
              {t("consentEmotional")}: <span className="font-medium text-slate-700">{result.emotional_state}</span>
            </p>
          </div>

          {/* 再説明推奨（医師向け） */}
          {result.re_explanation_needed?.length > 0 && (
            <div className="bg-amber-50 rounded-3xl p-8 shadow-lg mb-6 ring-1 ring-amber-200 fade-in-up">
              <h2 className="text-base font-black text-amber-800 mb-4 flex items-center gap-2">
                <span>⚠</span> {t("consentReExplain")}
              </h2>
              <ul className="space-y-2">
                {result.re_explanation_needed.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-amber-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-amber-800 font-medium border-t border-amber-200 pt-3">
                💡 {result.recommendation}
              </p>
            </div>
          )}

          {/* 理解ギャップ */}
          {result.gaps?.length > 0 && (
            <div className="bg-white rounded-3xl p-8 shadow-lg mb-6 fade-in-up">
              <h2 className="text-base font-black text-slate-700 mb-4">{t("consentGaps")}</h2>
              <div className="space-y-3">
                {result.gaps.map((gap, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span
                      className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-bold ${
                        gap.priority === "high"
                          ? "bg-red-100 text-red-600"
                          : "bg-amber-100 text-amber-600"
                      }`}
                    >
                      {gap.priority === "high" ? t("consentPriorityHigh") : t("consentPriorityMedium")}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-700">{gap.topic}</p>
                      <p className="text-xs text-slate-500">{gap.concern}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => navigate("/")}
            className="w-full bg-blue-600 text-white text-base font-bold py-4 rounded-2xl hover:bg-blue-500 active:scale-95 transition-all"
          >
            {t("consentBack")}
          </button>

          <p className="mt-4 text-center text-xs text-slate-400">{t("systemNote")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
              <span className="text-white text-base font-black">Ai</span>
            </div>
            <div>
              <p className="text-xs text-blue-500 font-medium">Airi — Consent-Lens</p>
              <p className="text-sm font-bold text-slate-700">{t("consentTitle")}</p>
            </div>
          </div>
          <button
            onClick={toggleLang}
            className="text-xs font-bold bg-white ring-1 ring-slate-200 text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-all"
          >
            {t("langToggle")}
          </button>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-lg mb-6">
          <h1 className="text-xl font-black text-slate-800 mb-2">{t("consentSubtitle")}</h1>
          <p className="text-sm text-slate-500 mb-6">{t("consentNote")}</p>

          {/* 選択式問題 */}
          <div className="space-y-6">
            {QUESTIONS.map((q) => (
              <div key={q.id}>
                <p className="text-base font-bold text-slate-700 mb-3">{q.question}</p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`text-left text-sm py-3 px-4 rounded-xl border-2 transition-all ${
                        answers[q.id] === opt
                          ? "border-blue-500 bg-blue-50 text-blue-700 font-medium"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* 自由記述 */}
          <div className="mt-6">
            <label className="block text-base font-bold text-slate-700 mb-2">
              {t("consentFreeText")}
            </label>
            <textarea
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              placeholder={t("consentFreeTextPlaceholder")}
              className="w-full h-24 text-sm p-3 rounded-xl border-2 border-slate-200 focus:border-blue-400 focus:outline-none resize-none text-slate-700 placeholder-slate-400"
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!allAnswered || isSubmitting}
          className="w-full bg-blue-600 text-white text-base font-bold py-4 rounded-2xl hover:bg-blue-500 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "分析中..." : t("consentSubmit")}
        </button>

        <p className="mt-4 text-center text-xs text-slate-400">{t("systemNote")}</p>
      </div>
    </div>
  );
}
