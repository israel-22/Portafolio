
import { useEffect } from "react";

const KEY_CONTROLS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "action1",
  a: "action2",
  s: "action3",
  d: "action4",
};

export default function useKeyboard({
  onMoveSelection,
  onStart,
  onBack,
  onControlDown,
  onControlUp,
  isGameActive = false,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;

      const isEditable =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.getAttribute("role") === "slider");

      if (isEditable) return;

      const isInsideConsole = target.closest?.(".robco-console");

      if (
        !isInsideConsole &&
        target !== document.body &&
        target !== document.documentElement
      ) {
        return;
      }

      const control =
        KEY_CONTROLS[event.key] ||
        KEY_CONTROLS[event.key.toLowerCase()];

      // Evita repetir la activación mientras se mantiene una tecla.
      if (control && !event.repeat) {
        event.preventDefault();
        onControlDown?.(control);
      }

      // SELECT
      if (event.key === "Escape") {
        event.preventDefault();

        if (!event.repeat) {
          onControlDown?.("select");
          onBack?.();
        }

        return;
      }

      // START
      if (event.key === "Enter" || event.key === " ") {
        if (target.closest?.("button")) return;

        event.preventDefault();

        if (!event.repeat) {
          onControlDown?.("start");
          onStart?.();
        }

        return;
      }

      // Navegación del menú
      if (!isGameActive) {
        if (event.key === "ArrowUp") {
          event.preventDefault();
          onMoveSelection?.(-1);
        }

        if (event.key === "ArrowDown") {
          event.preventDefault();
          onMoveSelection?.(1);
        }
      }
    };

    const handleKeyUp = (event) => {
      const control =
        KEY_CONTROLS[event.key] ||
        KEY_CONTROLS[event.key.toLowerCase()];

      if (control) {
        onControlUp?.(control);
      }

      if (event.key === "Enter" || event.key === " ") {
        onControlUp?.("start");
      }

      if (event.key === "Escape") {
        onControlUp?.("select");
      }
    };

    const handleBlur = () => {
      if (!onControlUp) return;

      Object.values(KEY_CONTROLS).forEach(onControlUp);
      onControlUp("start");
      onControlUp("select");
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [
    onMoveSelection,
    onStart,
    onBack,
    onControlDown,
    onControlUp,
    isGameActive,
  ]);
}
