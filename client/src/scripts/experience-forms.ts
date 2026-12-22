// One half of each figure is traced in millimetres. Adjacent strands use
// opposite sides. Sampling by arc length keeps short seams from flaring.
type Point = [number, number, number, number]
type Knot = [number, number, number?]
type Stroke = (u: number) => Point
const { sin, cos, PI, hypot } = Math

function line(gain: number, ...path: Knot[]): Stroke {
  const lengths = [0]
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i]
    lengths.push(
      lengths[i - 1] +
        hypot(b[0] - a[0], b[1] - a[1], (b[2] ?? 0) - (a[2] ?? 0)),
    )
  }
  const length = lengths[lengths.length - 1]
  return (t) => {
    const d = t * length
    let i = 1
    while (lengths[i] < d && i < path.length - 1) i++
    const a = path[i - 1],
      b = path[i],
      f = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1])
    const z = a[2] ?? 0
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      z + ((b[2] ?? 0) - z) * f,
      gain * Math.min(1, length / 205),
    ]
  }
}

function ring(
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  gain: number,
): Stroke {
  return (t) => [x + w * cos(2 * PI * t), y + h * sin(2 * PI * t), z, gain]
}

function mannequin(): Stroke[] {
  const paths: Stroke[] = []
  // Skull, cheekbones, jaw and ears, with receding cross sections.
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 19,
      r = cos(a),
      z = sin(a)
    paths.push(
      line(
        i === 0 ? 1.3 : 0.34,
        [0, 425, 0],
        [43 * r, 414, 43 * z],
        [72 * r, 384, 69 * z],
        [80 * r, 346, 80 * z],
        [75 * r, 306, 89 * z],
        [64 * r, 271, 78 * z],
        [42 * r, 241, 73 * z],
        [18 * r, 226, 72 * z],
        [0, 224, 71 * z],
      ),
    )
  }
  paths.push(
    line(
      0.75,
      [76, 334, 5],
      [87, 341, 3],
      [91, 326, 8],
      [82, 299, 12],
      [72, 292, 8],
    ),
  )
  for (let i = 0; i < 4; i++) {
    const k = i / 4
    paths.push(
      line(
        0.78,
        [50 - k * 44, 253, 34 + 36 * k],
        [52 - k * 40, 205, 34 + 24 * k],
        [66 - k * 35, 182, 35 + 24 * k],
        [99 - k * 50, 165, 31 + 24 * k],
      ),
    )
  }
  // Forearms, thumbs and relaxed hands.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      c = cos(a),
      z = sin(a)
    paths.push(
      line(
        i % 4 ? 0.44 : 1.2,
        [214 + 43 * c, 29, 40 * z],
        [243 + 32 * c, -74 + 9 * c, 30 * z],
        [271 + 35 * c, -138 + 11 * c, 36 * z + 4],
        [315 + 21 * c, -262 + 8 * c, 17 * z + 20],
      ),
    )
  }
  paths.push(
    line(
      1,
      [293, -265, 17],
      [304, -292, 29],
      [300, -327, 35],
      [307, -337, 42],
      [318, -301, 44],
    ),
    line(
      1,
      [336, -255, 21],
      [354, -289, 18],
      [366, -318, 24],
      [364, -342, 26],
      [356, -335, 20],
    ),
    line(0.67, [303, -276, 19], [326, -298, 39], [354, -289, 18]),
  )
  for (let i = 0; i < 4; i++) {
    const x = 315 + 11 * i,
      y = -364 + Math.abs(i - 1) * 8
    paths.push(
      line(
        0.72,
        [x, -299, 40],
        [x + 10, -331, 36],
        [x + 13, y, 23],
        [x + 18, y + 5, 21],
        [x + 21, -317, 20],
      ),
    )
  }
  // Lower edge of the scan dissolves at the hip.
  for (let i = 0; i < 7; i++) {
    const k = i / 6
    paths.push(
      line(
        0.86,
        [152 * k, -253, 47 - 31 * k * k],
        [168 * k, -350, 61 - 41 * k * k],
        [161 * k, -435, 45 - 27 * k * k],
      ),
    )
  }
  // 37–41. Tracked limb axes and landmark rings.
  paths.push(
    line(0.42, [0, 151, 88], [152, 127, 80], [243, -74, 58], [315, -261, 58]),
  )
  for (const [x, y, z] of [
    [152, 127, 80],
    [243, -74, 58],
    [315, -261, 58],
    [134, -219, 77],
  ]) {
    paths.push(ring(x, y, 10, 10, z, 0.57))
  }
  // 42–79. Shirt pattern. The guides at the sleeve openings, neck and
  // hem are parallel cuts through the same curved surface.
  for (let i = 0; i < 3; i++) {
    const b = i * 5
    paths.push(
      line(
        1.12,
        [0, 121 - b, 77],
        [31, 126 - b, 73],
        [58, 149 - b, 60],
        [68 + b, 184, 29],
      ),
    )
    paths.push(
      line(
        1,
        [70, 181 - b, 28],
        [143, 157 - b, 30],
        [190, 128 - b, 12],
        [251, 27 - b, 6],
        [162, -12 - b, 42],
        [143, 47 - b, 56],
      ),
    )
  }
  for (let i = 0; i < 7; i++) {
    const k = i / 6
    paths.push(
      line(
        0.58,
        [143 + k * 47, 157 - k * 29, 31],
        [156 + 52 * k, 83, 53],
        [162 + 88 * k, -12 + 39 * k, 41 - k * 35],
      ),
    )
  }
  for (let i = 0; i < 4; i++) {
    const h = i * 5
    paths.push(
      line(
        1,
        [0, -297 + h, 79],
        [54, -293 + h, 76],
        [128, -299 + h, 56],
        [161, -284 + h, 27],
      ),
    )
  }
  for (let i = 0; i < 21; i++) {
    const k = (i + 0.25) / 20.25,
      z = 1 - k * k
    const neck = Math.min(1, k * 2)
    const fold = sin(k * 19)
    paths.push(
      line(
        i === 20 ? 1.35 : 0.56 + 0.17 * fold,
        [143 * k, 121 + 55 * neck * neck - 20 * k * k, 30 + z * 46],
        [147 * k, 54, 41 + z * 55],
        [144 * k, 4, 47 + z * 54],
        [135 * k, -87, 33 + z * 56 + 10 * fold],
        [151 * k + 3 * fold, -156, 27 + z * 52 + 15 * fold],
        [143 * k, -201, 37 + z * 58 - 9 * fold],
        [158 * k + 7 * fold, -241, 27 + z * 51 + 19 * fold],
        [161 * k, -284 - 14 * z, 26 + z * 52],
      ),
    )
  }
  return paths
}

