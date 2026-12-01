import {
  ACESFilmicToneMapping,
  AnimationMixer,
  Box3,
  DirectionalLight,
  HemisphereLight,
  LoopOnce,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import type { AnimationAction, Object3D } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { STAGE_LIGHTING } from "./character-config";
import type { Outfit, StageTheme } from "./character-config";

const MODEL_URL = "/character/character.glb";
const FIELD_OF_VIEW_DEGREES = 28;
const FIT_HEIGHT_MARGIN = 1.2;
const LOOK_HEIGHT_OFFSET_RATIO = 0.05;
const MAX_PIXEL_RATIO = 2;
const WAVE_FADE_IN_SECONDS = 0.3;
const IDLE_FADE_IN_SECONDS = 0.4;
const OUTFIT_PREFIXES: Record<Outfit, string> = { casual: "Casual_", hiking: "Hiking_" };

export type CharacterScene = {
  wear: (outfit: Outfit) => void;
  light: (theme: StageTheme) => void;
  wave: () => void;
  resize: () => void;
  render: (deltaSeconds: number) => void;
  dispose: () => void;
};

function measureVisibleBounds(subject: Object3D) {
  const bounds = new Box3();

  subject.traverseVisible((node) => {
    if (node instanceof Mesh) {
      bounds.union(new Box3().setFromObject(node));
    }
  });

  return bounds;
}

function createLights() {
  const ambient = new HemisphereLight();
  const key = new DirectionalLight();
  key.position.set(1.6, 2.6, 3);
  const rim = new DirectionalLight();
  rim.position.set(-2.5, 2, -2);

  return { ambient, key, rim };
}

export async function createCharacterScene(canvas: HTMLCanvasElement): Promise<CharacterScene> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene: model, animations } = await loader.loadAsync(MODEL_URL);

  const scene = new Scene();
  const lights = createLights();
  scene.add(model, lights.ambient, lights.key, lights.rim);

  function wear(outfit: Outfit) {
    model.traverse((node) => {
      for (const [candidate, prefix] of Object.entries(OUTFIT_PREFIXES)) {
        if (node.name.startsWith(prefix)) {
          node.visible = candidate === outfit;
        }
      }
    });
  }

  wear("casual");

  const bounds = measureVisibleBounds(model);
  const size = bounds.getSize(new Vector3());
  const lookTarget = bounds.getCenter(new Vector3());
  lookTarget.y += size.y * LOOK_HEIGHT_OFFSET_RATIO;
  const camera = new PerspectiveCamera(FIELD_OF_VIEW_DEGREES, 1, 0.05, 50);
  const distance = (size.y * FIT_HEIGHT_MARGIN) / 2 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW_DEGREES / 2));
  camera.position.set(lookTarget.x, lookTarget.y, lookTarget.z + distance);
  camera.lookAt(lookTarget);

  const mixer = new AnimationMixer(model);

  function createAction(name: string): AnimationAction {
    const clip = animations.find((candidate) => candidate.name === name);

    if (!clip) {
      throw new Error(`The character model has no "${name}" clip`);
    }

    return mixer.clipAction(clip);
  }

  const idleAction = createAction("idle");
  const waveAction = createAction("wave");
  idleAction.play();

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;

  mixer.addEventListener("finished", ({ action }) => {
    if (action === waveAction) {
      idleAction.reset().fadeIn(IDLE_FADE_IN_SECONDS).play();
      waveAction.fadeOut(IDLE_FADE_IN_SECONDS);
    }
  });

  return {
    wear,
    light: (theme) => {
      const lighting = STAGE_LIGHTING[theme];
      lights.ambient.color.set(lighting.skyColor);
      lights.ambient.groundColor.set(lighting.bounceColor);
      lights.ambient.intensity = lighting.ambientIntensity;
      lights.key.color.set(lighting.keyColor);
      lights.key.intensity = lighting.keyIntensity;
      lights.rim.color.set(lighting.rimColor);
      lights.rim.intensity = lighting.rimIntensity;
    },
    wave: () => {
      if (waveAction.isRunning()) {
        return;
      }

      waveAction.reset().setLoop(LoopOnce, 1).fadeIn(WAVE_FADE_IN_SECONDS).play();
      idleAction.fadeOut(WAVE_FADE_IN_SECONDS);
    },
    resize: () => {
      const { clientWidth, clientHeight } = canvas;

      if (clientWidth === 0 || clientHeight === 0) {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    },
    render: (deltaSeconds) => {
      mixer.update(deltaSeconds);
      renderer.render(scene, camera);
    },
    dispose: () => {
      mixer.stopAllAction();
      scene.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose();
          [node.material].flat().forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
