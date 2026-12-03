import {
  Color,
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from "three";
import type { Camera, WebGLRenderer } from "three";

const VISIBLE_SMEAR_PIXELS = 0.5;
const MAX_MOVEMENT_SMEAR_PIXELS = 90;
const MOVEMENT_SMEAR_PER_PIXEL_SPEED = 0.06;
const OUTFIT_SMEAR_PEAK_PIXELS = 70;
const OUTFIT_BURST_SECONDS = 0.5;
const SMEAR_EASING_RATE = 10;
const MULTISAMPLE_COUNT = 4;

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;

const FRAGMENT_SHADER = `
  uniform sampler2D sceneTexture;
  uniform vec2 canvasSize;
  uniform float smear;
  uniform vec3 smearTint;
  varying vec2 vUv;

  float brightness(vec3 color) {
    return dot(color, vec3(0.2126, 0.7152, 0.0722));
  }

  void main() {
    vec4 total = vec4(0.0);
    float weights = 0.0;
    for (int tap = -8; tap <= 8; tap++) {
      float weight = 1.0 - abs(float(tap)) / 9.0;
      vec2 offset = vec2(float(tap) / 8.0 * smear / canvasSize.x, 0.0);
      total += texture2D(sceneTexture, vUv + offset) * weight;
      weights += weight;
    }
    vec4 color = total / weights;
    float streak = smoothstep(4.0, ${OUTFIT_SMEAR_PEAK_PIXELS.toFixed(1)}, smear) * 0.55;
    color.rgb = mix(color.rgb, smearTint * (0.3 + brightness(color.rgb) * 2.6) * color.a, streak);
    gl_FragColor = color;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function createSmearPass(renderer: WebGLRenderer) {
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: MULTISAMPLE_COUNT });
  const material = new ShaderMaterial({
    uniforms: {
      sceneTexture: { value: target.texture },
      canvasSize: { value: new Vector2(1, 1) },
      smear: { value: 0 },
      smearTint: { value: new Color() },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const quadScene = new Scene().add(quad);
  const quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bufferSize = new Vector2();
  let smear = 0;
  let outfitBurst = 0;
  let isFlarePending = false;
  const readLeft = () => renderer.domElement.getBoundingClientRect().left;
  let previousLeft = readLeft();

  function measureMovementSmear(deltaSeconds: number) {
    const left = readLeft();
    const speed = deltaSeconds > 0 ? Math.abs(left - previousLeft) / deltaSeconds : 0;
    previousLeft = left;

    return Math.min(speed * MOVEMENT_SMEAR_PER_PIXEL_SPEED, MAX_MOVEMENT_SMEAR_PIXELS);
  }

  return {
    settle() {
      smear = 0;
      outfitBurst = 0;
      previousLeft = readLeft();
    },
    burst() {
      outfitBurst = 1;
    },
    flareOnNextFrame() {
      isFlarePending = true;
    },
    tint(color: string) {
      material.uniforms.smearTint.value.set(color);
    },
    resize() {
      renderer.getDrawingBufferSize(bufferSize);
      target.setSize(bufferSize.x, bufferSize.y);
      renderer.getSize(material.uniforms.canvasSize.value);
    },
    render(scene: Scene, camera: Camera, deltaSeconds: number) {
      if (isFlarePending) {
        isFlarePending = false;
        outfitBurst = 1;
      }

      outfitBurst = Math.max(outfitBurst - deltaSeconds / OUTFIT_BURST_SECONDS, 0);
      const outfitSmear = Math.sin(outfitBurst * Math.PI) * OUTFIT_SMEAR_PEAK_PIXELS;
      const wantedSmear = Math.max(measureMovementSmear(deltaSeconds), outfitSmear);
      smear += (wantedSmear - smear) * Math.min(deltaSeconds * SMEAR_EASING_RATE, 1);
      material.uniforms.smear.value = smear;

      if (smear <= VISIBLE_SMEAR_PIXELS) {
        renderer.render(scene, camera);

        return;
      }

      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(quadScene, quadCamera);
    },
    dispose() {
      target.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
  };
}
