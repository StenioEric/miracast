import {
  AmbientLight, DirectionalLight, LatheGeometry, Mesh, MeshPhongMaterial,
  PerspectiveCamera, Scene, Vector2, WebGLRenderer,
} from "three";

export function createCrystalScene(canvas: HTMLCanvasElement, onContextLost: () => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  renderer.setSize(canvas.width, canvas.height, false);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, .1, 20);
  camera.position.set(0, 1.25, 4.5);
  camera.lookAt(0, -.05, 0);

  const geometry = new LatheGeometry([
    new Vector2(0, -1.04),
    new Vector2(1, .24),
    new Vector2(1, .30),
    new Vector2(.63, .72),
    new Vector2(0, .72),
  ], 8);
  const material = new MeshPhongMaterial({
    color: 0x52b9ec,
    specular: 0xb6f2ff,
    shininess: 70,
    flatShading: true,
  });
  const crystal = new Mesh(geometry, material);
  crystal.rotation.set(0, .18, -.08);
  scene.add(crystal);

  const keyLight = new DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(-3, 5, 4);
  const rimLight = new DirectionalLight(0x58cfff, 1.5);
  rimLight.position.set(4, 1, -3);
  scene.add(keyLight, rimLight, new AmbientLight(0xbce8ff, .95));

  let contextLost = false;
  let previousFrame: number | undefined;

  function rotate(time: number) {
    if (previousFrame !== undefined) {
      const elapsed = Math.min(time - previousFrame, 64);
      crystal.rotation.y += elapsed * 2 * Math.PI / 5200;
    }
    previousFrame = time;
    renderer.render(scene, camera);
  }

  function handleContextLost() {
    contextLost = true;
    renderer.setAnimationLoop(null);
    onContextLost();
  }

  canvas.addEventListener("webglcontextlost", handleContextLost);
  renderer.render(scene, camera);
  renderer.setAnimationLoop(rotate);

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (!contextLost) renderer.forceContextLoss();
    },
  };
}
