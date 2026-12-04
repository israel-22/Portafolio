
import { useCallback, useRef, useState } from "react";

export default function useGameControls() {
  const pressedControls = useRef(new Set());
  const [activeControls, setActiveControls] = useState([]);

  const pressControl = useCallback((control) => {
    if (pressedControls.current.has(control)) return;

    pressedControls.current.add(control);
    setActiveControls([...pressedControls.current]);
  }, []);

  const releaseControl = useCallback((control) => {
    pressedControls.current.delete(control);
    setActiveControls([...pressedControls.current]);
  }, []);

  const releaseAllControls = useCallback(() => {
    pressedControls.current.clear();
    setActiveControls([]);
  }, []);

  const getPressedControls = useCallback(() => {
    return [...pressedControls.current];
  }, []);

  return {
    pressControl,
    releaseControl,
    releaseAllControls,
    getPressedControls,
    activeControls,
  };
}
