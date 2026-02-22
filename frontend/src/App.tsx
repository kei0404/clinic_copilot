import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ClinicPilotCard } from "./components/ClinicPilotCard";
import { PatientExplain } from "./pages/PatientExplain";
import { ConsentLens } from "./pages/ConsentLens";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ClinicPilotCard patientId="P001" />} />
        <Route path="/patient/:id/explain" element={<PatientExplain />} />
        <Route path="/patient/:id/consent" element={<ConsentLens />} />
      </Routes>
    </BrowserRouter>
  );
}
