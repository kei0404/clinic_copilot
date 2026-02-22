import { BrowserRouter, Routes, Route } from "react-router-dom";
import { I18nProvider } from "./i18n";
import { PatientSelect } from "./pages/PatientSelect";
import { ClinicPilotCard } from "./components/ClinicPilotCard";
import { PatientExplain } from "./pages/PatientExplain";
import { ConsentLens } from "./pages/ConsentLens";

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Routes>
          {/* 患者選択画面（トップ） */}
          <Route path="/" element={<PatientSelect />} />
          {/* Smart Card（患者IDで直接アクセス可能） */}
          <Route path="/card/:id" element={<ClinicPilotCard />} />
          {/* 患者説明画面 */}
          <Route path="/patient/:id/explain" element={<PatientExplain />} />
          {/* 理解度チェック */}
          <Route path="/patient/:id/consent" element={<ConsentLens />} />
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  );
}
