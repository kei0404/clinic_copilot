"""
Communication Agent (MedGen) — GPT-4o
3箇条Roadmap + コミュニケーションTip + 患者向けカードを生成する
"""
import json
from typing import Any

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

PERSONALITY_LABELS = {
    "anxiety_prone": "不安型（共感と安心感を優先）",
    "action_oriented": "実行型（効率重視、結論から先に）",
    "detail_oriented": "詳細志向型（根拠・数値を重視）",
    "passive": "受動型（医師主導で進める）",
    "denial": "否認型（変化への抵抗を考慮）",
}

SYSTEM_PROMPT = """あなたはMedGen（Nihin Media）、医療コミュニケーションAIです。
Reasoning Agentの分析結果と退院時サマリを基に、以下のJSON形式で出力してください。

必須ルール:
1. 出力は必ずJSON形式のみ。
2. roadmapの各アクションには必ずguideline_ref（ガイドライン名）とsource_document（出典）を含める。
3. patient_cardには医療専門用語を使用しない。平易な日本語のみ。
4. communication_tipは患者の性格タイプに最適化すること。

出力JSONスキーマ:
{{
  "roadmap": [
    {{
      "priority": 1,
      "action": "降圧薬アドヒアランスの確認と用量調整の検討",
      "detail": "収縮期血圧148mmHgは目標値（130mmHg）を超過。アムロジピン増量または追加薬剤を検討。",
      "guideline_ref": "JSH 2019高血圧治療ガイドライン",
      "source_document": "市立病院退院時サマリ（2024年11月）"
    }},
    {{
      "priority": 2,
      "action": "HbA1c再検査オーダー（3ヶ月後）",
      "detail": "HbA1c 6.7%は糖尿病前状態の上限付近。3ヶ月毎のモニタリング継続。",
      "guideline_ref": "JDS 2型糖尿病診療ガイドライン2024",
      "source_document": "市立病院退院時サマリ（2024年11月）"
    }},
    {{
      "priority": 3,
      "action": "腎臓内科への紹介フラグ設定",
      "detail": "eGFR 68 mL/min、クレアチニン上昇トレンド（3施設横断24ヶ月）。腎機能低下の早期介入を検討。",
      "guideline_ref": "KDIGO CKDガイドライン2024",
      "source_document": "中央診療所検査結果（2025年6月）"
    }}
  ],
  "communication_tip": "患者は不安型のため、まず共感を示してから情報を提供してください。数値の変化を直接伝える前に「一緒に対策を立てましょう」という前向きなメッセージを先に伝えることが効果的です。",
  "patient_card": {{
    "greeting": "田中さん、今日もいらっしゃってくれてありがとうございます。",
    "summary": "今日の検査結果を確認しました。血圧と血糖の値が少し気になりますが、今日しっかり確認できたので、これから一緒に対策を立てていきましょう。",
    "key_points": [
      "血圧が少し高めです。お薬の量を見直して、もっと下げていきましょう。",
      "血糖の値（HbA1c）は引き続き注意が必要です。3ヶ月後にまた検査しましょう。",
      "腎臓の働きを示す数値が少しずつ変化しています。専門の先生にも診てもらうことをお勧めします。"
    ],
    "next_steps": "次回は3ヶ月後の受診をお勧めします。何か不安なことがあれば、いつでもご相談ください。",
    "disclaimer": "この説明は参考情報です。最終的な判断は担当医師が行います。"
  }}
}}
"""

USER_PROMPT = """患者情報:
- 年齢: {age}歳 / 性別: {sex}
- 性格タイプ: {personality}
- 主訴: {chief_complaint}

Reasoning Agent分析結果:
{reasoning_result}

退院時サマリ:
{discharge_summary}

上記を基に、3箇条Roadmap・コミュニケーションTip・患者向けカードを生成してください。"""


def run(payload: dict, reasoning_result: dict) -> dict[str, Any]:
    """Communication Agentを実行してRoadmap等を返す"""
    llm = ChatOpenAI(
        model="gpt-4.1-mini",
        temperature=0.3,
        response_format={"type": "json_object"},
    )
    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("human", USER_PROMPT),
    ])
    chain = prompt | llm | JsonOutputParser()

    personality = PERSONALITY_LABELS.get(
        payload.get("personality_type", "anxiety_prone"),
        "不安型"
    )

    return chain.invoke({
        "age": payload["age"],
        "sex": "男性" if payload["sex"] == "male" else "女性",
        "personality": personality,
        "chief_complaint": payload["chief_complaint"],
        "reasoning_result": json.dumps(reasoning_result, ensure_ascii=False, indent=2),
        "discharge_summary": json.dumps(
            payload.get("discharge_summary", {}), ensure_ascii=False, indent=2
        ),
    })
