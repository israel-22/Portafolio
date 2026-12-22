import { useEffect, useRef, useState } from "react";
import { startDoom } from "./DoomEngine/DoomEngine.js";

export default function DoomCanvas() {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("INITIALIZING...");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const initializeDoom = async () => {
      try {
        setStatus("LOADING CHOCOLATE DOOM...");

        const doomModule = await startDoom({
          canvas: canvasRef.current,

          onLog: (message) => {
            if (!cancelled) {
              setStatus(message);
            }
          },

          onError: (reason) => {
            if (!cancelled) {
              setError(String(reason));
            }
          },
        });

        console.log("[DOOM MODULE METHODS]", {
          keys: Object.keys(doomModule),
          asm: Object.keys(doomModule.asm || {}),
          exports: Object.keys(doomModule.wasmExports || {}),
        });
      } catch (err) {
        if (!cancelled) {
          console.error("[DOOM CANVAS]", err);
          setError(err.message || "Error al iniciar DOOM.");
          setStatus("ENGINE ERROR");
        }
      }
    };

    initializeDoom();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="robco-game-engine">
      <canvas
        ref={canvasRef}
        width={320}
        height={200}
        className="robco-doom-canvas"
        aria-label="Pantalla de Chocolate Doom"
      />

      {error && <p className="robco-doom-error">DOOM ERROR: {error}</p>}

      {!error && <p className="robco-doom-status">{status}</p>}
    </div>
  );
}
