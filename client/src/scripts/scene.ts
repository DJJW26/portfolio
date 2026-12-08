import { IcosahedronGeometry, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

interface MercuryFrame {
  width: number;
  height: number;
  pixelRatio: number;
  elapsed: number;
  progress: number;
  pointerX: number;
  pointerY: number;
}

export interface MercuryScene {
  render: (frame: MercuryFrame) => void;
  dispose: () => void;
}

const vertexShader = /* glsl */ `
  varying vec3 surfaceNormal;
  varying vec3 surfacePosition;

  void main() {
    vec3 viewNormal = normalMatrix * normal;
    surfaceNormal = (vec4(viewNormal, 0.0) * viewMatrix).xyz;
    surfacePosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 surfaceNormal;
  varying vec3 surfacePosition;
  uniform vec2 lightRotation;

  float softbox(vec3 ray, vec3 facing, vec2 halfSize, float roll, float feather) {
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), facing));
    vec3 up = cross(facing, right);
    float exposure = dot(ray, facing);
    vec2 p = vec2(dot(ray, right), dot(ray, up)) / max(exposure, 0.001);
    p = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p;
    vec2 distanceToEdge = abs(p) - halfSize;

    return step(0.0, exposure) * (1.0 - smoothstep(-feather, feather, max(distanceToEdge.x, distanceToEdge.y)));
  }

  void main() {
    vec3 normal = normalize(surfaceNormal);
    vec3 incident = normalize(surfacePosition - cameraPosition);
    vec3 direction = reflect(incident, normal);
    direction.xz = mat2(lightRotation.x, lightRotation.y, -lightRotation.y, lightRotation.x) * direction.xz;
    float horizon = direction.y + 0.24 * direction.x + 0.032 * sin(direction.x * 5.0);
    float ground = 1.0 - smoothstep(-0.89, -0.42, horizon);
    float ceiling = smoothstep(0.29, 0.98, horizon);

    vec3 metal = vec3(0.005, 0.005, 0.006);
    metal += ground * vec3(0.17, 0.145, 0.121);
    metal += ceiling * vec3(0.12, 0.106, 0.093);
    metal += softbox(direction, normalize(vec3(0.34, 0.63, 0.74)), vec2(0.91, 0.42), -0.18, 0.10)
      * vec3(0.97, 0.91, 0.84);
    metal += softbox(direction, normalize(vec3(-0.73, 0.19, 0.57)), vec2(0.30, 0.88), 0.18, 0.087)
      * vec3(0.90, 0.83, 0.77);
    metal += softbox(direction, normalize(vec3(0.76, -0.24, -0.20)), vec2(1.12, 0.10), -0.52, 0.067)
      * vec3(0.51, 0.45, 0.36);
    metal += softbox(direction, normalize(vec3(-0.25, -0.80, -0.55)), vec2(0.74, 0.22), 0.22, 0.13)
      * vec3(0.43, 0.39, 0.32);

    float rim = pow(1.0 - clamp(dot(-incident, normal), 0.0, 1.0), 5.0);
    metal += rim * vec3(0.14, 0.12, 0.10);
    gl_FragColor = vec4(metal, 1.0);
    #include <colorspace_fragment>
  }
`;

type Sculpt = (x: number, y: number, z: number) => [number, number, number];

function makeGeometry(detail: number, sculpt: Sculpt) {
  const sphere = new IcosahedronGeometry(1, detail);
  sphere.deleteAttribute('uv');
  sphere.deleteAttribute('normal');
  const geometry = mergeVertices(sphere);
  sphere.dispose();

  const points = geometry.getAttribute('position');
  for (let index = 0; index < points.count; index++) {
    const [x, y, z] = sculpt(points.getX(index), points.getY(index), points.getZ(index));
    points.setXYZ(index, x, y, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const foldMercury: Sculpt = (x, y, z) => {
  const length = Math.abs(y);
  const width = 0.65 + 0.77 * Math.pow(length, 1.31);
  const center = 0.07 + y * 0.08 - Math.pow(length, 2) * 0.29;
  const foldCenter = -0.27 + y * 0.38;
  const groove = Math.exp(-Math.pow((x - foldCenter) / 0.38, 2) - Math.pow((y - 0.03) / 0.83, 2));
  const depth = z * (0.71 + 0.13 * length) - 0.59 * groove * Math.max(0, z);
  return [x * width + center, y * (3.03 + 0.10 * length), depth];
};

const foldBead: Sculpt = (x, y, z) => {
  const waist = Math.exp(-Math.pow((y + 0.11) / 0.44, 2));
  const width = 0.60 + y * 0.13 - waist * 0.18;
  return [x * width + waist * 0.12, y * 1.12, z * (0.47 + y * 0.06 - waist * 0.12)];
};

const foldSeed: Sculpt = (x, y, z) => [x * 0.30, y * 0.275, z * 0.29];

function smoothstep(start: number, end: number, value: number) {
  const fraction = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return fraction * fraction * (3 - 2 * fraction);
}

export function createMercuryScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, compact: boolean): MercuryScene {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.debug.onShaderError = () => { throw new Error('Could not render the mercury reflections'); };

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.08, 40);
  const lightRotation = new Vector2(1, 0);
  const chrome = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { lightRotation: { value: lightRotation } },
  });
  const ribbon = new Mesh(makeGeometry(compact ? 22 : 32, foldMercury), chrome);
  const bead = new Mesh(makeGeometry(compact ? 11 : 17, foldBead), chrome);
  const seedGeometry = makeGeometry(compact ? 6 : 10, foldSeed);
  const seed = new Mesh(seedGeometry, chrome);
  const foreground = new Mesh(seedGeometry, chrome);
  const background = new Mesh(seedGeometry, chrome);
  foreground.scale.set(0.65, 0.79, 0.65);
  background.scale.set(0.45, 0.52, 0.45);
  scene.add(ribbon, bead, seed, foreground, background);

  let width = 0;
  let height = 0;
  let pixelRatio = 0;
  let framingDistance = 1;

  return {
    render(frame) {
      const nextWidth = Math.round(frame.width);
      const nextHeight = Math.round(frame.height);
      if (nextWidth !== width || nextHeight !== height || frame.pixelRatio !== pixelRatio) {
        width = nextWidth;
        height = nextHeight;
        pixelRatio = frame.pixelRatio;
        camera.aspect = width / height;
        const viewHeight = Math.max(5.25, 6.35 / camera.aspect);
        framingDistance = viewHeight / (2 * Math.tan(camera.fov * Math.PI / 360));
        camera.updateProjectionMatrix();
        renderer.setDrawingBufferSize(width, height, pixelRatio);
      }

      const { elapsed, progress, pointerX, pointerY } = frame;
      const opening = 1 - smoothstep(0.02, 0.25, progress);
      const openingPush = opening * smoothstep(0.08, 1.65, elapsed) * (1 - smoothstep(1.85, 4.55, elapsed));
      const openingWide = opening * (1 - smoothstep(0.03, 1.15, elapsed));
      const dive = smoothstep(0.025, 0.44, progress);
      const retreat = smoothstep(0.48, 0.98, progress);
      const near = dive * (1 - retreat);
      const drift = Math.sin(elapsed * 0.96);
      const sway = Math.sin(elapsed * 0.72 + 0.65);

      camera.position.set(
        -0.16 - openingPush * 0.68 - near * 1.18 + retreat * 0.98 + pointerX * 0.54,
        0.14 + openingPush * 0.38 + near * 0.49 - retreat * 0.39 + pointerY * 0.39,
        framingDistance * (1 + openingWide * 0.09 - openingPush * 0.28 - near * 0.41 + retreat * 0.29),
      );
      camera.lookAt(0.13 + near * 0.31 - retreat * 0.31, 0.06 + near * 0.18, 0);

      ribbon.position.set(0.22 + drift * 0.23 + retreat * 0.28, sway * 0.24 - near * 0.26, near * 0.25);
      ribbon.rotation.set(
        -0.11 + sway * 0.19 + openingPush * 0.20 + near * 0.37,
        0.12 + drift * 0.25 + openingPush * 0.41 + near * 0.65 - retreat * 0.18,
        -0.97 + Math.sin(elapsed * 0.83) * 0.12 + openingPush * 0.23 - near * 0.32 + retreat * 0.27,
      );
      ribbon.scale.set(1 + sway * 0.055, 1 - sway * 0.035, 1 + drift * 0.14);

      bead.position.set(
        1.91 + Math.sin(elapsed * 1.22 + 1.2) * 0.35 + near * 0.43,
        -1.28 + Math.sin(elapsed * 1.02 + 1.72) * 0.33 - near * 0.12,
        0.54 + Math.sin(elapsed * 0.72 + 1.2) * 0.33 + near * 0.42,
      );
      bead.rotation.set(-0.16 + elapsed * 0.27, -0.15 + elapsed * 0.52, -1.22 - Math.sin(elapsed) * 0.32);
      seed.position.set(-2.02 + Math.sin(elapsed * 1.04) * 0.35, 1.43 + Math.sin(elapsed * 1.39) * 0.32, -0.94 + sway * 0.48);
      foreground.position.set(2.58 + Math.sin(elapsed * 0.91 + 2) * 0.34, 0.34 + Math.cos(elapsed * 1.13) * 0.65, 1.48 + drift * 0.39);
      background.position.set(0.51 + Math.cos(elapsed * 0.77) * 0.34, 1.98 + drift * 0.28, -2.02 + sway * 0.27);

      const lightAngle = Math.sin(elapsed * 0.71) * 0.31 + near * 0.42 - retreat * 0.19;
      lightRotation.set(Math.cos(lightAngle), Math.sin(lightAngle));
      renderer.render(scene, camera);
    },
    dispose() {
      ribbon.geometry.dispose();
      bead.geometry.dispose();
      seedGeometry.dispose();
      chrome.dispose();
      renderer.dispose();
    },
  };
}
