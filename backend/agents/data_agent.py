"""
Data Agent — CLINSモックデータをPatientInputPayloadに整形するPure Pythonモジュール
LLM不使用。JSON読み込みと標準化のみ。
"""
import json
from pathlib import Path
from typing import Any

MOCK_DATA_DIR = Path(__file__).parent.parent / "mock_data"


def load_patient(patient_id: str) -> dict[str, Any]:
    """モックJSONを読み込んでPatientInputPayloadとして返す"""
    path = MOCK_DATA_DIR / f"patient_{patient_id.lower()}.json"
    if not path.exists():
        raise FileNotFoundError(f"Patient data not found: {path}")
    with open(path, encoding="utf-8") as f:
        raw = json.load(f)
    return _normalize(raw)


def load_patient_list() -> list[dict]:
    """利用可能な全患者の基本情報リストを返す"""
    patients = []
    for path in sorted(MOCK_DATA_DIR.glob("patient_*.json")):
        try:
            with open(path, encoding="utf-8") as f:
                raw = json.load(f)
            patients.append({
                "patient_id": raw["patient_id"],
                "name": raw["name"],
                "age": raw["age"],
                "sex": raw["sex"],
                "chief_complaint": raw.get("chief_complaint", ""),
            })
        except Exception:
            pass
    return patients


def _normalize(raw: dict) -> dict:
    """PatientInputPayload標準スキーマに整形"""
    return {
        "patient_id": raw["patient_id"],
        "name": raw["name"],
        "age": raw["age"],
        "sex": raw["sex"],
        "chief_complaint": raw.get("chief_complaint", ""),
        "personality_type": raw.get("personality_type", "anxiety_prone"),
        "allergies": raw.get("allergies", []),
        "prescriptions": raw.get("prescriptions", []),
        "disease_history": raw.get("disease_history", []),
        "test_results": raw.get("test_results", []),
        "discharge_summary": raw.get("discharge_summary", {}),
        "sentinel_triggers": raw.get("sentinel_triggers", {}),
    }
