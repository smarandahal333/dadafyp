import { useEffect, useRef, useState } from "react";

type Shot = { url: string; kb: number; w: number; h: number };

export default function CameraTest() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestId = useRef(0);
  const alive = useRef(true);
  const photoUrls = useRef<string[]>([]);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [activeFacingMode, setActiveFacingMode] = useState<"environment" | "user" | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shots, setShots] = useState<Shot[]>([]);

  const stop = () => {
    requestId.current += 1;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
    setActiveFacingMode(null);
  };
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stop();
      photoUrls.current.forEach((url) => URL.revokeObjectURL(url));
      photoUrls.current = [];
    };
  }, []);

  const start = async (mode: "environment" | "user" = facingMode) => {
    setError("");
    if (!window.isSecureContext) {
      setError("Camera requires a secure context (HTTPS, or localhost).");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera API unavailable (needs HTTPS and a supported browser).");
      return;
    }
    const currentRequest = ++requestId.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode } },
        audio: false,
      });
      if (!alive.current || currentRequest !== requestId.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      const s = track.getSettings();
      setInfo(`${track.label} | facingMode: ${s.facingMode ?? "unknown"} | ${s.width}x${s.height}`);
      if (!videoRef.current) throw new Error("Camera preview is unavailable.");
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      if (!alive.current || currentRequest !== requestId.current) {
        stream.getTracks().forEach((t) => t.stop());
        if (streamRef.current === stream) streamRef.current = null;
        return;
      }
      setActiveFacingMode(s.facingMode === "user" || s.facingMode === "environment" ? s.facingMode : null);
      setActive(true);
    } catch (e) {
      if (currentRequest === requestId.current) {
        stop();
        setError(`${e instanceof DOMException ? e.name : "Camera error"}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  };

  const switchCamera = () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    stop();
    setFacingMode(nextMode);
    void start(nextMode);
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const context = c.getContext("2d");
    if (!context) {
      setError("Could not prepare the captured image.");
      return;
    }
    context.drawImage(v, 0, 0);
    c.toBlob(
      (b) => {
        if (!b) return;
        const url = URL.createObjectURL(b);
        if (!alive.current) {
          URL.revokeObjectURL(url);
          return;
        }
        photoUrls.current.push(url);
        setShots((prev) => [
          { url, kb: Math.round(b.size / 1024), w: c.width, h: c.height },
          ...prev,
        ]);
      },
      "image/jpeg",
      0.8
    );
  };

  return (
    <section>
      <h2>Camera test (live capture only)</h2>
      <button onClick={() => void start()} disabled={active}>Start camera</button>
      <button onClick={switchCamera} disabled={!active}>
        Switch to {facingMode === "environment" ? "front" : "rear"} camera
      </button>
      <button onClick={capture} disabled={!active}>Capture photo</button>
      <button onClick={stop} disabled={!active}>Stop camera</button>
      <p>
        {active
          ? `Active camera: ${activeFacingMode ? (activeFacingMode === "environment" ? "rear" : "front") : `unknown (requested ${facingMode === "environment" ? "rear" : "front"})`}`
          : `Selected camera: ${facingMode === "environment" ? "rear" : "front"}`}
      </p>
      {error && <p className="err" role="alert">{error}</p>}
      {info && <p>{info}</p>}
      <video ref={videoRef} autoPlay playsInline muted />
      <h3>Captured ({shots.length})</h3>
      {shots.map((s, i) => (
        <figure key={s.url} style={{ margin: "8px 0" }}>
          <img src={s.url} alt={`capture ${shots.length - i}`} />
          <figcaption>{s.w}x{s.h} px, {s.kb} KB (JPEG q0.8)</figcaption>
        </figure>
      ))}
    </section>
  );
}
