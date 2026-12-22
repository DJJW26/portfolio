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
        [59, 188, 26 * z],
        [145 + 14 * c, 153 + 14 * c, 33 * z],
        [184 + 36 * c, 109 + 12 * c, 42 * z],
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
  // Keep the torso visible behind the separate garment.
  for (let i = 0; i < 7; i++) {
    const k = i / 6
    paths.push(
      line(
        0.86,
        [66 * k, 179, 46 - 25 * k * k],
        [154 * k, 115, 72 - 44 * k * k],
        [159 * k, 34, 70 - 45 * k * k],
        [121 * k, -138, 55 - 34 * k * k],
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
  // 42–79. A flat cutout on its own plane in front of the body.
  // Three inset seams define the crew neck, cuffs and straight hem.
  const z = 166
  for (let i = 0; i < 3; i++) {
    const d = 5 * i
    paths.push(
      line(
        0.84,
        [0, 102 - d, z],
        [26, 107 - d, z],
        [48, 122 - d, z],
        [63, 151 - d, z],
        [147 - d, 126 - d, z],
        [246 - d, 39 - d, z],
        [189 - d, -32 + d, z],
        [141 - d, 4 + d, z],
      ),
      line(1.06, [141 - d, 28, z], [141 - d, -240 + d, z], [0, -240 + d, z]),
    )
  }
  // Parallel weft lines stop at the edges of the neckline and sleeves.
  for (let i = 0; i < 32; i++) {
    const y = 143 - 12 * i
    const start = y <= 102 ? 0 : 63 * Math.sqrt((y - 102) / 49)
    const edge =
      y > 126
        ? 63 + ((151 - y) * 84) / 25
        : y > 39
          ? 147 + ((126 - y) * 99) / 87
          : y > 5
            ? 246 - ((39 - y) * 57) / 71
            : 141
    paths.push(line(0.54, [start, y, z], [edge, y, z]))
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
  // 58–61. One tapered column carries the torso down to a low chassis.
  for (let i = 0; i < 4; i++) {
    const x = 75 - i * 19
    paths.push(
      line(
        i === 0 ? 1.3 : 0.58,
        [x, -65, 22],
        [x * 0.82, -155, 26],
        [x * 1.5, -217, 42],
      ),
    )
  }
  // 62–67. A bevelled, continuous deck, bumper and recessed sensor strip.
  for (let i = 0; i < 4; i++) {
    const y = -215 - i * 24
    paths.push(
      line(
        i === 0 || i === 3 ? 1.28 : 0.56,
        [0, y, 75],
        [174, y, 73],
        [216, y + 10, 32],
        [193, y + 28, -56],
        [0, y + 28, -56],
      ),
    )
  }
  paths.push(
    line(1.14, [0, -291, 69], [160, -291, 64], [128, -345, 59], [0, -345, 59]),
    line(0.87, [0, -311, 75], [101, -311, 74], [94, -328, 74], [0, -328, 75]),
  )
  // 68–75. Wide drive wheels with outer and inner sidewalls, rim and hub.
  for (let i = 0; i < 6; i++) {
    paths.push(
      ring(
        217 + i * 13,
        -345 + i * 1.8,
        62,
        87,
        52 - i * 8,
        i === 0 || i === 5 ? 1.18 : 0.47,
      ),
    )
  }
  paths.push(
    ring(282, -336, 46, 65, 16, 1.04),
    ring(282, -336, 15, 22, 17, 0.67),
  )
  // 76–79. Four rotating spokes per wheel, projected with the rim.
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    paths.push(
      line(
        1.2,
        [282 + 15 * cos(a), -336 + 22 * sin(a), 18],
        [282 + 46 * cos(a), -336 + 65 * sin(a), 18],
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
    // Slide the foreground pattern into registration, then lift it away.
    float floatOut=smoothstep(-.65,.7,cos(clock*1.05))*(1.-.88*roles.x);
    float scan=.41*sin(clock*1.55);
    float band=1.-smoothstep(.0,.052,abs(p.y-scan));
    if(lane>=84.){
      vec3 cloth=v.xyz;
      cloth.x+=.025+.107*floatOut;
      cloth.y+=.012*sin(clock*1.7)-.017*floatOut;
      cloth.z+=.045*floatOut;
      p=mix(p,cloth,settled);
      gain+=settled*(lane<96. ? .07 : .28);
      gleam+=.12*band*settled;
    }else{
      p.x-=settled*(.025+.042*floatOut);
      gain*=1.-.21*settled;
      if(lane>=74.) gleam+=settled*(.27+.43*band);
      else if(lane>=60.) gain*=1.-smoothstep(.30,.43,-p.y)*settled;
    }
  }else if(pose==6. && settled>0.){
    float power=settled*(.61+.39*roles.y);
    float side=mod(lane,2.)*2.-1.;
    float swing=side*sin(clock*1.4)*power;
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
      p.yz=vec2(shoulder.y,0.)+rot(.19*swing)*(p.yz-vec2(shoulder.y,0.));
    }else if(lane>=136.){
      // Keep the axle fixed as the hubs roll and light runs over the tread.
      if(lane>=152.){
        vec2 radii=vec2(.046,.065);
        vec2 hub=vec2(side*.282,-.336);
        vec2 spoke=rot(-clock*1.5)*((v.xy-hub)/radii);
        p.xy+=settled*(hub+spoke*radii-v.xy);
      }else if(lane<148.){
        gleam+=power*.35*pow(.5+.5*cos(6.283185*t*10.+clock*5.),6.);
      }
    }
    p.x+=.018*power*sin(clock*1.5);
    if(lane<116.) p.y+=.004*power*cos(clock*3.);
  }
`