function robot(): Stroke[] {
  const paths: Stroke[] = []
  // 0–15. Helmet, recessed stereo visor and servo neck.
  for (let i = 0; i < 5; i++) {
    const z = 20 - i * 12
    paths.push(
      line(
        i === 0 ? 1.38 : 0.4,
        [0, 422, z],
        [55, 422, z],
        [79, 408, z],
        [90, 384, z],
        [86, 331, z],
        [62, 307, z],
        [0, 302, z],
      ),
    )
  }
  paths.push(
    line(
      1.45,
      [0, 389, 59],
      [57, 389, 53],
      [69, 378, 46],
      [66, 352, 46],
      [55, 343, 52],
      [0, 343, 59],
    ),
    line(
      0.8,
      [0, 395, 46],
      [62, 395, 41],
      [77, 379, 34],
      [74, 350, 34],
      [62, 336, 38],
      [0, 336, 45],
    ),
    ring(37, 366, 10, 12, 56, 1.12),
    ring(37, 366, 5, 6, 57, 0.66),
    line(0.94, [90, 383, 8], [101, 376, 6], [101, 340, 6], [87, 336, 8]),
    line(0.9, [18, 300, 0], [18, 270, 0], [57, 268, 1]),
    line(0.87, [35, 304, 0], [35, 268, 0], [57, 268, 2]),
  )
  for (let i = 0; i < 4; i++)
    paths.push(line(0.72, [0, 301 - 9 * i, 23], [33, 301 - 9 * i, 13]))
  // 16–37. Chest plates, power core, spine, hip housing.
  for (let i = 0; i < 5; i++) {
    const z = 46 - 20 * i
    paths.push(
      line(
        i === 0 ? 1.25 : 0.48,
        [0, 265, z],
        [106, 265, z],
        [141, 234, z],
        [117, 125, z],
        [78, 96, z],
        [0, 96, z],
      ),
    )
  }
  paths.push(
    line(
      1,
      [0, 244, 59],
      [95, 244, 57],
      [115, 223, 51],
      [101, 180, 50],
      [53, 142, 68],
      [0, 142, 70],
    ),
    line(
      0.8,
      [0, 231, 63],
      [89, 231, 59],
      [96, 219, 56],
      [91, 204, 55],
      [42, 164, 68],
    ),
    line(
      0.92,
      [4, 136, 65],
      [42, 136, 59],
      [89, 169, 57],
      [81, 139, 52],
      [57, 117, 53],
      [4, 117, 56],
    ),
  )
  for (let i = 0; i < 3; i++)
    paths.push((t) => [
      cos(PI * (t - 0.5)) * (24 - i * 7),
      190 + sin(PI * (t - 0.5)) * (24 - i * 7),
      78,
      0.8,
    ])
  for (let i = 0; i < 6; i++) {
    const y = 92 - 14 * i,
      x = 72 - 4 * Math.sin(i * 0.7)
    paths.push(
      line(0.86, [0, y, 44], [x - 16, y, 39], [x, y + 9, 10], [x, y + 2, -24]),
    )
  }
  for (let i = 0; i < 5; i++) {
    const z = 38 - 17 * i
    paths.push(
      line(
        i === 0 ? 1.15 : 0.45,
        [0, 16, z],
        [81, 16, z],
        [121, 0, z],
        [114, -50, z],
        [60, -67, z],
        [0, -67, z],
      ),
    )
  }
  // 38–57. Shoulder cage, elbow bearing and two-finger gripper.
  paths.push(
    line(
      1.28,
      [120, 246, 11],
      [153, 256, 23],
      [190, 250, 20],
      [219, 209, 16],
      [216, 174, 21],
      [158, 167, 28],
      [140, 211, 21],
    ),
    line(
      0.88,
      [135, 233, 45],
      [176, 235, 49],
      [195, 207, 43],
      [193, 189, 43],
      [161, 185, 44],
      [150, 218, 45],
    ),
    ring(173, 211, 16, 16, 51, 0.76),
    ring(173, 211, 8, 8, 51, 0.59),
  )
  for (let i = 0; i < 4; i++) {
    const z = 24 - 15 * i
    paths.push(
      line(
        0.95,
        [179, 165, z],
        [190, 81, z],
        [237, 91, z],
        [208, 170, z],
        [179, 165, z],
      ),
    )
  }
  paths.push(
    ring(218, 57, 31, 31, 22, 1),
    ring(218, 57, 20, 20, 25, 0.88),
    ring(218, 57, 8, 8, 29, 0.75),
  )
  for (let i = 0; i < 4; i++) {
    const z = 27 - 17 * i
    paths.push(
      line(
        0.84,
        [197, 26, z],
        [247, 39, z],
        [267, 11, z],
        [269, -69, z],
        [228, -80, z],
        [195, -2, z],
        [197, 26, z],
      ),
    )
  }
  paths.push(
    line(
      1,
      [216, 16, 37],
      [244, 21, 38],
      [253, -43, 35],
      [237, -45, 37],
      [216, 16, 37],
    ),
    line(0.95, [237, -76, 9], [238, -98, 8], [274, -92, 8], [266, -70, 9]),
    line(
      1.15,
      [244, -97, 9],
      [227, -120, 16],
      [233, -158, 19],
      [244, -164, 22],
      [244, -129, 27],
      [254, -119, 28],
    ),
    line(
      1.1,
      [267, -94, 7],
      [290, -110, 9],
      [296, -147, 17],
      [283, -161, 24],
      [275, -124, 28],
      [259, -119, 28],
    ),
    line(0.78, [244, -99, 17], [258, -109, 18], [274, -94, 17]),
  )
  // 58–79. Upper legs pivot at the hips, lower legs at the knee bearings.
  paths.push(ring(83, -37, 22, 22, 42, 0.8), ring(83, -37, 12, 12, 43, 0.79))
  for (let i = 0; i < 5; i++) {
    const z = 38 - 18 * i
    paths.push(
      line(
        i === 0 ? 1.1 : 0.53,
        [49, -69, z],
        [54, -164, z],
        [121, -160, z],
        [133, -85, z],
        [121, -60, z],
        [49, -69, z],
      ),
    )
  }
  paths.push(
    line(
      0.83,
      [69, -85, 46],
      [75, -139, 47],
      [102, -139, 47],
      [111, -81, 45],
      [69, -85, 46],
    ),
    ring(88, -198, 39, 39, 38, 1.14),
    ring(88, -198, 25, 25, 44, 0.91),
    ring(88, -198, 11, 11, 47, 0.73),
  )
  for (let i = 0; i < 5; i++) {
    const z = 34 - 17 * i
    paths.push(
      line(
        i === 0 ? 1.16 : 0.53,
        [55, -229, z],
        [45, -257, z],
        [61, -355, z],
        [124, -355, z],
        [135, -256, z],
        [121, -222, z],
        [55, -229, z],
      ),
    )
  }
  paths.push(
    line(
      0.88,
      [64, -246, 43],
      [77, -331, 41],
      [107, -331, 41],
      [117, -246, 43],
      [64, -246, 43],
    ),
    line(
      0.84,
      [74, -354, 28],
      [74, -375, 29],
      [112, -375, 29],
      [112, -354, 28],
    ),
  )
  for (let i = 0; i < 4; i++) {
    const y = -425 + i * 5
    paths.push(
      line(
        0.85,
        [41, y, 74],
        [162, y, 69],
        [129, y + 20, -29],
        [52, y + 20, -29],
        [41, y, 74],
      ),
    )
  }
  return paths
}

