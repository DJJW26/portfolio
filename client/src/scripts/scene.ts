import {
  DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, Mesh, Object3D, PerspectiveCamera,
  Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

interface MercuryFrame {
  width: number;
  height: number;
  pixelRatio: number;
  elapsed: number;
  progress: number;
  pointerX: number;
  pointerY: number;
  pointerStrength: number;
  splashX: number;
  splashY: number;
  splashAge: number;
}

export interface MercuryScene {
  render: (frame: MercuryFrame) => void;
  dispose: () => void;
}

const vertexShader = /* glsl */ `
  varying vec3 surfaceNormal;
  varying vec3 surfacePosition;

  #ifdef MERCURY_NECK
    uniform float pinch;
    uniform float neckWidth;
    uniform vec2 neckPositions;
  #endif

  void main() {
    vec4 modelPosition = vec4(position, 1.0);
    vec3 modelNormal = normal;

    #ifdef MERCURY_NECK
      vec2 distances = (position.y - neckPositions) / neckWidth;
      vec2 weights = exp(-distances * distances);
      float crossSection = 1.0 - pinch * 0.91 * (weights.x + weights.y);
      float slope = pinch * 1.82 / neckWidth * dot(distances, weights);
      vec2 radial = vec2(position.x - 0.055, position.z);
      modelPosition.xz -= radial * (1.0 - crossSection);
      modelNormal.xz /= crossSection;
      modelNormal.y -= slope * dot(modelNormal.xz, radial);
    #endif

    #ifdef USE_INSTANCING
      mat3 instanceBasis = mat3(instanceMatrix);
      modelNormal /= vec3(
        dot(instanceBasis[0], instanceBasis[0]),
        dot(instanceBasis[1], instanceBasis[1]),
        dot(instanceBasis[2], instanceBasis[2])
      );
      modelNormal = instanceBasis * modelNormal;
      modelPosition = instanceMatrix * modelPosition;
    #endif

    vec3 viewNormal = normalMatrix * modelNormal;
    surfaceNormal = (vec4(viewNormal, 0.0) * viewMatrix).xyz;
    surfacePosition = (modelMatrix * modelPosition).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * modelPosition;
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

const foldDroplet: Sculpt = (x, y, z) => [x * (0.92 + 0.13 * y), y, z * (0.9 + 0.08 * y)];

const fragments = [
  { anchor: 'ribbon', along: 2.01, offset: 0, birth: 0.25, radius: 0.74, side: 0.80, drop: 1.10, depth: 3.0 },
  { anchor: 'ribbon', along: -1.96, offset: 0, birth: 0.29, radius: 0.71, side: -0.53, drop: 1.22, depth: 2.8 },
  { anchor: 'ribbon', along: 0.12, offset: 0, birth: 0.39, radius: 0.62, side: 0.24, drop: 1.27, depth: 4.8 },
  { anchor: 'bead', along: -0.61, offset: 0, birth: 0.20, radius: 0.43, side: 0.71, drop: 1.02, depth: 2.2 },
  { anchor: 'bead', along: 0.55, offset: 0, birth: 0.33, radius: 0.47, side: -0.58, drop: 1.08, depth: 2.7 },
  { anchor: 'ribbon', along: 1.52, offset: -0.18, birth: 0.34, radius: 0.31, side: -0.70, drop: 1.01, depth: 2.1 },
  { anchor: 'ribbon', along: 2.36, offset: 0.10, birth: 0.41, radius: 0.27, side: 0.95, drop: 0.98, depth: 5.2 },
  { anchor: 'ribbon', along: -1.40, offset: -0.22, birth: 0.36, radius: 0.25, side: -0.79, drop: 0.90, depth: 2.9 },
  { anchor: 'ribbon', along: -0.62, offset: 0.13, birth: 0.43, radius: 0.22, side: 0.92, drop: 1.08, depth: 4.0 },
  { anchor: 'bead', along: -0.55, offset: 0.14, birth: 0.34, radius: 0.17, side: 1.01, drop: 0.76, depth: 4.0 },
  { anchor: 'ribbon', along: 0.73, offset: 0.06, birth: 0.49, radius: 0.17, side: -0.47, drop: 1.10, depth: 5.5 },
  { anchor: 'ribbon', along: 1.35, offset: 0.27, birth: 0.46, radius: 0.15, side: 0.54, drop: 1.32, depth: 4.8 },
] as const;

const freeDroplets = [
  { x: -1.95, y: 1.38, z: -1, radius: 0.31, phase: 0 },
  { x: 2.50, y: 0.36, z: 1.35, radius: 0.20, phase: 2.1 },
  { x: 0.66, y: 1.82, z: -2.05, radius: 0.14, phase: 4.3 },
];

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
  const neckMaterial = (width: number, lower: number, upper: number) => new ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines: { MERCURY_NECK: 1 },
    uniforms: {
      lightRotation: { value: lightRotation },
      pinch: { value: 0 },
      neckWidth: { value: width },
      neckPositions: { value: new Vector2(lower, upper) },
    },
  });
  const ribbon = new Mesh(makeGeometry(compact ? 24 : 32, foldMercury), neckMaterial(0.40, -1.30, 1.23));
  const bead = new Mesh(makeGeometry(compact ? 13 : 17, foldBead), neckMaterial(0.28, -0.14, 3));
  const dropletGeometry = makeGeometry(compact ? 8 : 12, foldDroplet);
  const spill = compact ? fragments.slice(0, 9) : fragments;
  const splashCount = compact ? 6 : 8;
  const droplets = new InstancedMesh(dropletGeometry, chrome, spill.length + freeDroplets.length + splashCount);
  droplets.instanceMatrix.setUsage(DynamicDrawUsage);
  droplets.frustumCulled = false;
  scene.add(ribbon, bead, droplets);

  const droplet = new Object3D();
  const projected = new Vector3();
  const pointer = new Vector2();
  const splash = new Vector2();
  let pointerStrength = 0;
  let splashStrength = 0;
  let instance = 0;

  let width = 0;
  let height = 0;
  let pixelRatio = 0;
  let viewHeight = 1;
  let framingDistance = 1;

  function repel(position: Vector3, center: Vector2, strength: number) {
    if (strength < 0.002) return;
    projected.copy(position).project(camera);
    const dx = projected.x - center.x;
    const dy = projected.y - center.y;
    const distance = Math.hypot(dx * camera.aspect, dy);
    const force = strength * (1 - smoothstep(0.03, 0.67, distance)) / (0.16 + distance);
    position.x += (dx + 0.075) * force;
    position.y += (dy - 0.055) * force;
  }

  function steer(position: Vector3, influence: number) {
    repel(position, pointer, pointerStrength * influence);
    repel(position, splash, splashStrength * influence);
  }

  function placeDroplet(radius: number, stretch: number, tilt: number) {
    droplet.scale.set(radius / Math.sqrt(stretch), radius * stretch, radius / Math.sqrt(stretch));
    droplet.rotation.set(0, 0, tilt);
    droplet.updateMatrix();
    droplets.setMatrixAt(instance++, droplet.matrix);
  }

  return {
    render(frame) {
      const nextWidth = Math.round(frame.width);
      const nextHeight = Math.round(frame.height);
      if (nextWidth !== width || nextHeight !== height || frame.pixelRatio !== pixelRatio) {
        width = nextWidth;
        height = nextHeight;
        pixelRatio = frame.pixelRatio;
        camera.aspect = width / height;
        viewHeight = Math.max(5.25, 6.35 / camera.aspect);
        framingDistance = viewHeight / (2 * Math.tan(camera.fov * Math.PI / 360));
        camera.updateProjectionMatrix();
        renderer.setDrawingBufferSize(width, height, pixelRatio);
      }

      const { elapsed, progress, pointerX, pointerY, splashAge } = frame;
      const neck = smoothstep(0.08, 0.33, progress);
      const ribbonMass = 1 - smoothstep(0.28, 0.54, progress);
      const beadMass = 1 - smoothstep(0.23, 0.46, progress);
      const settling = smoothstep(0.39, 0.92, progress);
      const drift = Math.sin(elapsed * 0.96);
      const sway = Math.sin(elapsed * 0.72 + 0.65);
      pointer.set(pointerX, pointerY);
      splash.set(frame.splashX, frame.splashY);
      pointerStrength = frame.pointerStrength;
      splashStrength = 1.55 * (1 - smoothstep(0.03, 0.68, splashAge));
      camera.position.set(-0.13, 0.12, framingDistance);
      camera.lookAt(0.13, 0.03, 0);
      camera.updateMatrixWorld();

      ribbon.position.set(0.25 + drift * 0.23 + neck * 0.25, sway * 0.23 - neck * 0.23, -neck * 0.24);
      steer(ribbon.position, 0.64);
      ribbon.rotation.set(
        -0.12 + sway * 0.14 + neck * 0.17,
        0.08 + drift * 0.21 + neck * 0.17 + pointerX * 0.19 * pointerStrength,
        -0.99 + Math.sin(elapsed * 0.83) * 0.12 + neck * 0.34,
      );
      ribbon.visible = ribbonMass > 0.01;
      ribbon.material.uniforms.pinch.value = neck;
      ribbon.scale.set(
        ribbonMass * (1 + sway * 0.055),
        ribbonMass * (1 + neck * 0.22),
        ribbonMass * (1 + drift * 0.12),
      );
      bead.position.set(
        1.78 + Math.sin(elapsed * 1.22 + 1.2) * 0.28 + neck * 0.15,
        -1.32 + Math.sin(elapsed * 1.02 + 1.72) * 0.28 - neck * 0.35,
        0.52 + Math.sin(elapsed * 0.72 + 1.2) * 0.27 - neck * 0.24,
      );
      steer(bead.position, 0.88);
      bead.visible = beadMass > 0.01;
      bead.material.uniforms.pinch.value = smoothstep(0.05, 0.28, progress);
      bead.rotation.set(-0.17 + sway * 0.18, -0.12 + drift * 0.22, -1.12 - sway * 0.20 + neck * 0.47);
      bead.scale.set(beadMass, beadMass * (1 + neck * 0.25), beadMass);

      instance = 0;
      const dust = 1 - smoothstep(0.80, 1, progress);
      for (const { x, y, z, radius, phase } of freeDroplets) {
        const fall = smoothstep(0.15 + phase * 0.035, 1, progress);
        droplet.position.set(
          x + Math.sin(elapsed * 1.04 + phase) * 0.31 + settling * 0.68,
          y + Math.sin(elapsed * 1.26 + phase) * 0.33 - viewHeight * fall,
          z + Math.cos(elapsed * 0.7 + phase) * 0.23 - fall * 3.20,
        );
        steer(droplet.position, 1.42);
        if (dust > 0.01) placeDroplet(radius * dust, 1 + fall * 0.20, 0);
      }

      for (const fragment of spill) {
        if (progress <= fragment.birth || dust <= 0.01) continue;
        const release = smoothstep(fragment.birth, fragment.birth + 0.12, progress);
        const time = (progress - fragment.birth) / (1 - fragment.birth);
        const fall = time * time * (0.54 + time * 0.46);
        const source = fragment.anchor === 'ribbon' ? ribbon : bead;
        droplet.position.set(fragment.offset, fragment.along * (1 + neck * 0.22), 0.14)
          .applyQuaternion(source.quaternion)
          .add(source.position);
        droplet.position.x += fragment.side * (0.94 * release + 0.73 * fall) + 0.82 * fall;
        droplet.position.y -= fragment.drop * viewHeight * fall + release * 0.25;
        droplet.position.z -= fragment.depth * fall;
        steer(droplet.position, 1.12);
        const radius = fragment.radius * release * dust * (1 - fall * 0.33);
        const stretch = 1 + (1 - release) * 0.50 + fall * 0.27;
        placeDroplet(radius, stretch, -fragment.side * (1 - release) * 0.92);
      }

      if (splashAge < 0.94) {
        const arc = 1 - Math.exp(-splashAge * 6);
        const radius = 0.15 * smoothstep(0, 0.065, splashAge) * (1 - smoothstep(0.18, 0.94, splashAge));
        for (let index = 0; index < splashCount; index++) {
          const angle = index * (2 * Math.PI / splashCount) + 0.38;
          const spread = (0.76 + (index % 3) * 0.21) * arc;
          droplet.position.set(
            0.13 + splash.x * viewHeight * camera.aspect / 2 + Math.cos(angle) * spread,
            0.03 + splash.y * viewHeight / 2 + Math.sin(angle) * spread - splashAge * splashAge * 1.26,
            0.6 - splashAge * 1.5,
          );
          placeDroplet(Math.max(0.001, radius * (0.60 + (index % 3) * 0.22)), 1 + arc * 0.17, -angle);
        }
      }

      droplets.count = instance;
      droplets.instanceMatrix.needsUpdate = true;
      const lightAngle = Math.sin(elapsed * 0.71) * 0.28 + neck * 0.33 - settling * 0.16;
      lightRotation.set(Math.cos(lightAngle), Math.sin(lightAngle));
      renderer.render(scene, camera);
    },
    dispose() {
      ribbon.geometry.dispose();
      ribbon.material.dispose();
      bead.geometry.dispose();
      bead.material.dispose();
      droplets.dispose();
      dropletGeometry.dispose();
      chrome.dispose();
      renderer.dispose();
    },
  };
}
