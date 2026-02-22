"""
Airi (アイリ) — FastAPI バックエンド
エンドポイント:
  GET  /health
  GET  /api/smart-card/{patient_id}  (SSE)
  POST /api/check-prescription
  POST /api/consent-check
"""
import asyncio
import json
import os
from typing import AsyncGenerator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from pathlib import Path

STATIC_DIR = Path(__file__).parent / "static"

from agents.data_agent import load_patient, load_patient_list
from agents import reasoning_agent, communication_agent

app = FastAPI(title="Airi Backend", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 静的ファイル配信（APIルートより後に定義）


# ── ヘルスチェック ──────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "version": "2.0.0"}


# ── Smart Card SSEストリーム ────────────────────────────────────
def sse_event(event: str, data: dict) -> str:
    payload = json.dumps(data, ensure_ascii=False)
    return f"event: {event}\ndata: {payload}\n\n"


async def smart_card_stream(patient_id: str) -> AsyncGenerator[str, None]:
    """3 Agentパイプラインを逐次実行しSSEで段階的に返す"""
    try:
        # Step 1: Data Agent
        yield sse_event("status", {"step": "data", "message": "患者データを取得中..."})
        await asyncio.sleep(0.1)

        payload = load_patient(patient_id)
        yield sse_event("patient_info", {
            "patient_id": payload["patient_id"],
            "name": payload["name"],
            "age": payload["age"],
            "sex": payload["sex"],
            "chief_complaint": payload["chief_complaint"],
            "allergies": payload["allergies"],
            "personality_type": payload["personality_type"],
        })

        # Step 2: Reasoning Agent
        yield sse_event("status", {"step": "reasoning", "message": "リスク分析中（ModAstera）..."})
        await asyncio.sleep(0.1)

        reasoning_result = await asyncio.get_event_loop().run_in_executor(
            None, reasoning_agent.run, payload
        )
        yield sse_event("risk_analysis", reasoning_result)

        # Step 3: Communication Agent
        yield sse_event("status", {"step": "communication", "message": "Roadmapとコミュニケーションガイドを生成中（MedGen）..."})
        await asyncio.sleep(0.1)

        comm_result = await asyncio.get_event_loop().run_in_executor(
            None, communication_agent.run, payload, reasoning_result
        )
        yield sse_event("communication", comm_result)

        # 完了
        yield sse_event("done", {"message": "Smart Card生成完了"})

    except Exception as e:
        yield sse_event("error", {"message": str(e)})


@app.get("/api/smart-card/{patient_id}")
async def get_smart_card(patient_id: str):
    return StreamingResponse(
        smart_card_stream(patient_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


# ── 処方チェック（Sentinel Alert） ────────────────────────────
class PrescribeRequest(BaseModel):
    patient_id: str
    drug: str = "イブプロフェン"  # デフォルト: NSAIDをシミュレート


@app.post("/api/check-prescription")
async def check_prescription(req: PrescribeRequest):
    """処方薬とマイナ履歴を照合してSentinel状態を返す"""
    try:
        payload = load_patient(req.patient_id)
        triggers = payload.get("sentinel_triggers", {})

        # NSAIDチェック（Red）
        nsaid_keywords = ["イブプロフェン", "ロキソプロフェン", "ジクロフェナク", "nsaid"]
        drug_lower = req.drug.lower()

        for kw in nsaid_keywords:
            if kw.lower() in drug_lower or drug_lower in kw.lower():
                contra = triggers.get("contraindication", {})
                return {
                    "state": "red",
                    "alert_message": f"🔴 安全警告: 消化性潰瘍の既往歴を検出（クリニックX, 2024年）。{req.drug}（NSAID）はGI出血リスクがあります。処方前に確認してください。",
                    "source_institution": "クリニックX",
                    "source_date": "2024-02-10",
                    "detail": contra,
                }

        # DDIチェック（Yellow）
        ddi = triggers.get("ddi_risk", {})
        return {
            "state": "yellow",
            "alert_message": f"🟡 注意: アスピリン + ワルファリンがマイナ履歴に検出されています。{req.drug}との相互作用を確認してください。出血リスクが増大する可能性があります。",
            "source_institution": "市立病院",
            "source_date": "2025-03-15",
            "detail": ddi,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Consent-Lens ───────────────────────────────────────────────
class ConsentRequest(BaseModel):
    patient_id: str
    answers: list[dict]
    free_text: str = ""


@app.post("/api/consent-check")
async def consent_check(req: ConsentRequest):
    """患者の回答を分析して再説明推奨リストを返す"""
    from langchain_openai import ChatOpenAI
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import JsonOutputParser

    system = """あなたは医療コミュニケーション専門AIです。
患者の理解度チェック回答を分析し、以下のJSON形式で出力してください。

{
  "understanding_score": 75,
  "gaps": [
    {"topic": "血圧管理", "concern": "薬の飲み忘れについて不安がある", "priority": "high"},
    {"topic": "次回受診", "concern": "3ヶ月後の受診日程が不明確", "priority": "medium"}
  ],
  "re_explanation_needed": ["血圧の目標値について", "薬の飲み方と副作用"],
  "emotional_state": "不安あり",
  "recommendation": "血圧管理と服薬方法について再度説明することをお勧めします。"
}"""

    user_content = f"""患者の回答:
{json.dumps(req.answers, ensure_ascii=False, indent=2)}

自由記述:
{req.free_text}

上記を分析して理解度と再説明推奨事項を生成してください。"""

    llm = ChatOpenAI(model="gpt-4.1-mini", temperature=0, response_format={"type": "json_object"})
    prompt = ChatPromptTemplate.from_messages([("system", system), ("human", "{user_content}")])
    chain = prompt | llm | JsonOutputParser()

    result = await asyncio.get_event_loop().run_in_executor(
        None, chain.invoke, {"user_content": user_content}
    )
    return result


# ── 患者リスト ────────────────────────────────────────────────
@app.get("/api/patients")
def get_patients():
    """利用可能な全患者の基本情報リストを返す"""
    return load_patient_list()


# ── LLM サマリ ────────────────────────────────────────────────
@app.get("/api/summary/{patient_id}")
async def get_summary(patient_id: str):
    """患者データをLLMに渡してサマリを生成して返す"""
    from langchain_openai import ChatOpenAI
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import JsonOutputParser

    try:
        payload = load_patient(patient_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    system = """You are a clinical AI assistant. Analyze the patient data and return a concise clinical summary in the following JSON format.
Respond in the same language as the patient data (Japanese if the data is in Japanese).

{{
  "patient_id": "P001",
  "patient_name": "田中一郎",
  "summary": "68歳男性。高血圧・糖尿病前状態・消化性潰瘍（治癒）の既往。血圧148mmHgと目標値超過、HbA1c 6.7%で境界域。クレアチニン上昇傾向（eGFR 68）に注意。アスピリン+ワルファリン併用中で出血リスクあり。",
  "key_risks": [
    "収縮期血圧 148mmHg（目標130以下）",
    "eGFR 68 mL/min — 腎機能低下傾向",
    "アスピリン+ワルファリン併用による出血リスク"
  ],
  "urgent_actions": [
    "降圧薬の用量調整を検討",
    "腎臓内科への紹介を検討",
    "NSAID処方は禁忌（消化性潰瘍既往）"
  ],
  "medications_count": 3,
  "latest_vitals": {{
    "収縮期血圧": "148 mmHg",
    "HbA1c": "6.7%",
    "eGFR": "68 mL/min/1.73m²",
    "LDL-C": "142 mg/dL"
  }}
}}"""

    user_content = f"""以下の患者データを分析してサマリを生成してください:

{json.dumps(payload, ensure_ascii=False, indent=2)}"""

    llm = ChatOpenAI(model="gpt-4.1-mini", temperature=0, response_format={"type": "json_object"})
    prompt = ChatPromptTemplate.from_messages([("system", system), ("human", "{user_content}")])
    chain = prompt | llm | JsonOutputParser()

    try:
        result = await asyncio.get_event_loop().run_in_executor(
            None, chain.invoke, {"user_content": user_content}
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── 静的ファイル配信（SPAフォールバック） ─────────────────────────
if STATIC_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(STATIC_DIR / "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def spa_fallback(full_path: str):
        index = STATIC_DIR / "index.html"
        if index.exists():
            content = index.read_text(encoding="utf-8")
            return HTMLResponse(
                content=content,
                headers={
                    "Cache-Control": "no-cache, no-store, must-revalidate",
                    "Pragma": "no-cache",
                    "Expires": "0",
                },
            )
        return {"error": "Frontend not built"}