const shapes = [mannequin(), robot()]
export function experiencePoint(pose: number, i: number, t: number): Point {
  const [x, y, z, gain] = shapes[pose - 5][i >> 1](t)
  return [(i % 2 ? x : -x) / 1000, y / 1000, z / 1000, gain]
}

export const experienceMotion = `
  if (pose==5. && settled>0.) {
    float fit=settled*(.67+.33*roles.x);
    float scan=.45*sin(clock*1.55);
    float band=1.-smoothstep(.0,.065,abs(p.y-scan));
    gleam+=fit*band*.67;
    if(lane>=84.){
      // The fitting pass draws loose fabric onto the scanned body.
      float loosen=fit*smoothstep(-.08,.24,p.y-scan);
      p.x*=1.+.18*loosen;
      p.z+=.04*loosen;
      p.y+=.016*loosen*sin(12.*p.x+clock*1.75);
      gain-=.46*loosen;
    }else if(lane>=74.){
      gleam+=fit*(.42+.84*band);
    }else if(lane>=60.){
      gain*=1.-smoothstep(.30,.43,-p.y)*settled;
    }
  }else if(pose==6. && settled>0.){
    float power=settled*(.61+.39*roles.y);
    float side=mod(lane,2.)*2.-1.;
    float stride=side*sin(clock*2.4)*power;
    if(lane<32.){
      p.xz=rot(.28*power*sin(clock*.93))*p.xz;
      if(lane>=14. && lane<18.) gleam+=power*.52;
    }else if(lane<76.){
      if(lane>=48. && lane<54.){
        gain*=1.-.61*settled;
        gleam+=power*(.09+.08*sin(clock*2.4));
      }
    }else if(lane<116.){
      vec2 shoulder=vec2(side*.173,.211);
      vec2 elbow=vec2(side*.218,.057);
      if(lane>=98.){
        p.xy=elbow+rot(-side*power*(.30+.26*sin(clock*2.4)))*(p.xy-elbow);
      }
      p.yz=vec2(shoulder.y,0.)+rot(.31*stride)*(p.yz-vec2(shoulder.y,0.));
    }else {
      if(lane>=138.){
        p.yz=vec2(-.198,0.)+rot(.42*max(0.,stride))*(p.yz-vec2(-.198,0.));
      }
      p.yz=vec2(-.037,0.)+rot(-.34*stride)*(p.yz-vec2(-.037,0.));
    }
    p.y+=.007*power*cos(clock*4.8);
  }
`
