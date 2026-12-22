
import { useCallback, useRef, useState } from "react";

export default function useGameControls() {
  const keyboardPressed = useRef(new Set());
  const pointerPressed = useRef(new Set());

  const [activeControls, setActiveControls] = useState([]);
  const [pointerControls, setPointerControls] = useState([]);

  const updateControls = useCallback(() => {
    setActiveControls([
      ...new Set([
        ...keyboardPressed.current,
        ...pointerPressed.current,
      ]),
    ]);

    setPointerControls([...pointerPressed.current]);
  }, []);

  const pressKeyboardControl = useCallback((control) => {
    if (keyboardPressed.current.has(control)) return;

    keyboardPressed.current.add(control);
    updateControls();
  }, [updateControls]);

  const releaseKeyboardControl = useCallback((control) => {
    keyboardPressed.current.delete(control);
    updateControls();
  }, [updateControls]);

  const pressPointerControl = useCallback((control) => {
    if (pointerPressed.current.has(control)) return;

    pointerPressed.current.add(control);
    updateControls();
  }, [updateControls]);

  const releasePointerControl = useCallback((control) => {
    pointerPressed.current.delete(control);
    updateControls();
  }, [updateControls]);

  const releaseAllControls = useCallback(() => {
    keyboardPressed.current.clear();
    pointerPressed.current.clear();
    updateControls();
  }, [updateControls]);

  const getPressedControls = useCallback(() => {
    return [
      ...new Set([
        ...keyboardPressed.current,
        ...pointerPressed.current,
      ]),
    ];
  }, []);

  return {
    pressKeyboardControl,
    releaseKeyboardControl,
    pressPointerControl,
    releasePointerControl,
    releaseAllControls,
    getPressedControls,
    activeControls,
    pointerControls,
  };
}
