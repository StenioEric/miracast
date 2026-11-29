import { useEffect, useRef, useState } from "react";

import cristal from "../../assets/cristal.svg";
import type { createCrystalScene } from "./crystalScene";

export function CompletionCrystal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    let scene: ReturnType<typeof createCrystalScene> = null;

    void import("./crystalScene").then(({ createCrystalScene }) => {
      if (!active) return;
      scene = createCrystalScene(canvas, () => setReady(false));
      setReady(Boolean(scene));
    }).catch(() => {
      if (active) setReady(false);
    });

    return () => {
      active = false;
      scene?.dispose();
    };
  }, []);

  return (
    <div className="master-crystal" aria-hidden="true">
      <canvas ref={canvasRef} width="352" height="352" hidden={!ready} />
      <img src={cristal} alt="" width="128" height="128" hidden={ready} />
    </div>
  );
}
