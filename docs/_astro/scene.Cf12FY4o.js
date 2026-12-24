import{t as e}from"./Site.astro_astro_type_script_index_1_lang.B8JD5FmU.js";import{n as t,t as n}from"./forms.GVePDR4n.js";var r=({choreography:e,illumination:t})=>`#version 300 es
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
  ${e}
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
  ${t}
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
}`,i=`#version 300 es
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
}`;async function a(e,t,n){let a=e.getExtension(`KHR_parallel_shader_compile`),o=e.createProgram(),s=[[e.VERTEX_SHADER,r(t)],[e.FRAGMENT_SHADER,i]].map(([t,n])=>{let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),e.attachShader(o,r),r});for(e.transformFeedbackVaryings(o,[`flightState`],e.INTERLEAVED_ATTRIBS),e.linkProgram(o);a&&!e.isContextLost()&&!e.getProgramParameter(o,a.COMPLETION_STATUS_KHR);)n(),await new Promise(e=>setTimeout(e,12));if(!e.getProgramParameter(o,e.LINK_STATUS))throw Error([...s.map(t=>e.getShaderInfoLog(t)),e.getProgramInfoLog(o)].filter(Boolean).join(`
`)||`Link failed`);for(let t of s)e.deleteShader(t);return e.useProgram(o),o}function o(){let e=Array.from(document.querySelectorAll(`[data-pose]`)),t=document.documentElement.scrollHeight-innerHeight;return e.map((n,r)=>{let i=n.getBoundingClientRect(),a=i.left+i.width/2,o=i.top+scrollY+i.height/2,s=innerWidth<=780&&r>0&&r<e.length-1?Math.min(innerHeight*.52,Math.max(innerHeight*.44,i.height/2+12)):innerHeight*.52,c=r===0?0:Math.min(t,o-s);return{x:a,y:o,size:i.width,focus:c,maxScroll:t}})}var s=(e,t,n)=>e+(t-e)*n,c=e=>Math.min(1,Math.max(e,0));async function l(r,i){let _=document.createElement(`canvas`),l=_.getContext(`webgl2`,{alpha:!0,depth:!1,antialias:!1,powerPreference:`low-power`});if(!l)return;let d=l;function f(e,t){let n=d.createBuffer();return d.bindBuffer(e,n),d.bufferData(e,t,d.STATIC_DRAW),n}let p=new Map,m=new Map;function h(e,n){if(p.has(e))return;let r=m.get(e)??{data:new Float32Array(71680),row:0},i=Math.min(160,r.row+n);t(e,r.data,r.row,i),i===160?(p.set(e,f(d.ARRAY_BUFFER,r.data)),m.delete(e)):(r.row=i,m.set(e,r))}let g=await a(d,i,()=>h(0,32)),u=e=>d.getUniformLocation(g,e),v={roles:u(`roles`),contact:u(`contact`),titleStrength:u(`titleStrength`),demo:u(`demo`),finale:u(`finale`),ripple:u(`ripple`),magnet:u(`magnet`),letters:u(`letters`),phase:u(`phase`),grab:u(`grab`),pull:u(`pull`),tear:u(`tear`),blast:u(`blast`),nova:u(`nova`),kick:u(`kick`),transition:u(`transition`),center:u(`center`),margin:u(`margin`),clock:u(`clock`),pass:u(`pass`),retained:u(`retained`),cursor:u(`cursor`),accent:u(`accent`),light:u(`light`),glow:u(`glow`),paper:u(`paper`),mobile:u(`mobile`),pixels:u(`pixels`)};function y(e,t){h(e,160),d.bindBuffer(d.ARRAY_BUFFER,p.get(e)),d.enableVertexAttribArray(t),d.vertexAttribPointer(t,4,d.FLOAT,!1,0,0)}let b=new Uint16Array(n+160);for(let e=0;e<160;e++){for(let t=0;t<112;t++)b[e*113+t]=e*61%160*112+t;b[e*113+112]=65535}let x=f(d.ELEMENT_ARRAY_BUFFER,b),S=Uint16Array.from({length:Math.floor(n/13)},(e,t)=>t*13),ee=f(d.ELEMENT_ARRAY_BUFFER,Uint16Array.from({length:n},(e,t)=>t*103%n)),C=f(d.ELEMENT_ARRAY_BUFFER,S);f(d.ARRAY_BUFFER,new Float32Array([0,1,2,0,1,2])),d.enableVertexAttribArray(2),d.vertexAttribPointer(2,1,d.FLOAT,!1,0,0),d.enable(d.BLEND),_.dataset.field=``,_.setAttribute(`aria-hidden`,`true`),_.hidden=!0;let w=document.createElement(`div`);w.className=`field-light`,w.hidden=!0,document.body.append(w,_);let T=document.querySelectorAll(`.hero h1, #projects .project-title, .experience-layout, .about-copy`),E=-1,D=function(){let e=document.createElement(`button`);e.type=`button`,e.dataset.scatter=``,e.setAttribute(`aria-label`,`Scatter particles`),e.setAttribute(`aria-description`,`Click to scatter, drag to pull, or press Enter for a centered burst.`);let t=!1;try{t=sessionStorage.getItem(`continuum-hint`)===`1`}catch{}e.addEventListener(`pointerenter`,n=>{if(!(t||n.pointerType!==`mouse`||e.dataset.scatterPose!==`0`)){t=!0,e.dataset.hint=``;try{sessionStorage.setItem(`continuum-hint`,`1`)}catch{}}}),e.addEventListener(`animationend`,()=>delete e.dataset.hint),e.hidden=!0,document.body.append(e);let n=0,r=0,i=1,a=0,o=0,s=-1,c=!1,l=!1,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=2.45,x=0,S=!1,ee=0,C=0,w=0,T=0,E=0,D=0,te=!1,O=-1/0,k=-1/0,A=0,j=!1,ne=0,M=0,re=0,N=0,ie=0,ae=0,P=0;function F(){clearTimeout(A),j=!1,S=!1,k=O=-1/0,g=m=h=f=p=0,c=!1,e.removeAttribute(`data-pulling`);let t=s;s=-1,t>=0&&e.hasPointerCapture(t)&&e.releasePointerCapture(t)}function oe(){e.hidden||=(F(),!0)}function se(e){S=e,E=e?w:0,D=e?T:0,C=e?ee:0,x++}function I(e,t,n=!1){let r=performance.now(),i=c||k!==-1/0||r-O<b*1e3;F(),j=n,se(i),u=e,d=t,O=r}function ce(t){if(t.pointerId!==s)return;let b=t.clientX-a,x=t.clientY-o;if(!l&&Math.hypot(b,x)>(t.pointerType===`touch`?10:5)&&(l=!0,clearTimeout(A)),!l||t.pointerType===`touch`)return;c||(se(O!==-1/0||k!==-1/0),P=performance.now(),j=!1,m=h=g=0,c=!0,e.dataset.pulling=``,f=p=0,O=k=-1/0,u=(a-n)/i,d=(r-o)/i);let S=Math.max(8,t.timeStamp-y),ee=1-Math.exp(-S/32);_+=((b/i-f)/S-_)*ee,v+=((-x/i-p)/S-v)*ee,y=t.timeStamp,f=b/i,p=-x/i}function L(e){let t=1-Math.exp(-Math.min(e,150)/58);m+=(f-m)*t,h+=(p-h)*t;let n=Math.min(1,Math.max(0,(Math.hypot(m,h)-.16)/.57));g=Math.max(g,n*n*(3-2*n))}function le(){if(clearTimeout(A),s=-1,!c)return;c=!1,e.removeAttribute(`data-pulling`),(te=!m&&!h&&!g)&&L(24),k=performance.now();let t=Math.min(1,.005/Math.max(1e-5,Math.hypot(_,v)));ie=_*t,ae=v*t,M=m,re=h,N=g}return e.style.setProperty(`-webkit-touch-callout`,`none`),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pointerdown`,t=>{t.isPrimary&&t.button===0&&s===-1&&(t.pointerType===`mouse`&&t.preventDefault(),delete e.dataset.hint,_=v=0,y=t.timeStamp,s=t.pointerId,a=t.clientX,o=t.clientY,l=!1,e.setPointerCapture(s),A=window.setTimeout(()=>I(0,0,!0),3e3))}),e.addEventListener(`pointermove`,ce),e.addEventListener(`pointerup`,e=>{e.pointerId===s&&(ce(e),l?le():I((a-n)/i,(r-o)/i))}),e.addEventListener(`lostpointercapture`,e=>{e.pointerId===s&&le()}),e.addEventListener(`pointercancel`,e=>{e.pointerId===s&&le()}),e.addEventListener(`click`,e=>{e.detail===0&&I(0,0)}),window.addEventListener(`blur`,F),document.addEventListener(`visibilitychange`,F),{update:function(t,a,o,s,l,f,p){p||oe();let _=(t-O)/1e3;_>b&&(O=-1/0,j=!1);let v=O===-1/0?-1:Math.max(0,_),y=0;if(c)y=1,L(a);else if(k!==-1/0){let e=Math.min(1,Math.max(0,(t-k)/(570+Math.max(S?.8:0,N)*620))),n=1-e*e*e*(10-15*e+6*e*e);y=n;let r=1180*e*(1-e)**6,i=te?1-Math.exp(-e*26):1;m=i*n*M+r*ie,h=i*n*re+r*ae,g=i*N*(1-e*e*e),e===1&&(k=-1/0)}let x=Math.hypot(m,h),A=.57+.43*Math.min(1,x/.65),F=w,se=T,I=Math.min(1,Math.max(0,v/.64)),ce=v<0?y*(1-.52*g):1-I*I*(3-2*I);w=E*ce+m*A,T=D*ce+h*A;let le=F!==w||se!==T,ue=v<0?0:Math.max(C,.47*Math.min(1,v*5))*Math.min(1,(b-v)*1.45),R=j?0:Math.min(.47,v<0?Math.max(C*y,g*.47,x*.3):ue);if(p&&(n!==o||r!==s||i!==l||e.hidden||R!==ne||le)){n=o,r=s,e.dataset.scatterPose=String(f),f&&delete e.dataset.hint,i=l;let t=e=>Math.round(e/8)*8,a=t(l*([.84,.64,.68,.62,.68,.91,.91,.26][f]+R*(innerWidth<=780?.52:1.55))),c=t(l*([.88,.96,.8,.98,.98,.78,.69,1.06][f]+R*1.55));e.style.width=c+`px`,e.style.height=a+`px`,e.style.transform=`translate3d(`+(o+w*l-c/2)+`px,`+(s-T*l-a/2)+`px,0)`,e.hidden=!1}ne=R;let z=v<0?.34*g+.3*Math.min(.65,x):ue;if(j){let e=Math.hypot(Math.max(o,innerWidth-o),Math.max(s,innerHeight-s)),t=1-Math.exp(-6*Math.max(0,v-.52)),n=Math.min(1,(b-v)/1.18);z=Math.max(C*(1-t),e/l*t*n*n*(3-2*n))}v<0&&(z=Math.max(z,C*y)),ee=z;let de=Math.max(0,(t-P)/1e3);return{grabX:u,grabY:d,dx:m,dy:h,tear:g,blast:v,centerX:w,centerY:T,margin:z,nova:j,carry:y,held:de}},disable:oe,get motionId(){return x},get repeating(){return S},get over(){return!e.hidden&&e.matches(`:hover, :focus-visible`)},get busy(){return c||k!==-1/0||O!==-1/0}}}(),te=n*16,O=[],k,A=0,j=0,ne=-1;function M(e){k?(d.bindBuffer(d.ARRAY_BUFFER,k),d.vertexAttribPointer(3,4,d.FLOAT,!1,e===2?208:16,e===0?0:te),d.vertexAttribDivisor(3,+(e===2)),d.enableVertexAttribArray(3)):(d.disableVertexAttribArray(3),d.vertexAttrib4f(3,0,0,-1,0))}let re=function(e){let t=document.querySelector(`.hero h1`),n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4));let r=``;return()=>{let n=t.getBoundingClientRect(),i=getComputedStyle(t),a=parseFloat(i.fontSize),o=new DOMMatrixReadOnly(i.transform===`none`?void 0:i.transform),s=Math.ceil(a*.28),c=36/a,l=Math.ceil((n.width+2*s)*c),u=Math.ceil((n.height+2*s)*c),d=[n.left-o.m41-s,n.top+scrollY-o.m42-s,l/c,u/c],f=[a,document.fonts.status,...Array.from(t.children,e=>{let t=e.getBoundingClientRect();return[t.left-n.left,t.top-n.top,t.width,t.height].map(Math.round)})].join();if(f===r)return d;let p=document.createElement(`canvas`);p.width=l,p.height=u;let m=p.getContext(`2d`,{willReadFrequently:!0});if(!m)return[0,0,0,0];r=f,m.scale(c,c),m.textBaseline=`middle`;for(let e of t.children){let t=getComputedStyle(e),r=e.getBoundingClientRect();m.font=t.fontWeight+` `+t.fontSize+` `+t.fontFamily,m.letterSpacing=t.letterSpacing,m.fillText(e.textContent??``,s+r.left-n.left,s+r.top-n.top+r.height/2)}let h=m.getImageData(0,0,l,u).data,g=new Float32Array(l*u),_=new Float32Array(l*u);for(let e=0;e<l*u;e++)for(let t=-4;t<=4;t++)g[e]+=(h[4*(e+t)+3]||0)*(5-Math.abs(t))/25;for(let e=0;e<l*u;e++){for(let t=-4;t<=4;t++)_[e]+=(g[e+l*t]||0)*(5-Math.abs(t))/25;h[e*4+2]=h[e*4+3],h[e*4+3]=255}for(let e=0;e<l*u;e++)h[4*e]=128+((_[e-1]||0)-(_[e+1]||0))*1.45,h[4*e+1]=128+((_[e+l]||0)-(_[e-l]||0))*1.45;return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,l,u,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(h.buffer)),d}}(d),N=[0,0,0,0],ie=Array.from(document.querySelectorAll(`.project-list .project`)),ae=ie.map(e=>e.querySelector(`[data-project-title]`)?.style.getPropertyValue(`--title-name`).replace(/^title-/,`art-`)),P=matchMedia(`(pointer:coarse)`),F=document.getElementById(`contact`),oe=F.offsetTop+F.offsetHeight*.5,se=F.querySelector(`.contact-email`),I=F.querySelector(`.address`),ce=document.querySelector(`.about-detail`),L={left:0,right:0,top:0,bottom:0},le=Array.from(document.querySelectorAll(`.experience .role`)),ue=0,R=0,z=0,de=0,et=-1,tt={x:0,y:0,half:0};window.addEventListener(`pointerdown`,e=>{et=e.pointerType===`touch`?le.findIndex(t=>t.contains(e.target)):-1,I.contains(e.target)&&(ot=performance.now())},{passive:!0});let nt=0,rt=0,it=!1,at=!1,ot=-1/0,st=[],B=[],ct=``,lt=1,ut=navigator,dt=ut.connection?.saveData,en=P.matches&&(navigator.hardwareConcurrency<=4||(ut.deviceMemory??8)<=4),tn=en?.82:1;window.addEventListener(`contact-copy`,()=>{ot=performance.now(),G()}),document.fonts.ready.then(K);let nn=!1,rn=!1,an=!0,on=0,sn=0,cn=0,V=`portfolio-phase:`+location.pathname;try{if(performance.getEntriesByType(`navigation`)[0]?.type===`back_forward`){let e=Number(sessionStorage.getItem(V));Number.isFinite(e)&&e>0&&(cn=e)}}catch{}window.addEventListener(`pagehide`,()=>{try{sessionStorage.setItem(V,String(cn))}catch{}});let H=1,ln=1,un=16,U=0,dn=0,er=0,tr=!1,nr=-1/0,W=o(),rr=0,ir=0,ar=0,or=0;function G(){!on&&nn&&!document.hidden&&(on=requestAnimationFrame(ur))}function sr(){let e=getComputedStyle(document.documentElement);function t(t){let n=e.getPropertyValue(t).trim();return[1,3,5].map(e=>parseInt(n.slice(e,e+2),16)/255)}let n=t(`--frame`).reduce((e,t)=>e+t)>1.55;d.blendFunc(d.ONE,n?d.ONE_MINUS_SRC_ALPHA:d.ONE),d.uniform1i(v.paper,+n),st=[...t(`--metal`),...t(`--accent`)],B.length||(B=st.slice()),lt=c(Number(e.getPropertyValue(`--density`).trim()||1));let r=document.documentElement.dataset.quality||`auto`;ct!==r&&(ct=r,H=ct===`performance`?.64:ct===`auto`?dt?.55:en?.64:1:1,un=16,U=dn=er=0),ln=Number(e.getPropertyValue(`--glow`).trim()||1),d.uniform1f(v.glow,ln),G()}function K(){an=!0,G()}let cr=-1,lr=!1;function ur(t){on=0;let r=t-sn,i=scrollY,a=tt.y-i<innerHeight+120&&I.matches(P.matches?`:focus-within`:`:hover,:focus-within`),l=a?1:P.matches?.6:0,u=lr&&(z!==l||t-ot<750),f=lr?z>0?31:65:ct===`auto`&&H<.64?45:31;if(!an&&!u&&!D.busy&&i===cr&&t-nr>160&&r<f&&Math.abs(rr-ar)+Math.abs(ir-or)<.01){G();return}ne>=0&&D.motionId!==ne&&(k=D.busy?function(){let e=O[0]&&k===O[0]?1:0;if(!O[e]){let t=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,t),d.bufferData(d.ARRAY_BUFFER,te*2,d.DYNAMIC_COPY),O[e]=t}y(A,0),y(j,1),d.disableVertexAttribArray(2),d.enable(d.RASTERIZER_DISCARD);for(let t=0;t<=1;t++)M(t),d.uniform1i(v.pass,t),d.bindBufferRange(d.TRANSFORM_FEEDBACK_BUFFER,0,O[e],t*te,te),d.beginTransformFeedback(d.POINTS),d.drawArrays(d.POINTS,0,n),d.endTransformFeedback();return d.bindBufferBase(d.TRANSFORM_FEEDBACK_BUFFER,0,null),d.disable(d.RASTERIZER_DISCARD),O[e]}():void 0);let m=i!==cr||D.busy;if(cr=i,m&&(nr=t),an){W=o(),N=re();let e=ce.getBoundingClientRect();L={left:e.left,right:e.right,top:e.top+i,bottom:e.bottom+i},oe=F.getBoundingClientRect().top+i+F.offsetHeight*.5;let t=se.getBoundingClientRect();tt={x:t.left+t.width/2,y:t.top+i+t.height/2,half:t.width/2},an=!1}sn=t,cn+=Math.min(r,90)*.001;for(let e=0;e<6;e++)B[e]=s(B[e],st[e],1-Math.exp(-r/86));d.uniform3f(v.light,B[0],B[1],B[2]),d.uniform3f(v.accent,B[3],B[4],B[5]),ar+=(rr-ar)*.075,or+=(ir-or)*.075;let g=0;for(;g<W.length-2&&i>=W[g+1].focus;)g++;let b=W[g],ut=W[g+1],nn=W[W.length-1],rn=i>=nn.maxScroll-1?1:c((i-nn.focus)/Math.max(1,nn.maxScroll-nn.focus)),V=rn*rn*(3-2*rn);lr=V===1,d.uniform1f(v.finale,V);let sr=Math.max(0,(t-ot)/750);d.uniform1f(v.ripple,sr<1?Math.sin(Math.PI*sr):0);let K=c((c((i-b.focus)/Math.max(1,ut.focus-b.focus))-.18)/.64),ur=K*K*(3-2*K),q=4*ur*(1-ur),J=innerWidth<=780;d.uniform1i(v.mobile,+J);let dr=!J&&g===6?.15:0,Y=s(s(b.x,ut.x,ur)-q*dr*Math.min(innerWidth,1600),innerWidth*.5,V),X=s(s(b.y,ut.y,ur),oe,V)-i,ei=s(b.size,ut.size,ur),Z=s(J?s(ei,innerWidth,Math.min(1,q*1.35)):ei*(1-q*(dr?.43:.12)),Math.max(innerWidth,innerHeight)*.99,V),Q=D.update(t,r,Y,X,Z,Math.round(g+K),q<.26&&V<.25),ti=c(Math.max(q/.26,V/.25)),ni=1-ti*ti*(3-2*ti),ri=Q.centerX*ni,ii=Q.centerY*ni,ai=Q.margin*ni;d.uniform3f(v.transition,Q.carry,Q.held,ni);let $=Math.round(g+K),oi=ie[$-1],si=oi&&q<.26?ae[$-1]:`none`;si&&_.style.viewTransitionName!==si&&(_.style.viewTransitionName=si);let ci=oi&&(P.matches||D.over||oi.matches(`:hover,:focus-within`)),li=1-Math.exp(-r/135),ui=$===5||$===6?le.findIndex((e,t)=>t===et||e.matches(P.matches?`:focus-within`:`:hover,:focus-within`)):-1;ue=s(ue,+(ui===0),li*.58),R=s(R,+(ui===1),li*.58),d.uniform2f(v.roles,ue,R),nt=s(nt,+!!ci,li),rt=s(rt,it&&q<.3&&!D.busy?1:0,li);let di=(ar+.5)*innerWidth,ea=(or+.5)*innerHeight+i,ta=c((Math.max(L.left-di,di-L.right,L.top-ea,ea-L.bottom)-24)/100),na=ta*ta*(3-2*ta);d.uniform1f(v.demo,nt<.001?0:nt),d.uniform4f(v.magnet,((ar+.5)*innerWidth-Y)/Z,(X-(or+.5)*innerHeight)/Z,rt<.001?0:rt*na,+!!at);let ra=e(i);d.uniform1f(v.titleStrength,1-ra.fade),d.uniform4f(v.letters,(N[0]+ra.dx-Y)/Z,(X+i-N[1]-ra.dy)/Z,$===0?N[2]/Z:0,-N[3]/Z),d.uniform2f(v.grab,Q.grabX,Q.grabY),d.uniform2f(v.pull,Q.dx,Q.dy),d.uniform1f(v.tear,Q.tear),(ne=D.busy?D.motionId:-1)<0&&(k=void 0),d.uniform1f(v.kick,D.motionId%1024),d.uniform1f(v.blast,Q.blast),d.uniform1i(v.nova,+Q.nova),d.uniform2f(v.center,ri,ii),d.uniform1f(v.margin,ai);let ia=1.42*Z,aa=ia+2*ai*Z,oa=V>(a?.1:.9)?l:0,sa=Math.min(r,oa===de?70:16);de=oa,z=s(z,oa,1-Math.exp(-sa/175)),Math.abs(z-oa)<.004&&(z=oa),d.uniform4f(v.contact,(tt.x-Y)*2/aa,(X+i-tt.y)*2/aa,tt.half*2/aa,z);let ca=J?1.42*(V<.32?Math.max(b.size,ut.size):Math.max(innerWidth,innerHeight)*.99):ia,la=Math.min(ct===`auto`&&(dt||en)?896:1500,Math.max(256,Math.ceil(ca*Math.min(1.7,devicePixelRatio)*H/128)*128));_.width!==la&&(_.width=_.height=la,d.viewport(0,0,la,la)),d.uniform1f(v.pixels,la*Z/aa),E!==$&&(T[E]?.removeAttribute(`data-lit`),T[$]?.setAttribute(`data-lit`,``),E=$);let ua=Q.blast<0?0:Math.exp(-Math.abs(Q.blast-(Q.nova?.52:0))*7);w.hidden=!1,w.style.opacity=String(Math.min(1,ln*(.37+.55*ua))*(1-V*.65)),w.style.transform=`translate3d(${Y+ri*Z-256}px,${X-ii*Z-256}px,0) scale(${Z*(1.58+.46*ua)/512})`,_.style.transform=`translate3d(`+(Y+ri*Z-aa*.5)+`px,`+(X-ii*Z-aa*.5)+`px,0) scale(`+aa/la+`)`,_.style.opacity=String((1-.25*V)*(1-q*(J?.12:dr?.58:.19)));let da=g+K,eo=Math.floor(da),to=Math.ceil(da);A=eo,j=to,y(eo,0),y(to,1),M(1),d.uniform1f(v.phase,da),d.uniform1f(v.clock,cn),d.uniform2f(v.cursor,ar*na,or*na),d.clear(d.COLOR_BUFFER_BIT),d.disableVertexAttribArray(2);let no=Math.max(.26,lt*H),ro=Math.floor(S.length*no*.76);if(d.uniform1i(v.retained,ro),_.hidden&&=(document.documentElement.dataset.fieldReady=``,!1),lr)d.uniform1i(v.pass,1),d.bindBuffer(d.ELEMENT_ARRAY_BUFFER,C),d.drawElements(d.POINTS,ro,d.UNSIGNED_SHORT,0),G();else{if(ln>0&&V<.32&&(d.uniform1i(v.pass,3),d.bindBuffer(d.ELEMENT_ARRAY_BUFFER,C),d.drawElements(d.POINTS,S.length,d.UNSIGNED_SHORT,0)),V<.32&&!(J&&K>.28&&K<.72)&&(ni<1||(Q.blast<.34||Q.blast>(Q.nova?1.94:1.5))&&Q.tear<.85)&&(k&&M(0),d.uniform1i(v.pass,0),d.bindBuffer(d.ELEMENT_ARRAY_BUFFER,x),d.drawElements(d.LINE_STRIP,Math.round(160*Math.max(.5,no))*113,d.UNSIGNED_SHORT,0)),k&&M(1),d.uniform1i(v.pass,1),d.bindBuffer(d.ELEMENT_ARRAY_BUFFER,ee),d.drawElements(d.POINTS,Math.round(n*s(no,1,V)),d.UNSIGNED_SHORT,0),V<.32){k&&M(2),d.uniform1i(v.pass,2);for(let e=0;e<2;e++)d.bindBuffer(d.ARRAY_BUFFER,p.get(e===0?eo:to)),d.vertexAttribPointer(e,4,d.FLOAT,!1,208,0),d.vertexAttribDivisor(e,1);d.enableVertexAttribArray(2),d.drawArraysInstanced(d.TRIANGLES,0,6,Math.floor(n/13)),d.vertexAttribDivisor(0,0),d.vertexAttribDivisor(1,0)}for(let e=1;e<(m?3:W.length);e++){let t=(eo+e)%W.length;if(!p.has(t)){h(t,12);break}}if(ct===`auto`&&!dt&&!lr&&r<200){let e=en?.46:.55;m&&tr?(un+=(r-un)*.1,++U>12&&un>21&&H>e?(H=Math.max(e,H-.18),er++,un=16,U=0):un>18?U=Math.min(U,13):U>240&&er<2&&H<tn&&(H=Math.min(tn,H+.18),U=0)):m||(dn=r>(H<.64?62:49)?dn+1:Math.max(0,dn-1))>=14&&(H=Math.max(e,H-.18),dn=0)}tr=m,G()}}let q=new ResizeObserver(K);q.observe(document.body),q.observe(r),q.observe(I);let J=innerWidth,dr=innerHeight,Y=0;window.addEventListener(`resize`,function(){function e(){J=innerWidth,dr=innerHeight,K()}clearTimeout(Y),P.matches&&J===innerWidth&&Math.abs(innerHeight-dr)<145?Y=window.setTimeout(e,105):e()}),window.addEventListener(`scroll`,G,{passive:!0}),window.addEventListener(`mercury-color`,sr),window.addEventListener(`pointermove`,e=>{it=e.pointerType!==`touch`,at=e.target instanceof Element&&!!e.target.closest(`button:not([data-scatter]), a:not(.about-detail a)`),rr=e.clientX/innerWidth-.5,ir=e.clientY/innerHeight-.5},{passive:!0}),document.addEventListener(`pointerleave`,()=>{it=!1,rr=ir=0}),document.addEventListener(`visibilitychange`,G),_.addEventListener(`webglcontextlost`,()=>{rn=!0,X(!1)}),sr();function X(e){(nn=e&&!rn)?K():(D.disable(),cancelAnimationFrame(on),on=0,w.hidden=!0,T[E]?.removeAttribute(`data-lit`),E=-1,_.hidden=!0,delete document.documentElement.dataset.fieldReady)}return X}export{l as mount};