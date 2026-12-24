import { titleMotion } from './title-motion'
type Motion = typeof import('./choreography')
import { letterField } from './letter-field'
import { interactions } from './interaction'
import { count, steps, strands, fill } from './forms'

// Each vertex has a stable identity through all eight forms. The same pair
// of buffers feeds the threads, glowing grains and instanced crystal faces.
const vertex = ({ choreography, illumination }: Motion) => `#version 300 es
precision highp float;
layout(location=0) in vec4 A;
layout(location=1) in vec4 B;
layout(location=2) in float corner;
layout(location=3) in vec4 prior;
out vec4 flightState;
uniform float kick, titleStrength;
uniform vec3 transition;
uniform float clock, phase, pixels, glow;
uniform vec2 cursor, grab, pull, center;
uniform float tear, blast, margin;
uniform vec3 accent, light;
uniform float demo, finale, ripple;
uniform vec4 letters, magnet, contact;
uniform vec2 roles;
uniform sampler2D titleMap;
uniform highp int pass, retained;
uniform bool paper, mobile, nova;
out vec4 tint;
float rand(float x) {
  return fract(sin(x*17.21+1.73)*2371.544);
}
mat2 rot(float a) {
  float s=sin(a),c=cos(a);
  return mat2(c,s,-s,c);
}
void main(){
  flightState=vec4(0.);
  bool shard=pass==2;
  int id=shard?gl_InstanceID*13:gl_VertexID;
  float lane=float(id/112), t=float(id%112)/111.;
  float k=rand(float(id)), n=rand(lane);
  // The final wave drifts out into a sparse, low-cost star field.
  vec2 star=vec2(rand(k*91.),rand(k*173.))-.5;
  vec4 starTint=vec4(0.);
  float starSize=0.;
  if(finale>0.){
    star+=vec2(.013*sin(clock*.21+n*36.),.018*cos(clock*.17+k*41.));
    star*=1.62;
    // Use the same sparse subset while scrolling and at rest. Keep the
    // orbital radius proportional to the type even on portrait screens.
    float gather=0.;
    if(id%5==0 && contact.w>0.){
      float angle=k*6.283185+clock*.12;
      vec2 radius=vec2(contact.z+.031,max(.028,contact.z*.182));
      vec2 halo=contact.xy+(radius+.023*(n-.5))*vec2(cos(angle),sin(angle));
      gather=smoothstep(0.,1.,contact.w);
      star=mix(star,halo,gather);
    }
    star+=normalize(star-contact.xy+vec2(.0001))*ripple*.085;
    float shine=rand(k*411.);
    float flicker=.7+.29*sin(clock*.8+100.*k);
    vec3 hue=mix(accent,light,n);
    vec3 mist=mix(hue,vec3(dot(hue,vec3(.21,.72,.07))),.34);
    starTint=vec4(mix(hue,mist,gather),mix((.22+.48*shine)*flicker,.22+.21*shine,gather));
    starSize=clamp(pixels/660.,.58,1.45)*mix(1.45+3.6*pow(shine,7.),1.65+1.55*shine,gather);
  }
  if(finale==1.){
    gl_Position=vec4(star,0.,1.);
    gl_PointSize=starSize;
    tint=starTint;
    return;
  }
  float f=fract(phase);
  // Detach whole strands in waves, preserving connections within each one.
  float release=.16*n;
  float progress=clamp((f-release)/.84,0.,1.);
  float drift=!mobile?0.:smoothstep(.025,.38,progress)*(1.-smoothstep(.62,.975,progress));
  // This whole strand is dust, so its line has faded out. Skip the work.
  if(pass==0 && drift>=.25 && transition.z==0.){
    gl_Position=vec4(2.,2.,2.,1.);
    gl_PointSize=1.;
    tint=vec4(0.);
    return;
  }
  float m=smoothstep(0.,1.,progress);
  float scatter=4.*m*(1.-m);

  float cloud=1.-smoothstep(0.,.75,abs(phase-3.));
  float hero=1.-smoothstep(0.,1.,phase);
  float solid=smoothstep(0.,1.,phase)*(1.-smoothstep(6.,7.,phase));
  vec4 v=mix(A,B,m);
  vec3 p=v.xyz;
  float a=clock*.55+lane*.147;
  // Differential rotation opens and closes the lobes of the organism.
  float breath=sin(clock*1.28);
  p.xy*=1.+hero*.045*breath;
  p.xy=rot(hero*(.15*sin(clock*.4)+.39*sin(6.*p.z+clock*.48)))*p.xy;
  p.yz=rot(hero*(.28*sin(.38*clock)+.12))*p.yz;
  p.z+=hero*.043*sin(6.283*t*3.+clock+lane*.025);
  p.y+=.018*sin(8.*p.x+clock+p.z*9.)*(1.-.86*solid);
  p.x+=.009*sin(9.*p.y+.55*clock+p.z*8.)*(1.-.86*solid);
  p.xz=rot(.16*sin(clock*.31)+cursor.x*.48)*p.xz;
  p.yz=rot(cursor.y*.41)*p.yz;
  p.xy+=cursor*.052;
  // Break a ribbon along its existing tangent, fan out, then reassemble.
  p.xy+=scatter*vec2(.155*cos(a+6.*t),.16*sin(a+5.*t));
  p.xy=rot(scatter*(p.z*3.+.63))*p.xy;
  ${choreography}
  if(pass!=0){
    float jitter=.002+pow(k,9.)*(.104-solid*.060)+scatter*.065;
    p.xy+=jitter*vec2(rand(k*22.)-.5,rand(k*18.)-.5)*2.;
    if(k>.969){
      p.xy+=vec2(cos(k*4000.+clock*.13),sin(k*4000.+clock*.13))*(.13+.18*n);
      p.z+=.11*sin(a);
    }
  }
  float depth=clamp(.66+p.z*1.46,.32,1.04);
  float ratio=.5+.48*sin(4.5*p.x-4.*p.y+3.*p.z+.6*sin(clock*.45)+n*.63);
  vec3 c=mix(accent,light,ratio);
  float pulse=pow(.5+.5*cos(6.283*(t-clock*.105+n)),22.);
  float intensity=v.w*depth*(.78+.52*pulse)*(1.-.26*scatter)*(1.+cloud*.48);
  intensity*=1.+hero*.35*pow(.5+.5*cos(6.283*t-clock*2.3+p.z*3.),8.);
  ${illumination}
  c=mix(c,vec3(1.),paper?0.:.25*depth*depth);
  float alpha=0.;
  vec2 pos=p.xy/(1.-p.z*.44);
  // On small screens the shape separates into banks of drifting dust.
  // Different release times, heights and radii keep their paths asymmetric.
  // Use screen space here so perspective cannot push a bank off the glass.
  float plume=0.;
  if(mobile && scatter>0.){
    float bank=mod(lane,7.);
    float hand=mod(bank,2.)*2.-1.;
    float seed=rand(bank+floor(phase)*7.);
    float trail=pow(t,1.7);
    float sweep=cos(t*4.1+n*2.7+clock*.57+bank);
    float altitude=(seed-.5)*.37+.58*(.5-progress);
    vec2 anchor=vec2(hand*(.469+.018*sin(bank+clock*.42+5.*progress)),altitude);
    // Each sprite trails away from an ember on its own curved trajectory.
    vec2 wisp=vec2(hand*(.019*sweep-.05*trail*trail),
                   .32*(trail-.24)+.05*sin(n*6.28+bank));
    float radius=.009+.052*trail+.065*pow(k,5.);
    float angle=k*387.+2.*sweep+progress*6.+clock*.43;
    vec2 dust=radius*vec2(cos(angle),1.36*sin(angle));
    pos=mix(pos,anchor+wisp+dust,drift);
    plume=(.3+.7*pow(1.-t,2.))*(.38+.62*abs(sin(a+3.*t)));
    c=mix(c,mix(accent,light,seed),drift*.82);
  }
  vec2 facet=vec2(0.);
  float d=min(pixels/650.,1.65);
  if(pass==0) {
    alpha=intensity*(.16+.24*pulse+.16*cloud)*(1.-.84*scatter)*clamp(d,.42,1.4);
  } else if(pass==1) {
    float shine=pow(rand(k*127.),5.);
    gl_PointSize=clamp((1.38+shine*2.45+pulse*1.4)*d*(.58+depth),1.,12.);
    alpha=intensity*(.34+.56*shine)*(k>.969?.46:1.);
  } else if(shard) {
    int side=gl_VertexID/3;
    int j=int(corner);
    float scale=(.002+.019*pow(n,3.))*(.5+depth)*(.30+hero*.9)*(1.-.76*scatter);
    vec2 offset=j==0?vec2(-1.,0.):j==1?vec2(1.,.14):vec2(.24,side==0?.5:-.56);
    facet=scale*rot(a*.6+32.*k)*offset;
    float glint=pow(.5+.5*sin(clock*1.3+lane+k*18.),4.);
    alpha=(.2+.73*glint)*depth*(side==0?1.:.37);
    c=mix(c,vec3(1.),paper?0.:glint*.8);
  } else {
    gl_PointSize=clamp(d*(17.+38.*n)*(.48+depth),3.,90.);
    alpha=glow*intensity*.18*(1.-.85*failure);
  }
  if(mobile){
    // Fade lines before individual grains disperse. No connecting chords.
    if(pass==0) alpha*=1.-smoothstep(0.,.25,drift);
    else {
      float flicker=smoothstep(.952,.998,k)*(.65+.35*sin(2.*clock+lane));
      float strength=pass==3?1.15:pass==2?.08:.7+flicker*6.;
      alpha*=mix(1.,plume*strength,drift);
      // Let the dust thin out before it reaches the reading column.
      alpha*=mix(1.,smoothstep(.36,.456,abs(pos.x)),drift*drift);
    }
  }
  // Keep the soft falloff on the undisturbed silhouette only.
  alpha*=1.-smoothstep(.57,.69,length(pos));
  if(magnet.z>0.){
    vec2 reach=magnet.xy-pos;
    float force=magnet.z*(1.-smoothstep(.02,.38+.22*magnet.w,length(reach)));
    pos+=reach*force*(.31+.28*magnet.w);
    alpha*=1.+force*.64;
  }
  vec2 rest=pos;
  float opacity=alpha;
  if(nova){
    if(prior.z>=0.) pos=mix(prior.xy,pos,smoothstep(0.,.52,blast));
    float collapse=smoothstep(.04*n,.51,blast);
    float reform=smoothstep(1.21+.36*n,2.45,blast);
    float spread=collapse*(1.-reform);
    float front=exp(-5.*abs(blast-.52))*spread;
    float angle=lane*2.4+.16*(k-.5)+.28*blast*(n-.5);
    float radius=margin*(.05+.95*pow(k,.74));
    pos=rot(spread*(n-.5)*3.)*pos*(1.-.98*spread);
    pos+=radius*vec2(cos(angle),sin(angle));
    facet*=1.-.8*spread;
    float loose=max(spread,prior.z*(1.-collapse));
    flightState=vec4(pos,loose,front);
    if(pass==0) alpha*=1.-smoothstep(.32,.95,loose);
    else {
      c=mix(c,vec3(1.),front*.86);
      alpha*=1.+front*2.+spread*.78;
    }
  } else if(blast>=0.){
    bool repeatHit=prior.z>=0.;
    vec2 origin=repeatHit ? prior.xy : pos;
    vec2 delta=origin-grab;
    float dist=length(delta);
    // A follow-up shock travels faster across the already expanded cloud.
    float delay=repeatHit ? min(.055,.06*dist)+.016*k : .18*dist+.055*k;
    float age=max(0.,blast-delay);
    // Ballistic launch, a slow drift with gravity, then a delayed
    // inward acceleration with a short soft landing at the original form.
    float launch=1.-exp(-age*(6.+5.*n));
    float u=clamp((age-.53-.28*k)/(1.14+.23*n),0.,1.);
    float returnForce=u*u*u*u*(5.-4.*u);
    float spread=mix(max(0.,prior.z),1.,launch)*(1.-returnForce);
    vec2 radial=delta/max(.001,dist);
    float impulse=.05+.47*rand(k*38.)+.10*exp(-dist*5.);
    vec2 flight=rot((k-.5)*2.4+.23*sin(a))*radial*impulse;
    flight+=vec2(.07*sin(7.*a+t),.13-.11*age*age);
    if(repeatHit){
      // Each hit gives the airborne grains a fresh direction. Curve the
      // outermost ones around the cloud so rapid taps cannot empty it.
      float edge=smoothstep(.34,.88,length(origin));
      float spin=rand(k*57.+kick);
      flight=rot((spin-.5)*1.5+sign(spin-.5)*edge*1.55)*flight;
      flight-=origin*edge*.21;
    }
    vec2 target=origin+flight*(mobile?.78:1.);
    if(repeatHit){
      float r=length(target);
      if(r>.74)target*=(.74+.32*(1.-exp(-3.125*(r-.74))))/r;
    }
    pos=mix(mix(origin,target,launch),pos,returnForce);
    float front=max(prior.w*exp(-blast*13.),exp(-age*10.)*smoothstep(0.,.045,age));
    flightState=vec4(pos,spread,front);
    // On phones let the fastest sparks dissolve before they cross the copy.
    if(mobile)alpha*=1.-smoothstep(.38,.61,abs(pos.y))*smoothstep(0.,.35,spread);
    if(pass==0)alpha*=1.-smoothstep(.0,.17,spread);
    else {
      c=mix(c,vec3(1.),front*.72);
      alpha*=1.+front*2.5+spread*.48;
    }
  } else if(transition.x>0.){
    // Hold the captured fragments in world space. Let them drift slightly
    // while held, then ease back to the live, moving formation on release.
    float loose=max(0.,prior.z)*transition.x;
    float flash=prior.w*exp(-transition.y*13.);
    if(prior.z>=0.){
      float drift=loose*.09*sin(transition.y*(1.+k));
      pos=mix(pos,rot(drift*(n-.5))*prior.xy,transition.x);
    }
    // Near the grab the surface tracks the pointer. Distant strands resist,
    // stretch, then release in order, keeping the foreground bundle intact.
    float weight=exp(-3.8*length(pos-grab));
    float detach=smoothstep(.02+.47*n,.56+.44*n,tear);
    float elasticity=mix(.17+.96*weight, .97+.03*n,detach);
    vec2 drag=pull*elasticity;
    vec2 debris=vec2(cos(71.*k+a),sin(71.*k+a))*(.09+.25*k);
    pos+=drag+detach*(debris-.52*pos+grab*.76);
    flightState=vec4(pos,max(loose,detach),flash);
    if(pass==0)alpha*=(1.-smoothstep(0.,.22,detach))*(1.-smoothstep(0.,.17,loose));
    else {
      c=mix(c,vec3(1.),flash*.72);
      alpha*=1.+.66*weight*smoothstep(0.,.17,length(pull))+.22*detach+loose*.48+flash*2.5;
    }
  }
  if(transition.z<1.){
    pos=mix(rest,pos,transition.z);
    alpha=mix(opacity,alpha,transition.z);
  }
  if(letters.z>0. && titleStrength>0.){
    vec2 uv=(pos-letters.xy)/letters.zw;
    if(all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){
      vec3 mask=texture(titleMap,uv).rgb;
      pos+=(mask.rg-vec2(128./255.))*.068*titleStrength;
      alpha*=1.-.92*mask.b*titleStrength;
    }
  }
  pos-=center;
  alpha*=1.-smoothstep(.64+margin,.708+margin,length(pos));
  if(finale>0.){
    if(pass==1){
      float lift=smoothstep(0.,1.,finale);
      pos=mix(pos,star*(.71+margin),lift);
      bool stays=id%13==0 && id/13<retained;
      alpha=mix(alpha,stays?starTint.a:0.,lift);
      gl_PointSize=mix(gl_PointSize,starSize,lift);
      c=mix(c,starTint.rgb,lift);
    } else alpha*=1.-smoothstep(.0,.32,finale);
  }
  tint=vec4(c,clamp(alpha,0.,1.));
  // Move the facet as one piece, even directly over the impact.
  gl_Position=vec4((pos+facet)/(.71+margin),0.,1.);
  // A sprite this faint rounds to nothing. Keep it from being rasterized.
  if((pass==1||pass==3) && tint.a<.0019) gl_Position=vec4(2.,2.,2.,1.);
}`

