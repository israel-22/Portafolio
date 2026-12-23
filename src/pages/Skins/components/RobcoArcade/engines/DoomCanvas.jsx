import { useEffect, useRef, useState } from "react";
import { startDoom } from "./DoomEngine/DoomEngine.js";

export default function DoomCanvas({ pointerControls = [] }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("INITIALIZING...");
  const [error] = useState(null);
  const pressedKeys = useRef(new Set());

  const KEY_MAP = {
    up: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
    down: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
    left: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
    right: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
    action1: { key: "w", code: "KeyW", keyCode: 87 },
    action2: { key: "a", code: "KeyA", keyCode: 65 },
    action3: { key: "s", code: "KeyS", keyCode: 83 },
    action4: { key: "d", code: "KeyD", keyCode: 68 },
    start: { key: "Enter", code: "Enter", keyCode: 13 },
  };

  function dispatchDoomKey(canvas, control, type) {
    const mappedKey = KEY_MAP[control];
    if (!mappedKey) return;

    canvas.dispatchEvent(
      new KeyboardEvent(type, {
        ...mappedKey,
        which: mappedKey.keyCode,
        bubbles: true,
        cancelable: true,
      }),
    );
  }

  console.log("[ROBCO CONTROLS]", pointerControls);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const testKey = (event) => {
      console.log("[ROBCO SYNTHETIC EVENT]", {
        type: event.type,
        key: event.key,
        code: event.code,
        isTrusted: event.isTrusted,
      });
    };

    

    canvas.addEventListener("keydown", testKey);
    canvas.addEventListener("keyup", testKey);

    return () => {
      canvas.removeEventListener("keydown", testKey);
      canvas.removeEventListener("keyup", testKey);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initializeDoom = async () => {
      try {
        setStatus();

        const doomModule = await startDoom({
          canvas: canvasRef.current,

          onLog: (message) => {
            if (!cancelled) setStatus(message);
          },

          onError: (reason) => {
            if (!cancelled) {
              console.warn("[DOOM CANVAS] Inicialización:", reason);
            }
          },
        });

        window.robcoDoom = doomModule;

        console.log("[ROBCO AUDIO]", {
          SDL2: doomModule.SDL2,
          audioContext: doomModule.SDL2?.audioContext?.state,
          sampleRate: doomModule.SDL2?.audioContext?.sampleRate,
          outputNode: !!doomModule.SDL2?.audio?.scriptProcessorNode,
        });
      } catch (err) {
        if (!cancelled) {
          console.warn("[DOOM CANVAS] Inicialización:", err);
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

    const nextControls = new Set(pointerControls);

    // Liberar teclas que dejaron de estar pulsadas.
    pressedKeys.current.forEach((control) => {
      if (!nextControls.has(control)) {
        dispatchDoomKey(canvas, control, "keyup");
        pressedKeys.current.delete(control);
      }
    });

    // Pulsar teclas nuevas.
    nextControls.forEach((control) => {
      if (!pressedKeys.current.has(control)) {
        dispatchDoomKey(canvas, control, "keydown");
        pressedKeys.current.add(control);
      }
    });
  }, [pointerControls]);

  useEffect(() => {
    return () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      pressedKeys.current.forEach((control) => {
        dispatchDoomKey(canvas, control, "keyup");
      });

      pressedKeys.current.clear();
    };
  }, []);

  return (
    <div className="robco-game-engine">
      <canvas
        ref={canvasRef}
        tabIndex={0}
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
