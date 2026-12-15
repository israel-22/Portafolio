
import { useEffect, useRef, useState } from "react";
import { startDoom } from "./DoomEngine/DoomEngine.js";

const CONTROL_KEYS = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  action1: "Control",
  action2: " ",
  action3: "Shift",
  action4: "]",
};

const KEY_CODES = {
  Control: "ControlLeft",
  " ": "Space",
  Shift: "ShiftLeft",
  "]": "BracketRight",
};

export default function DoomCanvas({ activeControls = [] }) {
  console.log("[ROBCO CONTROLS]", activeControls);
  const canvasRef = useRef(null);
  const pressedKeys = useRef(new Set());

  const [status, setStatus] = useState("INITIALIZING...");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const initializeDoom = async () => {
      try {
        setStatus("LOADING CHOCOLATE DOOM...");

        await startDoom({
          canvas: canvasRef.current,

          onLog: (message) => {
            if (!cancelled) setStatus(message);
          },

          onError: (reason) => {
            if (!cancelled) setError(String(reason));
          },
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const nextKeys = new Set(
      activeControls
        .filter((control) => CONTROL_KEYS[control])
        .map((control) => CONTROL_KEYS[control]),
    );

    const dispatchKey = (key, type) => {
      const event = new KeyboardEvent(type, {
        key,
        code:
          KEY_CODES[key] ||
          (key.startsWith("Arrow") ? key : ""),
        bubbles: false,
        cancelable: true,
      });

      canvas.dispatchEvent(event);
    };

    pressedKeys.current.forEach((key) => {
      if (!nextKeys.has(key)) {
        dispatchKey(key, "keyup");
        pressedKeys.current.delete(key);
      }
    });

    nextKeys.forEach((key) => {
      if (!pressedKeys.current.has(key)) {
        dispatchKey(key, "keydown");
        pressedKeys.current.add(key);
      }
    });
  }, [activeControls]);

  useEffect(() => {
    return () => {
      const canvas = canvasRef.current;

      if (!canvas) return;

      pressedKeys.current.forEach((key) => {
        canvas.dispatchEvent(
          new KeyboardEvent("keyup", {
            key,
            bubbles: false,
          }),
        );
      });

      pressedKeys.current.clear();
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

      {error && (
        <p className="robco-doom-error">
          DOOM ERROR: {error}
        </p>
      )}

      {!error && (
        <p className="robco-doom-status">
          {status}
        </p>
      )}
    </div>
  );
}
