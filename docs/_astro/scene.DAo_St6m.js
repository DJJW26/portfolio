import{t as We}from"./Site.astro_astro_type_script_index_1_lang.DBFlMVZB.js";import{a as Et,s as Lt,c as nt,f as Ve}from"./forms.CFWnY26I.js";function je(e){const b=document.querySelector(".hero h1"),l=e.createTexture();return e.bindTexture(e.TEXTURE_2D,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),()=>{const u=b.getBoundingClientRect(),t=getComputedStyle(b),x=parseFloat(t.fontSize),i=new DOMMatrixReadOnly(t.transform==="none"?void 0:t.transform),n=Math.ceil(x*.28),h=36/x,_=document.createElement("canvas"),g=_.width=Math.ceil((u.width+2*n)*h),I=_.height=Math.ceil((u.height+2*n)*h),y=_.getContext("2d",{willReadFrequently:!0});if(!y)return[0,0,0,0];y.scale(h,h),y.textBaseline="middle";for(const s of b.children){const p=getComputedStyle(s),M=s.getBoundingClientRect();y.font=p.fontWeight+" "+p.fontSize+" "+p.fontFamily,y.letterSpacing=p.letterSpacing,y.fillText(s.textContent??"",n+M.left-u.left,n+M.top-u.top+M.height/2)}const A=y.getImageData(0,0,g,I).data,R=new Float32Array(g*I),m=new Float32Array(g*I);for(let s=0;s<g*I;s++)for(let p=-4;p<=4;p++)R[s]+=(A[4*(s+p)+3]||0)*(5-Math.abs(p))/25;for(let s=0;s<g*I;s++){for(let p=-4;p<=4;p++)m[s]+=(R[s+g*p]||0)*(5-Math.abs(p))/25;A[s*4+2]=A[s*4+3],A[s*4+3]=255}for(let s=0;s<g*I;s++)A[4*s]=128+((m[s-1]||0)-(m[s+1]||0))*1.45,A[4*s+1]=128+((m[s+g]||0)-(m[s-g]||0))*1.45;return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,g,I,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(A.buffer)),[u.left-i.m41-n,u.top+scrollY-i.m42-n,g/h,I/h]}}function qe(){const e=document.createElement("button");e.type="button",e.dataset.scatter="",e.setAttribute("aria-label","Scatter particles"),e.setAttribute("aria-description","Click to scatter, drag to pull, or press Enter for a centered burst.");let b=!1;try{b=sessionStorage.getItem("continuum-hint")==="1"}catch{}e.addEventListener("pointerenter",o=>{if(!(b||o.pointerType!=="mouse"||e.dataset.scatterPose!=="0")){b=!0,e.dataset.hint="";try{sessionStorage.setItem("continuum-hint","1")}catch{}}}),e.addEventListener("animationend",()=>delete e.dataset.hint),e.hidden=!0,document.body.append(e);let l=0,u=0,t=1,x=0,i=0,n=-1,h=!1,_=!1,g=0,I=0,y=0,A=0,R=0,m=0,s=0,p=0,M=0,pt=0;const X=2.45;let L=0,j=!1,q=0,N=0,G=0,K=0,dt=0,rt=0,Dt=!1,H=-1/0,F=-1/0,mt=0,$=!1,Z=0,J=0,zt=0,Ut=0,wt=0,$t=0,it=0;function ut(){clearTimeout(mt),$=!1,j=!1,F=H=-1/0,s=R=m=y=A=0,h=!1,e.removeAttribute("data-pulling");const o=n;n=-1,o>=0&&e.hasPointerCapture(o)&&e.releasePointerCapture(o)}function At(){e.hidden||(ut(),e.hidden=!0)}function Mt(o){j=o,dt=o?G:0,rt=o?K:0,N=o?q:0,L++}function O(o,D,E=!1){const k=performance.now(),T=h||F!==-1/0||k-H<X*1e3;ut(),$=E,Mt(T),g=o,I=D,H=k}e.style.setProperty("-webkit-touch-callout","none"),e.addEventListener("contextmenu",o=>o.preventDefault()),e.addEventListener("pointerdown",o=>{!o.isPrimary||o.button!==0||n!==-1||(o.pointerType==="mouse"&&o.preventDefault(),delete e.dataset.hint,p=M=0,pt=o.timeStamp,n=o.pointerId,x=o.clientX,i=o.clientY,_=!1,e.setPointerCapture(n),mt=window.setTimeout(()=>O(0,0,!0),3e3))});function Yt(o){if(o.pointerId!==n)return;const D=o.clientX-x,E=o.clientY-i;if(!_&&Math.hypot(D,E)>(o.pointerType==="touch"?10:5)&&(_=!0,clearTimeout(mt)),!_||o.pointerType==="touch")return;h||(Mt(H!==-1/0||F!==-1/0),it=performance.now(),$=!1,R=m=s=0,h=!0,e.dataset.pulling="",y=A=0,H=F=-1/0,g=(x-l)/t,I=(u-i)/t);const k=Math.max(8,o.timeStamp-pt),T=1-Math.exp(-k/32);p+=((D/t-y)/k-p)*T,M+=((-E/t-A)/k-M)*T,pt=o.timeStamp,y=D/t,A=-E/t}e.addEventListener("pointermove",Yt);function Ct(o){const D=1-Math.exp(-Math.min(o,150)/58);R+=(y-R)*D,m+=(A-m)*D;const E=Math.min(1,Math.max(0,(Math.hypot(R,m)-.16)/.57));s=Math.max(s,E*E*(3-2*E))}function Q(){if(clearTimeout(mt),n=-1,!h)return;h=!1,e.removeAttribute("data-pulling"),Dt=!R&&!m&&!s,Dt&&Ct(24),F=performance.now();const o=Math.min(1,.005/Math.max(1e-5,Math.hypot(p,M)));wt=p*o,$t=M*o,J=R,zt=m,Ut=s}e.addEventListener("pointerup",o=>{o.pointerId===n&&(Yt(o),_?Q():O((x-l)/t,(u-i)/t))}),e.addEventListener("lostpointercapture",o=>{o.pointerId===n&&Q()}),e.addEventListener("pointercancel",o=>{o.pointerId===n&&Q()}),e.addEventListener("click",o=>{o.detail===0&&O(0,0)}),window.addEventListener("blur",ut),document.addEventListener("visibilitychange",ut);function kt(o,D,E,k,T,B,W){W||At();const Ht=(o-H)/1e3;Ht>X&&(H=-1/0,$=!1);const w=H===-1/0?-1:Math.max(0,Ht);let tt=0;if(h)tt=1,Ct(D);else if(F!==-1/0){const f=Math.min(1,Math.max(0,(o-F)/(570+Math.max(j?.8:0,Ut)*620))),z=1-f*f*f*(10-15*f+6*f*f);tt=z;const S=1180*f*(1-f)**6,lt=Dt?1-Math.exp(-f*26):1;R=lt*z*J+S*wt,m=lt*z*zt+S*$t,s=lt*Ut*(1-f*f*f),f===1&&(F=-1/0)}const gt=Math.hypot(R,m),vt=.57+.43*Math.min(1,gt/.65),re=G,Ot=K,Rt=Math.min(1,Math.max(0,w/.64)),bt=w<0?tt*(1-.52*s):1-Rt*Rt*(3-2*Rt);G=dt*bt+R*vt,K=rt*bt+m*vt;const xt=re!==G||Ot!==K,Xt=w<0?0:Math.max(N,.47*Math.min(1,w*5))*Math.min(1,(X-w)*1.45),et=$?0:Math.min(.47,w<0?Math.max(N*tt,s*.47,gt*.3):Xt);if(W&&(l!==E||u!==k||t!==T||e.hidden||et!==Z||xt)){l=E,u=k,e.dataset.scatterPose=String(B),B&&delete e.dataset.hint,t=T;const f=T*([.84,.64,.68,.62,.68,.91,.91,.26][B]+et*(innerWidth<=780?.52:1.55)),z=T*([.88,.96,.8,.98,.98,.78,.69,1.06][B]+et*1.55);e.style.width=z+"px",e.style.height=f+"px",e.style.transform="translate3d("+(E+G*T-z/2)+"px,"+(k-K*T-f/2)+"px,0)",e.hidden=!1}Z=et;let st=w<0?.34*s+.3*Math.min(.65,gt):Xt;if($){const f=Math.hypot(Math.max(E,innerWidth-E),Math.max(k,innerHeight-k)),z=1-Math.exp(-6*Math.max(0,w-.52)),S=Math.min(1,(X-w)/1.18);st=Math.max(N*(1-z),f/T*z*S*S*(3-2*S))}w<0&&(st=Math.max(st,N*tt)),q=st;const C=Math.max(0,(o-it)/1e3);return{grabX:g,grabY:I,dx:R,dy:m,tear:s,blast:w,centerX:G,centerY:K,margin:st,nova:$,carry:tt,held:C}}return{update:kt,disable:At,get motionId(){return L},get repeating(){return j},get over(){return!e.hidden&&e.matches(":hover, :focus-visible")},get busy(){return h||F!==-1/0||H!==-1/0}}}const Ge=({choreography:e,illumination:b})=>`#version 300 es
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
  ${b}
  c=mix(c,vec3(1.),paper?0.:.25*depth*depth);
  float alpha=0.;
  vec2 pos=p.xy/(1.-p.z*.44);
  // On small screens the shape separates into banks of drifting dust.
  // Different release times, heights and radii keep their paths asymmetric.
  // Use screen space here so perspective cannot push a bank off the glass.
  float drift=0.;
  float plume=0.;
  if(mobile && scatter>0.){
    float bank=mod(lane,7.);
    float hand=mod(bank,2.)*2.-1.;
    float seed=rand(bank+floor(phase)*7.);
    drift=smoothstep(.025,.38,progress)*(1.-smoothstep(.62,.975,progress));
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
}`,Ke=`#version 300 es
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
}`;function $e(e,b){const l=e.createProgram();for(const[u,t]of[[e.VERTEX_SHADER,Ge(b)],[e.FRAGMENT_SHADER,Ke]]){const x=e.createShader(u);if(e.shaderSource(x,t),e.compileShader(x),!e.getShaderParameter(x,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(x)||"Shader compile failed");e.attachShader(l,x),e.deleteShader(x)}if(e.transformFeedbackVaryings(l,["flightState"],e.INTERLEAVED_ATTRIBS),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))throw Error(e.getProgramInfoLog(l)||"Link failed");return e.useProgram(l),l}function De(){const e=Array.from(document.querySelectorAll("[data-pose]")),b=document.documentElement.scrollHeight-innerHeight;return e.map((l,u)=>{const t=l.getBoundingClientRect(),x=t.left+t.width/2,i=t.top+scrollY+t.height/2,n=innerWidth<=780&&u>0&&u<e.length-1?Math.min(innerHeight*.52,Math.max(innerHeight*.44,t.height/2+12)):innerHeight*.52,h=u===0?0:Math.min(b,i-n);return{x,y:i,size:t.width,focus:h,maxScroll:b}})}const Y=(e,b,l)=>e+(b-e)*l,Nt=e=>Math.min(1,Math.max(e,0));function Qe(e,b){const l=document.createElement("canvas"),u=l.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,powerPreference:"low-power"});if(!u)return;const t=u,x=$e(t,b),i=a=>t.getUniformLocation(x,a),n={roles:i("roles"),contact:i("contact"),titleStrength:i("titleStrength"),demo:i("demo"),finale:i("finale"),ripple:i("ripple"),magnet:i("magnet"),letters:i("letters"),phase:i("phase"),grab:i("grab"),pull:i("pull"),tear:i("tear"),blast:i("blast"),nova:i("nova"),kick:i("kick"),transition:i("transition"),center:i("center"),margin:i("margin"),clock:i("clock"),pass:i("pass"),retained:i("retained"),cursor:i("cursor"),accent:i("accent"),light:i("light"),glow:i("glow"),paper:i("paper"),mobile:i("mobile"),pixels:i("pixels")};function h(a,r){const c=t.createBuffer();return t.bindBuffer(a,c),t.bufferData(a,r,t.STATIC_DRAW),c}const _=new Map,g=new Map;function I(a,r){if(_.has(a))return;const c=g.get(a)??{data:new Float32Array(nt*4),row:0},at=Math.min(Et,c.row+r);Ve(a,c.data,c.row,at),at===Et?(_.set(a,h(t.ARRAY_BUFFER,c.data)),g.delete(a)):(c.row=at,g.set(a,c))}function y(a,r){I(a,Et),t.bindBuffer(t.ARRAY_BUFFER,_.get(a)),t.enableVertexAttribArray(r),t.vertexAttribPointer(r,4,t.FLOAT,!1,0,0)}const A=new Uint16Array(nt+Et);for(let a=0;a<Et;a++){for(let r=0;r<Lt;r++)A[a*(Lt+1)+r]=a*61%Et*Lt+r;A[a*(Lt+1)+Lt]=65535}const R=h(t.ELEMENT_ARRAY_BUFFER,A),m=Uint16Array.from({length:Math.floor(nt/13)},(a,r)=>r*13),s=h(t.ELEMENT_ARRAY_BUFFER,Uint16Array.from({length:nt},(a,r)=>r*103%nt)),p=h(t.ELEMENT_ARRAY_BUFFER,m);h(t.ARRAY_BUFFER,new Float32Array([0,1,2,0,1,2])),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,1,t.FLOAT,!1,0,0),t.enable(t.BLEND),l.dataset.field="",l.setAttribute("aria-hidden","true"),l.hidden=!0;const M=document.createElement("div");M.className="field-light",M.hidden=!0,document.body.append(M,l);const pt=document.querySelectorAll(".hero h1, #projects .project-title, .experience-layout, .about-copy");let X=-1;const L=qe(),j=nt*16,q=[];let N,G=0,K=0,dt=-1;function rt(a){if(!N){t.disableVertexAttribArray(3),t.vertexAttrib4f(3,0,0,-1,0);return}t.bindBuffer(t.ARRAY_BUFFER,N),t.vertexAttribPointer(3,4,t.FLOAT,!1,a===2?208:16,a===0?0:j),t.vertexAttribDivisor(3,a===2?1:0),t.enableVertexAttribArray(3)}function Dt(){const a=q[0]&&N===q[0]?1:0;if(!q[a]){const r=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,r),t.bufferData(t.ARRAY_BUFFER,j*2,t.DYNAMIC_COPY),q[a]=r}y(G,0),y(K,1),t.disableVertexAttribArray(2),t.enable(t.RASTERIZER_DISCARD);for(let r=0;r<=1;r++)rt(r),t.uniform1i(n.pass,r),t.bindBufferRange(t.TRANSFORM_FEEDBACK_BUFFER,0,q[a],r*j,j),t.beginTransformFeedback(t.POINTS),t.drawArrays(t.POINTS,0,nt),t.endTransformFeedback();return t.bindBufferBase(t.TRANSFORM_FEEDBACK_BUFFER,0,null),t.disable(t.RASTERIZER_DISCARD),q[a]}const H=je(t);let F=[0,0,0,0];const mt=Array.from(document.querySelectorAll(".project-list .project")),$=mt.map(a=>a.querySelector("[data-project-title]")?.style.getPropertyValue("--title-name").replace(/^title-/,"art-")),Z=matchMedia("(pointer:coarse)"),J=document.getElementById("contact");let zt=J.offsetTop+J.offsetHeight*.5;const Ut=J.querySelector(".contact-email"),wt=J.querySelector(".address"),$t=document.querySelector(".about-detail");let it={left:0,right:0,top:0,bottom:0};const ut=Array.from(document.querySelectorAll(".experience .role"));let At=0,Mt=0,O=0,Yt=0,Ct=-1,Q={x:0,y:0,half:0};window.addEventListener("pointerdown",a=>{Ct=a.pointerType==="touch"?ut.findIndex(r=>r.contains(a.target)):-1,wt.contains(a.target)&&(k=performance.now())},{passive:!0});let kt=0,o=0,D=!1,E=!1,k=-1/0,T=[],B=[],W="",Ht=1,w=0;const tt=navigator,gt=tt.connection?.saveData,vt=Z.matches&&(navigator.hardwareConcurrency<=4||(tt.deviceMemory??8)<=4),re=vt?.82:1;window.addEventListener("contact-copy",()=>{k=performance.now(),ct()}),document.fonts.ready.then(Jt);let Ot=!1,Rt=!1,bt=!0,xt=0,Xt=0,et=0;const st="portfolio-phase:"+location.pathname;try{if(performance.getEntriesByType("navigation")[0]?.type==="back_forward"){const r=Number(sessionStorage.getItem(st));Number.isFinite(r)&&r>0&&(et=r)}}catch{}window.addEventListener("pagehide",()=>{try{sessionStorage.setItem(st,String(et))}catch{}});let C=1,f=0,z=1,S=De(),lt=0,Zt=0,Tt=0,St=0;function ct(){!xt&&Ot&&!document.hidden&&(xt=requestAnimationFrame(ze))}function Ee(){const a=getComputedStyle(document.documentElement);function r(_t){const Vt=a.getPropertyValue(_t).trim();return[1,3,5].map(Qt=>parseInt(Vt.slice(Qt,Qt+2),16)/255)}const c=r("--frame").reduce((_t,Vt)=>_t+Vt)>1.55;t.blendFunc(t.ONE,c?t.ONE_MINUS_SRC_ALPHA:t.ONE),t.uniform1i(n.paper,+c),T=[...r("--metal"),...r("--accent")],B.length||(B=T.slice()),Ht=Nt(Number(a.getPropertyValue("--density").trim()||1));const at=document.documentElement.dataset.quality||"auto";W!==at&&(W=at,C=W==="performance"?.64:W!=="auto"?1:gt?.55:vt?.64:1,f=w=0),z=Number(a.getPropertyValue("--glow").trim()||1),t.uniform1f(n.glow,z),ct()}function Jt(){bt=!0,ct()}let ie=-1,Wt=!1;function ze(a){xt=0;const r=a-Xt,c=scrollY,at=Q.y-c<innerHeight+120&&wt.matches(Z.matches?":focus-within":":hover,:focus-within"),_t=at?1:Z.matches?.6:0,Vt=Wt&&(O!==_t||a-k<750),Qt=Wt?O>0?31:65:W==="auto"&&C<.64?45:31;if(!bt&&!Vt&&!L.busy&&c===ie&&r<Qt&&Math.abs(lt-Tt)+Math.abs(Zt-St)<.01){ct();return}dt>=0&&L.motionId!==dt&&(N=L.busy?Dt():void 0);const Re=c!==ie||L.busy;if(ie=c,bt){S=De(),F=H();const d=$t.getBoundingClientRect();it={left:d.left,right:d.right,top:d.top+c,bottom:d.bottom+c},zt=J.getBoundingClientRect().top+c+J.offsetHeight*.5;const V=Ut.getBoundingClientRect();Q={x:V.left+V.width/2,y:V.top+c+V.height/2,half:V.width/2},bt=!1}Xt=a,et+=Math.min(r,90)*.001;for(let d=0;d<6;d++)B[d]=Y(B[d],T[d],1-Math.exp(-r/86));t.uniform3f(n.light,B[0],B[1],B[2]),t.uniform3f(n.accent,B[3],B[4],B[5]),Tt+=(lt-Tt)*.075,St+=(Zt-St)*.075;let ot=0;for(;ot<S.length-2&&c>=S[ot+1].focus;)ot++;const jt=S[ot],te=S[ot+1],ee=S[S.length-1],le=c>=ee.maxScroll-1?1:Nt((c-ee.focus)/Math.max(1,ee.maxScroll-ee.focus)),U=le*le*(3-2*le);Wt=U===1,t.uniform1f(n.finale,U);const Te=Math.max(0,(a-k)/750);t.uniform1f(n.ripple,Te<1?Math.sin(Math.PI*Te):0);const Ye=Nt((c-jt.focus)/Math.max(1,te.focus-jt.focus)),It=Nt((Ye-.18)/.64),qt=It*It*(3-2*It),ft=4*qt*(1-qt),ae=innerWidth<=780;t.uniform1i(n.mobile,+ae);const ce=!ae&&ot===6?.15:0,Ft=Y(Y(jt.x,te.x,qt)-ft*ce*Math.min(innerWidth,1600),innerWidth*.5,U),Bt=Y(Y(jt.y,te.y,qt),zt,U)-c,Se=Y(jt.size,te.size,qt),Ce=ae?Y(Se,innerWidth,Math.min(1,ft*1.35)):Se*(1-ft*(ce?.43:.12)),P=Y(Ce,Math.max(innerWidth,innerHeight)*.99,U),v=L.update(a,r,Ft,Bt,P,Math.round(ot+It),ft<.26&&U<.25),fe=Nt(Math.max(ft/.26,U/.25)),Gt=1-fe*fe*(3-2*fe),he=v.centerX*Gt,pe=v.centerY*Gt,_e=v.margin*Gt;t.uniform3f(n.transition,v.carry,v.held,Gt);const ht=Math.round(ot+It),de=mt[ht-1],me=de&&ft<.26?$[ht-1]:"none";me&&l.style.viewTransitionName!==me&&(l.style.viewTransitionName=me);const He=de&&(Z.matches||L.over||de.matches(":hover,:focus-within")),oe=1-Math.exp(-r/135),Ie=ht===5||ht===6?ut.findIndex((d,V)=>V===Ct||d.matches(Z.matches?":focus-within":":hover,:focus-within")):-1;At=Y(At,Ie===0?1:0,oe*.58),Mt=Y(Mt,Ie===1?1:0,oe*.58),t.uniform2f(n.roles,At,Mt),kt=Y(kt,He?1:0,oe),o=Y(o,D&&ft<.3&&!L.busy?1:0,oe);const Fe=(Tt+.5)*innerWidth,Be=(St+.5)*innerHeight+c,Oe=Math.max(it.left-Fe,Fe-it.right,it.top-Be,Be-it.bottom),ue=Nt((Oe-24)/100),ge=ue*ue*(3-2*ue);t.uniform1f(n.demo,kt<.001?0:kt),t.uniform4f(n.magnet,((Tt+.5)*innerWidth-Ft)/P,(Bt-(St+.5)*innerHeight)/P,o<.001?0:o*ge,E?1:0);const ve=We(c);t.uniform1f(n.titleStrength,1-ve.fade),t.uniform4f(n.letters,(F[0]+ve.dx-Ft)/P,(Bt+c-F[1]-ve.dy)/P,ht===0?F[2]/P:0,-F[3]/P),t.uniform2f(n.grab,v.grabX,v.grabY),t.uniform2f(n.pull,v.dx,v.dy),t.uniform1f(n.tear,v.tear),dt=L.busy?L.motionId:-1,dt<0&&(N=void 0),t.uniform1f(n.kick,L.motionId%1024),t.uniform1f(n.blast,v.blast),t.uniform1i(n.nova,+v.nova),t.uniform2f(n.center,he,pe),t.uniform1f(n.margin,_e);const Pe=1.42*P,yt=Pe+2*_e*P,Kt=U>(at?.1:.9)?_t:0,Xe=Math.min(r,Kt===Yt?70:16);Yt=Kt,O=Y(O,Kt,1-Math.exp(-Xe/175)),Math.abs(O-Kt)<.004&&(O=Kt),t.uniform4f(n.contact,(Q.x-Ft)*2/yt,(Bt+c-Q.y)*2/yt,Q.half*2/yt,O);const Pt=Math.min(W==="auto"&&(gt||vt)?896:1500,Math.max(256,Math.ceil(Pe*Math.min(1.7,devicePixelRatio)*C/128)*128));l.width!==Pt&&(l.width=l.height=Pt,t.viewport(0,0,Pt,Pt)),t.uniform1f(n.pixels,Pt*P/yt),X!==ht&&(pt[X]?.removeAttribute("data-lit"),pt[ht]?.setAttribute("data-lit",""),X=ht);const Le=v.blast<0?0:Math.exp(-Math.abs(v.blast-(v.nova?.52:0))*7);M.hidden=!1,M.style.opacity=String(Math.min(1,z*(.37+.55*Le))*(1-U*.65)),M.style.transform=`translate3d(${Ft+he*P-256}px,${Bt-pe*P-256}px,0) scale(${P*(1.58+.46*Le)/512})`,l.style.transform="translate3d("+(Ft+he*P-yt*.5)+"px,"+(Bt-pe*P-yt*.5)+"px,0) scale("+yt/Pt+")",l.style.opacity=String((1-.25*U)*(1-ft*(ae?.12:ce?.58:.19)));const be=ot+It,ne=Math.floor(be),xe=Math.ceil(be);G=ne,K=xe,y(ne,0),y(xe,1),rt(1),t.uniform1f(n.phase,be),t.uniform1f(n.clock,et),t.uniform2f(n.cursor,Tt*ge,St*ge),t.clear(t.COLOR_BUFFER_BIT),t.disableVertexAttribArray(2);const ye=Math.max(.26,Ht*C),Ne=Math.floor(m.length*ye*.76);if(t.uniform1i(n.retained,Ne),l.hidden&&(document.documentElement.dataset.fieldReady="",l.hidden=!1),Wt){t.uniform1i(n.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,p),t.drawElements(t.POINTS,Ne,t.UNSIGNED_SHORT,0),ct();return}if(z>0&&U<.32&&(t.uniform1i(n.pass,3),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,p),t.drawElements(t.POINTS,m.length,t.UNSIGNED_SHORT,0)),U<.32&&(Gt<1||(v.blast<.34||v.blast>(v.nova?1.94:1.5))&&v.tear<.85)&&(N&&rt(0),t.uniform1i(n.pass,0),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,R),t.drawElements(t.LINE_STRIP,Math.round(Et*Math.max(.5,ye))*(Lt+1),t.UNSIGNED_SHORT,0)),N&&rt(1),t.uniform1i(n.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,s),t.drawElements(t.POINTS,Math.round(nt*Y(ye,1,U)),t.UNSIGNED_SHORT,0),U<.32){N&&rt(2),t.uniform1i(n.pass,2);for(let d=0;d<2;d++)t.bindBuffer(t.ARRAY_BUFFER,_.get(d===0?ne:xe)),t.vertexAttribPointer(d,4,t.FLOAT,!1,208,0),t.vertexAttribDivisor(d,1);t.enableVertexAttribArray(2),t.drawArraysInstanced(t.TRIANGLES,0,6,Math.floor(nt/13)),t.vertexAttribDivisor(0,0),t.vertexAttribDivisor(1,0)}for(let d=1;d<S.length;d++){const V=(ne+d)%S.length;if(!_.has(V)){I(V,12);break}}W==="auto"&&!gt&&!Wt&&r<500&&(f=r>(Re?29:C<.64?62:49)?f+1:Math.max(0,f-1),w=r<(Re?21:C<.64?54:39)?w+1:0,f>=14&&(C=Math.max(vt?.46:.55,C-.18),f=w=0),w>=150&&(C=Math.min(re,C+.18),f=w=0)),ct()}const se=new ResizeObserver(Jt);se.observe(document.body),se.observe(e),se.observe(wt);let we=innerWidth,Ae=innerHeight,Me=0;function Ue(){clearTimeout(Me);const a=Z.matches&&we===innerWidth&&Math.abs(innerHeight-Ae)<145;function r(){we=innerWidth,Ae=innerHeight,Jt()}a?Me=window.setTimeout(r,105):r()}window.addEventListener("resize",Ue),window.addEventListener("scroll",ct,{passive:!0}),window.addEventListener("mercury-color",Ee),window.addEventListener("pointermove",a=>{D=a.pointerType!=="touch",E=a.target instanceof Element&&!!a.target.closest("button:not([data-scatter]), a:not(.about-detail a)"),lt=a.clientX/innerWidth-.5,Zt=a.clientY/innerHeight-.5},{passive:!0}),document.addEventListener("pointerleave",()=>{D=!1,lt=Zt=0}),document.addEventListener("visibilitychange",ct),l.addEventListener("webglcontextlost",()=>{Rt=!0,ke(!1)}),Ee();function ke(a){Ot=a&&!Rt,Ot?Jt():(L.disable(),cancelAnimationFrame(xt),xt=0,M.hidden=!0,pt[X]?.removeAttribute("data-lit"),X=-1,l.hidden=!0,delete document.documentElement.dataset.fieldReady)}return ke}export{Qe as mount};
