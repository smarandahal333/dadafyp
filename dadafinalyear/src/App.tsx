import { useState } from "react";
import LocationTest from "./LocationTest";
import CameraTest from "./CameraTest";

export default function App() {
  const [tab, setTab] = useState<"loc" | "cam">("loc");
  return (
    <main>
      <h1>VDVS Sprint 1 spike</h1>
      <p>
        Secure context: <b>{String(window.isSecureContext)}</b> (must be true).
        Browser: {navigator.userAgent}
      </p>
      <nav role="tablist">
        <button role="tab" aria-selected={tab === "loc"} onClick={() => setTab("loc")}>Location</button>
        <button role="tab" aria-selected={tab === "cam"} onClick={() => setTab("cam")}>Camera</button>
      </nav>
      {tab === "loc" ? <LocationTest /> : <CameraTest />}
    </main>
  );
}
