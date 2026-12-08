import { IcosahedronGeometry, Mesh, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

interface MercuryFrame {
  width: number;
  height: number;
  pixelRatio: number;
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

  void main() {
    vec3 viewNormal = normalMatrix * normal;
    surfaceNormal = (vec4(viewNormal, 0.0) * viewMatrix).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 surfaceNormal;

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
    vec3 direction = reflect(vec3(0.0, 0.0, -1.0), normal);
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

    float rim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 6.0);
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

export function createMercuryScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext): MercuryScene {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.debug.onShaderError = () => { throw new Error('Could not render the mercury reflections'); };

  const scene = new Scene();
  const camera = new OrthographicCamera(-3.33, 3.33, 2.5, -2.5, 0.1, 30);
  camera.position.z = 10;
  const chrome = new ShaderMaterial({ vertexShader, fragmentShader });
  const main = new Mesh(makeGeometry(24, foldMercury), chrome);
  const bead = new Mesh(makeGeometry(13, foldBead), chrome);
  const seed = new Mesh(makeGeometry(9, foldSeed), chrome);
  scene.add(main, bead, seed);

  let width = 0;
  let height = 0;
  let pixelRatio = 0;

  return {
    render(frame) {
      const nextWidth = Math.round(frame.width);
      const nextHeight = Math.round(frame.height);
      if (nextWidth !== width || nextHeight !== height || frame.pixelRatio !== pixelRatio) {
        width = nextWidth;
        height = nextHeight;
        pixelRatio = frame.pixelRatio;
        const aspect = width / height;
        const viewHeight = Math.max(5, 5.95 / aspect);
        camera.left = -viewHeight * aspect / 2;
        camera.right = -camera.left;
        camera.top = viewHeight / 2;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        renderer.setDrawingBufferSize(width, height, pixelRatio);
      }

      const { progress, pointerX, pointerY } = frame;
      main.position.set(-0.06 + pointerX * 0.09, -0.02 - progress * 0.36 + pointerY * 0.06, 0);
      main.rotation.set(-0.11 + pointerY * 0.052, 0.18 + progress * 0.16 + pointerX * 0.07, -0.98 + progress * 0.09);
      bead.position.set(1.63 + pointerX * 0.17, -1.14 - progress * 0.54 + pointerY * 0.12, 0.18);
      bead.rotation.set(0.12 + pointerY * 0.045, -0.12 + pointerX * 0.07, -1.13 - progress * 0.12);
      seed.position.set(-2.06 + pointerX * 0.24, 1.34 - progress * 0.22 + pointerY * 0.16, -0.08);
      renderer.render(scene, camera);
    },
    dispose() {
      main.geometry.dispose();
      bead.geometry.dispose();
      seed.geometry.dispose();
      chrome.dispose();
      renderer.dispose();
    },
  };
}
