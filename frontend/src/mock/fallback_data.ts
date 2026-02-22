// フォールバック用静的モックデータ（API障害時に使用）

export const FALLBACK_PATIENT_INFO = {
  patient_id: "P001",
  name: "田中一郎",
  age: 68,
  sex: "male",
  chief_complaint: "定期検診",
  allergies: [
    { substance: "ペニシリン系抗菌薬", severity: "moderate", reaction: "蕁麻疹" }
  ],
  personality_type: "anxiety_prone",
};

export const FALLBACK_RISK_ANALYSIS = {
  risk_score: "High",
  risk_percentage: 72,
  risk_category: "心血管疾患",
  evidence_path: [
    {
      metric: "クレアチニン",
      trend: "上昇",
      data_points: [
        { institution: "田中クリニック", date: "2023-06-01", value: "0.9 mg/dL" },
        { institution: "市立病院", date: "2024-06-01", value: "1.0 mg/dL" },
        { institution: "中央診療所", date: "2025-06-01", value: "1.2 mg/dL" },
      ],
      clinical_significance: "24ヶ月で0.9→1.2に上昇（3施設横断）。腎機能低下の可能性。",
    },
    {
      metric: "HbA1c",
      trend: "上昇傾向",
      data_points: [
        { institution: "市立病院", date: "2025-06-01", value: "6.7%" },
      ],
      clinical_significance: "糖尿病前状態の上限付近。継続モニタリングが必要。",
    },
  ],
  secondary_risks: [
    { category: "糖尿病進行", score: "Medium", percentage: 45 },
    { category: "腎不全", score: "Medium", percentage: 38 },
  ],
  causal_summary:
    "高血圧・糖尿病前状態の複合リスクに加え、クレアチニン上昇トレンドが腎機能低下を示唆。アスピリン+ワルファリン併用による出血リスクも考慮が必要。",
};

export const FALLBACK_COMMUNICATION = {
  roadmap: [
    {
      priority: 1,
      action: "降圧薬アドヒアランスの確認と用量調整の検討",
      detail: "収縮期血圧148mmHgは目標値（130mmHg）を超過。アムロジピン増量または追加薬剤を検討。",
      guideline_ref: "JSH 2019高血圧治療ガイドライン",
      source_document: "市立病院退院時サマリ（2024年11月）",
    },
    {
      priority: 2,
      action: "HbA1c再検査オーダー（3ヶ月後）",
      detail: "HbA1c 6.7%は糖尿病前状態の上限付近。3ヶ月毎のモニタリング継続。",
      guideline_ref: "JDS 2型糖尿病診療ガイドライン2024",
      source_document: "市立病院退院時サマリ（2024年11月）",
    },
    {
      priority: 3,
      action: "腎臓内科への紹介フラグ設定",
      detail: "eGFR 68 mL/min、クレアチニン上昇トレンド（3施設横断24ヶ月）。腎機能低下の早期介入を検討。",
      guideline_ref: "KDIGO CKDガイドライン2024",
      source_document: "中央診療所検査結果（2025年6月）",
    },
  ],
  communication_tip:
    "患者は不安型のため、まず共感を示してから情報を提供してください。数値の変化を直接伝える前に「一緒に対策を立てましょう」という前向きなメッセージを先に伝えることが効果的です。",
  patient_card: {
    greeting: "田中さん、今日もいらっしゃってくれてありがとうございます。",
    summary:
      "今日の検査結果を確認しました。血圧と血糖の値が少し気になりますが、今日しっかり確認できたので、これから一緒に対策を立てていきましょう。",
    key_points: [
      "血圧が少し高めです。お薬の量を見直して、もっと下げていきましょう。",
      "血糖の値（HbA1c）は引き続き注意が必要です。3ヶ月後にまた検査しましょう。",
      "腎臓の働きを示す数値が少しずつ変化しています。専門の先生にも診てもらうことをお勧めします。",
    ],
    next_steps: "次回は3ヶ月後の受診をお勧めします。何か不安なことがあれば、いつでもご相談ください。",
    disclaimer: "この説明は参考情報です。最終的な判断は担当医師が行います。",
  },
};