const fragment = `#version 300 es
precision highp float;
in vec4 tint;
uniform highp int pass;
out vec4 color;
void main(){
  float a=tint.a;
  if(pass==1||pass==3){
    vec2 p=gl_PointCoord*2.-1.;
    float d=dot(p,p);
    a*=pass==1 ? 1.-smoothstep(.06,1.,d) : pow(max(0.,1.-d),4.);
  }
  color=vec4(tint.rgb*a,a);
}`

// Reading a compile or link status blocks the page until the driver is done.
// Where the browser can report progress, wait for it between short tasks and
// use that time to build geometry.
async function buildProgram(
  gl: WebGL2RenderingContext,
  motion: Motion,
  meanwhile: () => void,
) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const program = gl.createProgram()!
  const shaders = (
    [
      [gl.VERTEX_SHADER, vertex(motion)],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const
  ).map(([kind, code]) => {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    return shader
  })
  gl.transformFeedbackVaryings(program, ['flightState'], gl.INTERLEAVED_ATTRIBS)
  gl.linkProgram(program)
  while (
    parallel &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
  ) {
    meanwhile()
    await new Promise((resolve) => setTimeout(resolve, 12))
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(
      [
        ...shaders.map((shader) => gl.getShaderInfoLog(shader)),
        gl.getProgramInfoLog(program),
      ]
        .filter(Boolean)
        .join('\n') || 'Link failed',
    )
  for (const shader of shaders) gl.deleteShader(shader)
  gl.useProgram(program)
  return program
}

function plot() {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-pose]'),
  )
  const maxScroll = document.documentElement.scrollHeight - innerHeight
  return nodes.map((node, i) => {
    const r = node.getBoundingClientRect()
    const x = r.left + r.width / 2,
      y = r.top + scrollY + r.height / 2
    // Keep each mobile subject assembled while the reader reaches its links.
    const anchor = innerWidth <= 780 && i > 0 && i < nodes.length - 1
      ? Math.min(innerHeight * .52, Math.max(innerHeight * .44, r.height / 2 + 12)) : innerHeight * .52
    const focus = i === 0 ? 0 : Math.min(maxScroll, y - anchor)
    return { x, y, size: r.width, focus, maxScroll }
  })
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number) => Math.min(1, Math.max(v, 0))
export async function mount(stage: HTMLElement, motion: Motion) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    alpha: true,
    depth: false,
    antialias: false,
    powerPreference: 'low-power',
  })
  if (!context) return
  const gl = context
  function upload(target: number, data: BufferSource) {
    const buffer = gl.createBuffer()!
    gl.bindBuffer(target, buffer)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return buffer
  }
  const buffers = new Map<number, WebGLBuffer>()
  const preparing = new Map<
    number,
    { data: Float32Array<ArrayBuffer>; row: number }
  >()
  function prepare(index: number, batch: number) {
    if (buffers.has(index)) return
    const job = preparing.get(index) ?? {
      data: new Float32Array(count * 4),
      row: 0,
    }
    const stop = Math.min(strands, job.row + batch)
    fill(index, job.data, job.row, stop)
    if (stop === strands) {
      buffers.set(index, upload(gl.ARRAY_BUFFER, job.data))
      preparing.delete(index)
    } else {
      job.row = stop
      preparing.set(index, job)
    }
  }
  const program = await buildProgram(gl, motion, () => prepare(0, 32))
  const uniform = (key: string) => gl.getUniformLocation(program, key)
  const u = {
    roles: uniform('roles'),
    contact: uniform('contact'),
    titleStrength: uniform('titleStrength'),
    demo: uniform('demo'),
    finale: uniform('finale'),
    ripple: uniform('ripple'),
    magnet: uniform('magnet'),
    letters: uniform('letters'),
    phase: uniform('phase'),
    grab: uniform('grab'),
    pull: uniform('pull'),
    tear: uniform('tear'),
    blast: uniform('blast'),
    nova: uniform('nova'),
    kick: uniform('kick'),
    transition: uniform('transition'),
    center: uniform('center'),
    margin: uniform('margin'),
    clock: uniform('clock'),
    pass: uniform('pass'),
    retained: uniform('retained'),
    cursor: uniform('cursor'),
    accent: uniform('accent'),
    light: uniform('light'),
    glow: uniform('glow'),
    paper: uniform('paper'),
    mobile: uniform('mobile'),
    pixels: uniform('pixels'),
  }
  function bind(index: number, location: number) {
    prepare(index, strands)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(index)!)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0)
  }
  const lines = new Uint16Array(count + strands)
  for (let i = 0; i < strands; i++) {
    for (let j = 0; j < steps; j++)
      lines[i * (steps + 1) + j] = ((i * 61) % strands) * steps + j
    lines[i * (steps + 1) + steps] = 65535
  }
  const threads = upload(gl.ELEMENT_ARRAY_BUFFER, lines)
  const sparks = Uint16Array.from(
    { length: Math.floor(count / 13) },
    (_, i) => i * 13,
  )
  // Draw even samples of the silhouette at any density.
  const points = upload(
    gl.ELEMENT_ARRAY_BUFFER,
    Uint16Array.from({ length: count }, (_, i) => (i * 103) % count),
  )
  const lights = upload(gl.ELEMENT_ARRAY_BUFFER, sparks)
  upload(gl.ARRAY_BUFFER, new Float32Array([0, 1, 2, 0, 1, 2]))
  gl.enableVertexAttribArray(2)
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  canvas.dataset.field = ''
  canvas.setAttribute('aria-hidden', 'true')
  canvas.hidden = true
  // One texture moves with the field. Repaint the adjacent type only at a pose change.
  const light = document.createElement('div')
  light.className = 'field-light'
  light.hidden = true
  document.body.append(light, canvas)
  const labels = document.querySelectorAll(
    '.hero h1, #projects .project-title, .experience-layout, .about-copy',
  )
  let lit = -1
  const gesture = interactions()
  // Interruptions snapshot the last rendered trajectory on the GPU.
  // One bank for threads and one for jittered points, shared by light and
  // crystal passes. Alternate two buffers even during an unlimited chain.
  const bank = count * 16
  const history: WebGLBuffer[] = []
  let saved: WebGLBuffer | undefined
  let lastFrom = 0,
    lastTo = 0,
    drawnMotion = -1
  function prior(pass: number) {
    if (!saved) {
      gl.disableVertexAttribArray(3)
      gl.vertexAttrib4f(3, 0, 0, -1, 0)
      return
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, saved)
    gl.vertexAttribPointer(
      3,
      4,
      gl.FLOAT,
      false,
      pass === 2 ? 16 * 13 : 16,
      pass === 0 ? 0 : bank,
    )
    gl.vertexAttribDivisor(3, pass === 2 ? 1 : 0)
    gl.enableVertexAttribArray(3)
  }
  function snapshot() {
    const index = history[0] && saved === history[0] ? 1 : 0
    if (!history[index]) {
      const buffer = gl.createBuffer()!
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, bank * 2, gl.DYNAMIC_COPY)
      history[index] = buffer
    }
    bind(lastFrom, 0)
    bind(lastTo, 1)
    gl.disableVertexAttribArray(2)
    gl.enable(gl.RASTERIZER_DISCARD)
    for (let pass = 0; pass <= 1; pass++) {
      prior(pass)
      gl.uniform1i(u.pass, pass)
      gl.bindBufferRange(
        gl.TRANSFORM_FEEDBACK_BUFFER,
        0,
        history[index],
        pass * bank,
        bank,
      )
      gl.beginTransformFeedback(gl.POINTS)
      gl.drawArrays(gl.POINTS, 0, count)
      gl.endTransformFeedback()
    }
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
    gl.disable(gl.RASTERIZER_DISCARD)
    return history[index]
  }
  const mapLetters = letterField(gl)
  let bounds = [0, 0, 0, 0]
  const projects = Array.from(
    document.querySelectorAll('.project-list .project'),
  )
  const imageNames = projects.map((node) =>
    node
      .querySelector<HTMLElement>('[data-project-title]')
      ?.style.getPropertyValue('--title-name')
      .replace(/^title-/, 'art-'),
  )
  const coarse = matchMedia('(pointer:coarse)')
  const footer = document.getElementById('contact')!
  let finish = footer.offsetTop + footer.offsetHeight * 0.5
  const email = footer.querySelector<HTMLElement>('.contact-email')!
  const address = footer.querySelector<HTMLElement>('.address')!
  const aboutText = document.querySelector<HTMLElement>('.about-detail')!
  let textBox = { left: 0, right: 0, top: 0, bottom: 0 }
  const roles = Array.from(
    document.querySelectorAll<HTMLElement>('.experience .role'),
  )
  let focus = 0,
    track = 0,
    attraction = 0,
    previousTarget = 0
  let touched = -1
  let link = { x: 0, y: 0, half: 0 }
  window.addEventListener(
    'pointerdown',
    (e) => {
      touched =
        e.pointerType === 'touch'
          ? roles.findIndex((role) => role.contains(e.target as Node))
          : -1
      if (address.contains(e.target as Node)) pulseAt = performance.now()
    },
    { passive: true },
  )
  let demo = 0,
    hover = 0,
    hovering = false,
    button = false,
    pulseAt = -Infinity
  let colorTarget: number[] = [],
    colors: number[] = []
  let mode = '',
    density = 1
  const device = navigator as Navigator & {
    connection?: { saveData?: boolean }
    deviceMemory?: number
  }
  const saving = device.connection?.saveData
  const limited =
    coarse.matches &&
    (navigator.hardwareConcurrency <= 4 || (device.deviceMemory ?? 8) <= 4)
  const ceiling = limited ? 0.82 : 1
  window.addEventListener('contact-copy', () => {
    pulseAt = performance.now()
    request()
  })
  document.fonts.ready.then(resize)
  let active = false,
    lost = false,
    dirty = true,
    frame = 0,
    previous = 0,
    clock = 0
  // A history traversal can reconstruct the document instead of restoring
  // it from the back/forward cache. Resume the last rendered phase then.
  const phaseKey = 'portfolio-phase:' + location.pathname
  try {
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (entry?.type === 'back_forward') {
      const phase = Number(sessionStorage.getItem(phaseKey))
      if (Number.isFinite(phase) && phase > 0) clock = phase
    }
  } catch {}
  window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem(phaseKey, String(clock)) } catch {}
  })
  let quality = 1,
    glow = 1
  // Smoothed frame time while moving, and how long quality has held.
  let pace = 16,
    steady = 0,
    slow = 0,
    drops = 0,
    wasMoving = false,
    movedAt = -Infinity
  let poses = plot()
  let px = 0,
    py = 0,
    gx = 0,
    gy = 0
  function request() {
    if (!frame && active && !document.hidden)
      frame = requestAnimationFrame(draw)
  }
  function tint() {
    const style = getComputedStyle(document.documentElement)
    function rgb(key: string) {
      const hex = style.getPropertyValue(key).trim()
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    }
    const paper = rgb('--frame').reduce((a, b) => a + b) > 1.55
    gl.blendFunc(gl.ONE, paper ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE)
    gl.uniform1i(u.paper, +paper)
    colorTarget = [...rgb('--metal'), ...rgb('--accent')]
    if (!colors.length) colors = colorTarget.slice()
    density = clamp(Number(style.getPropertyValue('--density').trim() || 1))
    const setting = document.documentElement.dataset.quality || 'auto'
    if (mode !== setting) {
      mode = setting
      quality =
        mode === 'performance'
          ? 0.64
          : mode !== 'auto'
            ? 1
            : saving
              ? 0.55
              : limited
                ? 0.64
                : 1
      pace = 16
      steady = slow = drops = 0
    }
    glow = Number(style.getPropertyValue('--glow').trim() || 1)
    gl.uniform1f(u.glow, glow)
    request()
  }
  function resize() {
    dirty = true
    request()
  }
  let lastScroll = -1,
    atEnd = false
  function draw(now: number) {
    frame = 0
    const dt = now - previous
    const s = scrollY
    // A stationary cursor still needs smooth frames while the orbit settles.
    const near = link.y - s < innerHeight + 120 &&
      address.matches(coarse.matches ? ':focus-within' : ':hover,:focus-within')
    const orbitTarget = near ? 1 : coarse.matches ? 0.6 : 0
    const orbitMoving = atEnd && (attraction !== orbitTarget || now - pulseAt < 750)
    const restInterval = atEnd
      ? (attraction > 0 ? 31 : 65)
      : (mode === 'auto' && quality < 0.64 ? 45 : 31)
    // Preserve native scroll cadence, but avoid burning 120 frames per
    // second on a slowly moving sculpture when the reader has stopped.
    if (
      !dirty &&
      !orbitMoving &&
      !gesture.busy &&
      s === lastScroll &&
      now - movedAt > 160 &&
      dt < restInterval &&
      Math.abs(px - gx) + Math.abs(py - gy) < 0.01
    ) {
      request()
      return
    }
    // Capture before updating any of the previous frame's uniforms.
    if (drawnMotion >= 0 && gesture.motionId !== drawnMotion) {
      saved = gesture.busy ? snapshot() : undefined
    }
    const moving = s !== lastScroll || gesture.busy
    lastScroll = s
    if (moving) movedAt = now
    if (dirty) {
      poses = plot()
      bounds = mapLetters()
      const about = aboutText.getBoundingClientRect()
      textBox = { left: about.left, right: about.right, top: about.top + s, bottom: about.bottom + s }
      finish =
        footer.getBoundingClientRect().top + s + footer.offsetHeight * 0.5
      const rect = email.getBoundingClientRect()
      link = {
        x: rect.left + rect.width / 2,
        y: rect.top + s + rect.height / 2,
        half: rect.width / 2,
      }
      dirty = false
    }
    previous = now
    clock += Math.min(dt, 90) * 0.001
    for (let i = 0; i < 6; i++)
      colors[i] = mix(colors[i], colorTarget[i], 1 - Math.exp(-dt / 86))
    gl.uniform3f(u.light, colors[0], colors[1], colors[2])
    gl.uniform3f(u.accent, colors[3], colors[4], colors[5])
    gx += (px - gx) * 0.075
    gy += (py - gy) * 0.075
    let index = 0
    while (index < poses.length - 2 && s >= poses[index + 1].focus) index++
    const a = poses[index],
      b = poses[index + 1]
    const last = poses[poses.length - 1]
    // The final particles travel with the page to the footer. They use a
    // single sparse point pass at rest, with no threads, crystals or glow.
    const endProgress =
      s >= last.maxScroll - 1
        ? 1
        : clamp((s - last.focus) / Math.max(1, last.maxScroll - last.focus))
    const fade = endProgress * endProgress * (3 - 2 * endProgress)
    atEnd = fade === 1
    gl.uniform1f(u.finale, fade)
    const age = Math.max(0, (now - pulseAt) / 750)
    gl.uniform1f(u.ripple, age < 1 ? Math.sin(Math.PI * age) : 0)
    const raw = clamp((s - a.focus) / Math.max(1, b.focus - a.focus))
    const f = clamp((raw - 0.18) / 0.64)
    const m = f * f * (3 - 2 * f),
      arc = 4 * m * (1 - m)
    const mobile = innerWidth <= 780
    gl.uniform1i(u.mobile, +mobile)

    // Keep the approach to the wave clear of the Experience text column.
    const shift = !mobile && index === 6 ? 0.15 : 0
    const x = mix(
      mix(a.x, b.x, m) - arc * shift * Math.min(innerWidth, 1600),
      innerWidth * 0.5,
      fade,
    )
    const y = mix(mix(a.y, b.y, m), finish, fade) - s
    const width = mix(a.size, b.size, m)
    const normal = mobile
      ? mix(width, innerWidth, Math.min(1, arc * 1.35))
      : width * (1 - arc * (shift ? 0.43 : 0.12))
    const size = mix(normal, Math.max(innerWidth, innerHeight) * 0.99, fade)
    const hand = gesture.update(
      now,
      dt,
      x,
      y,
      size,
      Math.round(index + f),
      arc < 0.26 && fade < 0.25,
    )
    // Fade manipulation into scroll choreography before the hit area closes.
    const exit = clamp(Math.max(arc / 0.26, fade / 0.25))
    const influence = 1 - exit * exit * (3 - 2 * exit)
    const offsetX = hand.centerX * influence,
      offsetY = hand.centerY * influence
    const margin = hand.margin * influence
    gl.uniform3f(u.transition, hand.carry, hand.held, influence)
    const pose = Math.round(index + f)
    const project = projects[pose - 1]
    const artName = project && arc < 0.26 ? imageNames[pose - 1] : 'none'
    if (artName && canvas.style.viewTransitionName !== artName)
      canvas.style.viewTransitionName = artName
    const animate =
      project &&
      (coarse.matches ||
        gesture.over ||
        project.matches(':hover,:focus-within'))
    const response = 1 - Math.exp(-dt / 135)
    const role =
      pose === 5 || pose === 6
        ? roles.findIndex(
            (el, i) =>
              i === touched ||
              el.matches(
                coarse.matches ? ':focus-within' : ':hover,:focus-within',
              ),
          )
        : -1
    focus = mix(focus, role === 0 ? 1 : 0, response * 0.58)
    track = mix(track, role === 1 ? 1 : 0, response * 0.58)
    gl.uniform2f(u.roles, focus, track)
    demo = mix(demo, animate ? 1 : 0, response)
    hover = mix(hover, hovering && arc < 0.3 && !gesture.busy ? 1 : 0, response)
    // Ease out both pointer effects around the About paragraph. Use the
    // smoothed pointer, so crossing a link or a line break never snaps the wave.
    const mouseX = (gx + 0.5) * innerWidth
    const mouseY = (gy + 0.5) * innerHeight + s
    const distance = Math.max(textBox.left - mouseX, mouseX - textBox.right,
      textBox.top - mouseY, mouseY - textBox.bottom)
    const t = clamp((distance - 24) / 100)
    const responseWeight = t * t * (3 - 2 * t)
    gl.uniform1f(u.demo, demo < 0.001 ? 0 : demo)
    gl.uniform4f(
      u.magnet,
      ((gx + 0.5) * innerWidth - x) / size,
      (y - (gy + 0.5) * innerHeight) / size,
      hover < 0.001 ? 0 : hover * responseWeight,
      button ? 1 : 0,
    )
    const title = titleMotion(s)
    gl.uniform1f(u.titleStrength, 1 - title.fade)
    gl.uniform4f(
      u.letters,
      (bounds[0] + title.dx - x) / size,
      (y + s - bounds[1] - title.dy) / size,
      pose === 0 ? bounds[2] / size : 0,
      -bounds[3] / size,
    )
    gl.uniform2f(u.grab, hand.grabX, hand.grabY)
    gl.uniform2f(u.pull, hand.dx, hand.dy)
    gl.uniform1f(u.tear, hand.tear)
    drawnMotion = gesture.busy ? gesture.motionId : -1
    if (drawnMotion < 0) saved = undefined
    gl.uniform1f(u.kick, gesture.motionId % 1024)
    gl.uniform1f(u.blast, hand.blast)
    gl.uniform1i(u.nova, +hand.nova)
    gl.uniform2f(u.center, offsetX, offsetY)
    gl.uniform1f(u.margin, margin)
    const base = 1.42 * size
    const side = base + 2 * margin * size
    const target = fade > (near ? 0.1 : 0.9) ? orbitTarget : 0
    // The first frame after a change must not include the preceding idle time.
    const elapsed = Math.min(dt, target === previousTarget ? 70 : 16)
    previousTarget = target
    attraction = mix(attraction, target, 1 - Math.exp(-elapsed / 175))
    if (Math.abs(attraction - target) < 0.004) attraction = target
    gl.uniform4f(
      u.contact,
      ((link.x - x) * 2) / side,
      ((y + s - link.y) * 2) / side,
      (link.half * 2) / side,
      attraction,
    )
    // Reallocating the drawing buffer stalls a phone. Hold one size from pose
    // to pose, then sharpen once for the stars when only they are left.
    const detail = !mobile
      ? base
      : 1.42 * (fade < 0.32 ? Math.max(a.size, b.size) : Math.max(innerWidth, innerHeight) * 0.99)
    const dim = Math.min(
      mode === 'auto' && (saving || limited) ? 896 : 1500,
      Math.max(
        256,
        Math.ceil((detail * Math.min(1.7, devicePixelRatio) * quality) / 128) *
          128,
      ),
    )
    if (canvas.width !== dim) {
      canvas.width = canvas.height = dim
      gl.viewport(0, 0, dim, dim)
    }
    gl.uniform1f(u.pixels, (dim * size) / side)
    if (lit !== pose) {
      labels[lit]?.removeAttribute('data-lit')
      labels[pose]?.setAttribute('data-lit', '')
      lit = pose
    }
    const flare =
      hand.blast < 0
        ? 0
        : Math.exp(-Math.abs(hand.blast - (hand.nova ? 0.52 : 0)) * 7)
    light.hidden = false
    light.style.opacity = String(
      Math.min(1, glow * (0.37 + 0.55 * flare)) * (1 - fade * 0.65),
    )
    light.style.transform = `translate3d(${x + offsetX * size - 256}px,${y - offsetY * size - 256}px,0) scale(${(size * (1.58 + 0.46 * flare)) / 512})`
    canvas.style.transform =
      'translate3d(' +
      (x + offsetX * size - side * 0.5) +
      'px,' +
      (y - offsetY * size - side * 0.5) +
      'px,0) scale(' +
      side / dim +
      ')'
    canvas.style.opacity = String(
      (1 - 0.25 * fade) * (1 - arc * (mobile ? 0.12 : shift ? 0.58 : 0.19)),
    )
    const phase = index + f
    const from = Math.floor(phase),
      to = Math.ceil(phase)
    lastFrom = from
    lastTo = to
    bind(from, 0)
    bind(to, 1)
    prior(1)
    gl.uniform1f(u.phase, phase)
    gl.uniform1f(u.clock, clock)
    gl.uniform2f(u.cursor, gx * responseWeight, gy * responseWeight)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.disableVertexAttribArray(2)
    const fraction = Math.max(0.26, density * quality)
    // Carry the same ordered set of stars into the final inexpensive pass.
    const starCount = Math.floor(sparks.length * fraction * .76)
    gl.uniform1i(u.retained, starCount)
    if (canvas.hidden) {
      document.documentElement.dataset.fieldReady = ''
      canvas.hidden = false
    }
    if (atEnd) {
      gl.uniform1i(u.pass, 1)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lights)
      gl.drawElements(gl.POINTS, starCount, gl.UNSIGNED_SHORT, 0)
      request()
      return
    }
    if (glow > 0 && fade < 0.32) {
      gl.uniform1i(u.pass, 3)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lights)
      gl.drawElements(gl.POINTS, sparks.length, gl.UNSIGNED_SHORT, 0)
    }
    // Skip fully dispersed threads instead of rasterizing transparent lines.
    // On phones every strand has faded between these points of a morph.
    if (
      fade < 0.32 &&
      !(mobile && f > 0.28 && f < 0.72) &&
      (influence < 1 ||
        ((hand.blast < 0.34 || hand.blast > (hand.nova ? 1.94 : 1.5)) &&
          hand.tear < 0.85))
    ) {
      if (saved) prior(0)
      gl.uniform1i(u.pass, 0)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, threads)
      gl.drawElements(
        gl.LINE_STRIP,
        Math.round(strands * Math.max(0.5, fraction)) * (steps + 1),
        gl.UNSIGNED_SHORT,
        0,
      )
    }
    if (saved) prior(1)
    gl.uniform1i(u.pass, 1)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, points)
    gl.drawElements(
      gl.POINTS,
      Math.round(count * mix(fraction, 1, fade)),
      gl.UNSIGNED_SHORT,
      0,
    )
    if (fade < 0.32) {
      if (saved) prior(2)
      gl.uniform1i(u.pass, 2)
      // Every 13th point anchors a faceted fleck.
      for (let i = 0; i < 2; i++) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(i === 0 ? from : to)!)
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 16 * 13, 0)
        gl.vertexAttribDivisor(i, 1)
      }
      gl.enableVertexAttribArray(2)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, Math.floor(count / 13))
      gl.vertexAttribDivisor(0, 0)
      gl.vertexAttribDivisor(1, 0)
    }
    // While scrolling, prepare no further than the shape after next.
    for (let offset = 1; offset < (moving ? 3 : poses.length); offset++) {
      const next = (from + offset) % poses.length
      if (!buffers.has(next)) {
        prepare(next, 12)
        break
      }
    }
    if (mode === 'auto' && !saving && !atEnd && dt < 200) {
      const lowest = limited ? 0.46 : 0.55
      if (moving && wasMoving) {
        // Average the frame times. A phone that misses every other refresh
        // alternates short and long frames, which a plain count cancels out.
        pace += (dt - pace) * 0.1
        steady++
        if (steady > 12 && pace > 21 && quality > lowest) {
          quality = Math.max(lowest, quality - 0.18)
          drops++
          pace = 16
          steady = 0
        } else if (pace > 18) steady = Math.min(steady, 13)
        // Resting frames are throttled, so only smooth movement earns detail
        // back. Stop trying once this device has fallen short twice.
        else if (steady > 240 && drops < 2 && quality < ceiling) {
          quality = Math.min(ceiling, quality + 0.18)
          steady = 0
        }
      } else if (!moving) {
        slow = dt > (quality < 0.64 ? 62 : 49) ? slow + 1 : Math.max(0, slow - 1)
        if (slow >= 14) {
          quality = Math.max(lowest, quality - 0.18)
          slow = 0
        }
      }
    }
    wasMoving = moving
    request()
  }
  const watcher = new ResizeObserver(resize)
  watcher.observe(document.body)
  watcher.observe(stage)
  watcher.observe(address)
  // Browser chrome can resize the viewport on every scroll tick. Keep
  // stable svh anchors through that gesture and remeasure as it settles.
  let measuredWidth = innerWidth,
    measuredHeight = innerHeight,
    settle = 0
  function viewport() {
    clearTimeout(settle)
    const toolbar =
      coarse.matches &&
      measuredWidth === innerWidth &&
      Math.abs(innerHeight - measuredHeight) < 145
    function measure() {
      measuredWidth = innerWidth
      measuredHeight = innerHeight
      resize()
    }
    if (toolbar) settle = window.setTimeout(measure, 105)
    else measure()
  }
  window.addEventListener('resize', viewport)
  window.addEventListener('scroll', request, { passive: true })
  window.addEventListener('mercury-color', tint)
  window.addEventListener(
    'pointermove',
    (event) => {
      hovering = event.pointerType !== 'touch'
      button =
        event.target instanceof Element &&
        !!event.target.closest('button:not([data-scatter]), a:not(.about-detail a)')
      px = event.clientX / innerWidth - 0.5
      py = event.clientY / innerHeight - 0.5
    },
    { passive: true },
  )
  document.addEventListener('pointerleave', () => {
    hovering = false
    px = py = 0
  })
  document.addEventListener('visibilitychange', request)
  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    toggle(false)
  })
  tint()
  function toggle(value: boolean) {
    active = value && !lost
    if (active) resize()
    else {
      gesture.disable()
      cancelAnimationFrame(frame)
      frame = 0
      light.hidden = true
      labels[lit]?.removeAttribute('data-lit')
      lit = -1
      canvas.hidden = true
      delete document.documentElement.dataset.fieldReady
    }
  }
  return toggle
}
