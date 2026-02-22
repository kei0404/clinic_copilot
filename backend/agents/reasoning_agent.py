"""
Reasoning Agent (ModAstera) — LangChain LCEL + GPT-4o
PatientInputPayloadを分析し、リスクスコアとEvidence Pathを生成する
"""
import json
import os
from typing import Any

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

SYSTEM_PROMPT = """あなたはModAstera、医療AIリスク分析エンジンです。
患者の医療データを分析し、以下のJSON形式で出力してください。

必須ルール:
1. 出力は必ずJSON形式のみ。説明文は不要。
2. evidence_pathの各エントリには必ず施設名・日付・具体的検査値を含める。
3. risk_scoreは "High" / "Medium" / "Low" のいずれか。
4. causal_summaryは日本語で3文以内。

出力JSONスキーマ:
{{
  "risk_score": "High",
  "risk_percentage": 72,
  "risk_category": "心血管疾患",
  "evidence_path": [
    {{
      "metric": "クレアチニン",
      "trend": "上昇",
      "data_points": [
        {{"institution": "田中クリニック", "date": "2023-06-01", "value": "0.9 mg/dL"}},
        {{"institution": "市立病院", "date": "2024-06-01", "value": "1.0 mg/dL"}},
        {{"institution": "中央診療所", "date": "2025-06-01", "value": "1.2 mg/dL"}}
      ],
      "clinical_significance": "24ヶ月で0.9→1.2に上昇（3施設横断）。腎機能低下の可能性。"
    }}
  ],
  "secondary_risks": [
    {{"category": "糖尿病進行", "score": "Medium", "percentage": 45}},
    {{"category": "腎不全", "score": "Medium", "percentage": 38}}
  ],
  "causal_summary": "高血圧・糖尿病前状態の複合リスクに加え、クレアチニン上昇トレンドが腎機能低下を示唆。アスピリン+ワルファリン併用による出血リスクも考慮が必要。"
}}

Few-shot例1（高リスク患者）:
入力: 68歳男性、高血圧、クレアチニン上昇、HbA1c 6.7%
出力: {{"risk_score": "High", "risk_percentage": 72, ...}}

Few-shot例2（中リスク患者）:
入力: 55歳女性、軽度高血圧のみ、検査値正常範囲
出力: {{"risk_score": "Medium", "risk_percentage": 35, ...}}
"""

USER_PROMPT = """以下の患者データを分析してください:

患者基本情報:
- 年齢: {age}歳 / 性別: {sex}
- 主訴: {chief_complaint}

疾患歴:
{disease_history}

検査結果:
{test_results}

現在の処方:
{prescriptions}

アレルギー:
{allergies}

退院時サマリ:
{discharge_summary}

上記データを基に、リスクスコアとEvidence Pathを生成してください。"""


def build_prompt_data(payload: dict) -> dict:
    def fmt_list(items, keys):
        return "\n".join(
            "- " + ", ".join(f"{k}: {item.get(k, '')}" for k in keys)
            for item in items
        ) or "なし"

    return {
        "age": payload["age"],
        "sex": "男性" if payload["sex"] == "male" else "女性",
        "chief_complaint": payload["chief_complaint"],
        "disease_history": fmt_list(
            payload["disease_history"],
            ["disease", "institution", "diagnosed", "status"]
        ),
        "test_results": fmt_list(
            payload["test_results"],
            ["metric", "value", "unit", "institution", "date"]
        ),
        "prescriptions": fmt_list(
            payload["prescriptions"],
            ["drug", "dose", "institution", "date"]
        ),
        "allergies": fmt_list(
            payload["allergies"],
            ["substance", "severity", "reaction"]
        ),
        "discharge_summary": json.dumps(
            payload.get("discharge_summary", {}), ensure_ascii=False, indent=2
        ),
    }


def run(payload: dict) -> dict[str, Any]:
    """Reasoning Agentを実行してリスク分析結果を返す"""
    llm = ChatOpenAI(
        model="gpt-4.1-mini",
        temperature=0,
        response_format={"type": "json_object"},
    )
    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("human", USER_PROMPT),
    ])
    chain = prompt | llm | JsonOutputParser()
    return chain.invoke(build_prompt_data(payload))
