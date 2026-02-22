# Airi — AI Medical Consultation Agent MVP

**Airi（アイリ）** は、医師の診察をリアルタイムでサポートするAIエージェントシステムのMVPです。

## 概要

患者の多施設横断データをAIが分析し、医師向けの「Smart Card（Prep Sheet）」を自動生成します。

## 主な機能

- **ModAstera（Reasoning Agent）** — 心血管・糖尿病・腎不全リスクをGPT-4.1-miniで分析
- **MedGen（Communication Agent）** — Clinical Roadmap・患者向け説明カードを自動生成
- **Sentinel HUD** — 処方禁忌・アレルギーをリアルタイム検出（Sentinel Red/Yellow）
- **PatientExplain** — 患者向け説明画面（タブレット対応）
- **Consent-Lens** — 患者の理解度チェック・ギャップ分析

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フロントエンド | React + Vite + TypeScript + Tailwind CSS |
| バックエンド | FastAPI + Python + LangChain |
| AI | OpenAI GPT-4.1-mini |
| 通信 | Server-Sent Events（SSEストリーミング） |

## セットアップ

### バックエンド

```bash
cd backend
pip install fastapi uvicorn langchain langchain-openai python-dotenv
OPENAI_API_KEY=your_key uvicorn main:app --port 8000
```

### フロントエンド

```bash
cd frontend
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開いてください。

## デモフロー

1. Smart Card起動 → AIがリアルタイムでリスク分析
2. リスクゲージ表示（心血管疾患 72%）
3. Mock Prescribe（NSAID）→ Sentinel Red発火
4. 患者説明画面へ遷移
5. Consent-Lens（理解度チェック）→ スコア・ギャップ表示

## 免責事項

本システムの情報は参考目的です。最終判断は医療者が行ってください。
