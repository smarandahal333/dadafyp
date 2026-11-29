import { useEffect, useRef, useState } from "react";

type Reading = {
  t: number;
  lat: number;
  lng: number;
  acc: number;
  errM: number | null;
};

const SCENARIOS = [
  "open-sky",
  "doorstep-gate",
  "indoors",
  "narrow-lane",
  "battery-saver",
  "other",
];
const DURATION_S = 60;

function haversineM(a: [number, number], b: [number, number]) {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export default function LocationTest() {
  const [scenario, setScenario] = useState(SCENARIOS[0]);
  const [refLat, setRefLat] = useState("");
  const [refLng, setRefLng] = useState("");
  const [rows, setRows] = useState<Reading[]>([]);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(DURATION_S);
  const watchId = useRef<number | null>(null);
  const timer = useRef<number | null>(null);

  const stop = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    if (timer.current !== null) window.clearInterval(timer.current);
    watchId.current = null;
    timer.current = null;
    setRunning(false);
  };
  useEffect(() => stop, []);

  const start = () => {
    setError("");
    if (!window.isSecureContext) {
      setError("Geolocation requires a secure context (HTTPS, or localhost).");
      return;
    }
    if (!("geolocation" in navigator)) {
      setError("Geolocation not supported in this browser.");
      return;
    }
    const hasReference = refLat.trim() !== "" || refLng.trim() !== "";
    const parsedLat = Number(refLat);
    const parsedLng = Number(refLng);
    if (
      hasReference &&
      (!refLat.trim() ||
        !refLng.trim() ||
        !Number.isFinite(parsedLat) ||
        !Number.isFinite(parsedLng) ||
        parsedLat < -90 ||
        parsedLat > 90 ||
        parsedLng < -180 ||
        parsedLng > 180)
    ) {
      setError("Enter a valid reference latitude and longitude.");
      return;
    }
    const ref: [number, number] | null = hasReference ? [parsedLat, parsedLng] : null;
    setRows([]);
    setLeft(DURATION_S);
    try {
      watchId.current = navigator.geolocation.watchPosition(
        (p) => {
          const r: Reading = {
            t: p.timestamp,
            lat: p.coords.latitude,
            lng: p.coords.longitude,
            acc: p.coords.accuracy,
            errM: ref ? haversineM(ref, [p.coords.latitude, p.coords.longitude]) : null,
          };
          setRows((prev) => [...prev, r]);
        },
        (e) => {
          setError(`Error ${e.code}: ${e.message}`);
          stop();
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
      );
    } catch (e) {
      setError(`Unable to start geolocation: ${e instanceof Error ? e.message : String(e)}`);
      return;
    }
    setRunning(true);
    let remaining = DURATION_S;
    timer.current = window.setInterval(() => {
      remaining -= 1;
      setLeft(remaining);
      if (remaining <= 0) stop();
    }, 1000);
  };

  const median = (xs: number[]) => {
    if (!xs.length) return NaN;
    const s = [...xs].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const medAcc = median(rows.map((r) => r.acc));
  const errs = rows.map((r) => r.errM).filter((x): x is number => x !== null);
  const medErr = median(errs);

  const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const csv = () =>
    [
      "userAgent,isSecureContext,scenario,timestamp_iso,lat,lng,reported_accuracy_m,error_vs_reference_m",
      ...rows.map((r) =>
        [
          navigator.userAgent,
          String(window.isSecureContext),
          scenario,
          new Date(r.t).toISOString(),
          r.lat,
          r.lng,
          r.acc.toFixed(1),
          r.errM?.toFixed(1) ?? "",
        ]
          .map(csvCell)
          .join(",")
      ),
    ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(csv());
      alert("CSV copied");
    } catch {
      alert("Copy failed - use Download CSV");
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([csv()], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `location-${scenario}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section>
      <h2>Location test</h2>
      <div className="row">
        <label>
          Scenario{" "}
          <select value={scenario} onChange={(e) => setScenario(e.target.value)} disabled={running}>
            {SCENARIOS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="row">
        <label>
          Reference lat{" "}
          <input inputMode="decimal" value={refLat} onChange={(e) => setRefLat(e.target.value)} placeholder="27.7172" disabled={running} />
        </label>
        <label>
          Reference lng{" "}
          <input inputMode="decimal" value={refLng} onChange={(e) => setRefLng(e.target.value)} placeholder="85.3240" disabled={running} />
        </label>
      </div>
      <p>Optional: pin the true spot on Google Maps and paste its coordinates.</p>
      <p>Keep the screen on during a run; browsers may pause geolocation when this tab is hidden.</p>
      <button onClick={start} disabled={running}>Start 60 s run</button>
      <button onClick={stop} disabled={!running}>Stop</button>
      {running && <span> {left}s left</span>}
      {error && <p className="err" role="alert">{error}</p>}
      <p>
        Readings: <b>{rows.length}</b> | median reported accuracy:{" "}
        <b>{isNaN(medAcc) ? "-" : medAcc.toFixed(1)} m</b> | median error vs reference:{" "}
        <b>{isNaN(medErr) ? "-" : medErr.toFixed(1)} m</b>
      </p>
      <button onClick={() => setRows([])} disabled={!rows.length}>Clear readings</button>
      <button onClick={copy} disabled={!rows.length}>Copy CSV</button>
      <button onClick={download} disabled={!rows.length}>Download CSV</button>
      <div className="scroll">
        <table>
          <thead>
            <tr><th>time</th><th>lat</th><th>lng</th><th>acc (m)</th><th>err (m)</th></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{new Date(r.t).toLocaleTimeString()}</td>
                <td>{r.lat.toFixed(6)}</td>
                <td>{r.lng.toFixed(6)}</td>
                <td>{r.acc.toFixed(1)}</td>
                <td>{r.errM === null ? "-" : r.errM.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
