import { useState, useEffect, useCallback } from "react";
import {
  FALLBACK_PATIENT_INFO,
  FALLBACK_RISK_ANALYSIS,
  FALLBACK_COMMUNICATION,
} from "../mock/fallback_data";

export type SentinelState = "dormant" | "yellow" | "red";

export interface SmartCardData {
  status: { step: string; message: string } | null;
  patientInfo: typeof FALLBACK_PATIENT_INFO | null;
  riskAnalysis: typeof FALLBACK_RISK_ANALYSIS | null;
  communication: typeof FALLBACK_COMMUNICATION | null;
  sentinelState: SentinelState;
  sentinelAlert: { message: string; sourceInstitution: string; sourceDate: string } | null;
  isLoading: boolean;
  isComplete: boolean;
  isMockMode: boolean;
  error: string | null;
}

export function useSmartCardStream(patientId: string) {
  const [data, setData] = useState<SmartCardData>({
    status: null,
    patientInfo: null,
    riskAnalysis: null,
    communication: null,
    sentinelState: "dormant",
    sentinelAlert: null,
    isLoading: true,
    isComplete: false,
    isMockMode: false,
    error: null,
  });

  const loadFallback = useCallback(() => {
    setData((prev) => ({
      ...prev,
      patientInfo: FALLBACK_PATIENT_INFO,
      riskAnalysis: FALLBACK_RISK_ANALYSIS,
      communication: FALLBACK_COMMUNICATION,
      isLoading: false,
      isComplete: true,
      isMockMode: true,
      error: null,
    }));
  }, []);

  useEffect(() => {
    let eventSource: EventSource | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      try {
        eventSource = new EventSource(`/api/smart-card/${patientId}`);

        // 10秒でフォールバック
        fallbackTimer = setTimeout(() => {
          if (!data.isComplete) {
            eventSource?.close();
            loadFallback();
          }
        }, 60000);

        eventSource.addEventListener("status", (e) => {
          const d = JSON.parse(e.data);
          setData((prev) => ({ ...prev, status: d }));
        });

        eventSource.addEventListener("patient_info", (e) => {
          const d = JSON.parse(e.data);
          setData((prev) => ({ ...prev, patientInfo: d }));
        });

        eventSource.addEventListener("risk_analysis", (e) => {
          const d = JSON.parse(e.data);
          setData((prev) => ({ ...prev, riskAnalysis: d }));
        });

        eventSource.addEventListener("communication", (e) => {
          const d = JSON.parse(e.data);
          setData((prev) => ({ ...prev, communication: d }));
        });

        eventSource.addEventListener("done", () => {
          clearTimeout(fallbackTimer);
          setData((prev) => ({ ...prev, isLoading: false, isComplete: true }));
          eventSource?.close();
        });

        eventSource.addEventListener("error", (e: MessageEvent) => {
          try {
            const d = JSON.parse(e.data);
            setData((prev) => ({ ...prev, error: d.message, isLoading: false }));
          } catch {
            // SSE接続エラー → フォールバック
            clearTimeout(fallbackTimer);
            eventSource?.close();
            loadFallback();
          }
        });

        eventSource.onerror = () => {
          clearTimeout(fallbackTimer);
          eventSource?.close();
          loadFallback();
        };
      } catch {
        loadFallback();
      }
    };

    connect();

    return () => {
      clearTimeout(fallbackTimer);
      eventSource?.close();
    };
  }, [patientId]);

  const mockPrescribe = useCallback(async (drug = "イブプロフェン") => {
    if (data.isMockMode) {
      // フォールバックモード: ローカルで判定
      setData((prev) => ({
        ...prev,
        sentinelState: "red",
        sentinelAlert: {
          message: `🔴 安全警告: 消化性潰瘍の既往歴を検出（クリニックX, 2024年）。${drug}（NSAID）はGI出血リスクがあります。処方前に確認してください。`,
          sourceInstitution: "クリニックX",
          sourceDate: "2024-02-10",
        },
      }));
      return;
    }

    try {
      const res = await fetch("/api/check-prescription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient_id: patientId, drug }),
      });
      const result = await res.json();
      setData((prev) => ({
        ...prev,
        sentinelState: result.state,
        sentinelAlert:
          result.state !== "dormant"
            ? {
                message: result.alert_message,
                sourceInstitution: result.source_institution,
                sourceDate: result.source_date,
              }
            : null,
      }));
    } catch {
      // フォールバック
      setData((prev) => ({
        ...prev,
        sentinelState: "red",
        sentinelAlert: {
          message: `🔴 安全警告: 消化性潰瘍の既往歴を検出（クリニックX, 2024年）。${drug}（NSAID）はGI出血リスクがあります。処方前に確認してください。`,
          sourceInstitution: "クリニックX",
          sourceDate: "2024-02-10",
        },
      }));
    }
  }, [patientId, data.isMockMode]);

  const dismissSentinel = useCallback(() => {
    setData((prev) => ({ ...prev, sentinelState: "dormant", sentinelAlert: null }));
  }, []);

  return { data, mockPrescribe, dismissSentinel };
}
