import{t as Xe}from"./Site.astro_astro_type_script_index_1_lang.DAPtOiLz.js";import{a as xt,s as Bt,c as et,f as We}from"./forms.CEzQLNHk.js";const je=`
  float gleam=0., gain=1.;
  if(!mobile && scatter>0.){
    float u=t-.5, band=lane/159.-.5;
    vec3 path;
    if(phase<1.){
      // The folds flatten into four staggered test planes.
      float row=mod(lane,4.)-1.5;
      path=vec3(.88*u,.074*row+.065*sin(5.*t+clock*.65)+.13*band,.28*band);
      path.xy=rot(-.35+.54*m)*path.xy;
    } else if(phase<2.){
      // Curl the rows clockwise into the replay arc.
      float theta=4.8*(1.-t)-2.3*m+.21*sin(clock*.7)+.36*band;
      float r=.32+.19*band;
      path=vec3(r*cos(theta),.56*r*sin(theta),.24*sin(theta));
      path.xy=rot(.42)*path.xy;
    } else if(phase<3.){
      // Four paths converge at the hub and fan out toward the racks.
      float route=mod(lane,4.)-1.5;
      path=vec3(.91*u,.48*route*u*u+.105*band,.28*band-.11*cos(5.*u));
      path.y+=.034*sin(7.*u-clock*.9+route);
    } else if(phase<4.){
      // A short turn of eight vanes winds the aperture shut.
      float theta=.785398*mod(lane,8.)+1.75*t-1.6*m+.15*sin(.53*clock);
      float r=.054+.33*t+.065*band;
      path=vec3(r*cos(theta),r*sin(theta),.26*band+.17*u);
    } else {
      // Unroll the lens into a broad sheet of water.
      path=vec3(.99*u,.12*band+.072*cos(5.*u+band-clock*.51),.28*band);
      path.xy=rot(.62*(1.-m))*path.xy;
    }
    float travel=scatter*scatter;
    p=mix(p,path,.93*travel);
    p.xz=rot(.3*scatter*(1.-2.*m))*p.xz;
    p.z+=.068*travel;
    gleam=travel*(1.-smoothstep(.0,.17,abs(t-m)));
  }

  // The lane groups below correspond to the meshes in project-forms.ts.
  // Use distance to the nearest pose so entering and leaving share a pose.
  float pose=floor(phase+.5);
  float settled=1.-smoothstep(.03,.31,abs(phase-pose));
  // A quiet cycle runs on arrival. Hover or keyboard focus brings it forward.
  float play=(.66+.34*demo)*settled;
  float failure=0.;
  if(play>0. && pose==1.){
    // Two tests rise together. Only one drops back into the passing grid.
    float cycle=fract(clock*.225);
    float retry=smoothstep(.06,.27,cycle)*(1.-smoothstep(.39,.61,cycle));
    float result=smoothstep(.43,.62,cycle)*(1.-smoothstep(.83,.99,cycle));
    bool persistent=(lane>=126. && lane<135.) || lane>=145.;
    bool recovered=lane>=63. && lane<72.;
    if(persistent){
      float guide=lane>=150. && lane<154. ? t : 1.;
      p.y+=play*guide*(-.12*retry+.062*result);
      p.x+=play*guide*.024*result;
      failure=play*(.25+.75*result);
      // Preserve the cut-out X. This tile stacks several coincident rims.
      if(lane>=154.) gain=.51+.23*result;
      else if(lane<150.) gain=.52+.22*result;
      else gleam+=play*.42*result;
    } else if(recovered){
      p.y+=play*.193*retry;
      p.z+=play*.04*retry;
      gleam+=play*(.53*retry+.81*result);
    } else {
      float tile=lane==144. ? 14. : floor(lane/9.);
      float sweep=abs(tile-(-3.+21.*cycle));
      gain-=play*.40*result;
      gleam+=play*(1.-smoothstep(0.,2.8,sweep));
    }
  } else if(play>0. && pose==2.){
    // A packet crosses the waveform, runs along the replay arc, then
    // returns to the receiver. The two end bars act as terminal nodes.
    float beat=fract(clock*.32);
    float route;
    if(lane<80.) route=.31+.52*t+.014*sin(lane*.07854);
    else if(lane<112.) route=.855;
    else {
      float x=lane<157. ? floor((lane-112.)/3.)/14. : t;
      route=.05+.24*x;
    }
    float elapsed=beat-route;
    float passing=1.-smoothstep(.0,.05+.085*step(0.,elapsed),abs(elapsed));
    if(lane>=112. && lane<157.){
      float bar=floor((lane-112.)/3.);
      p.y+=v.y*play*(.72*passing-.12);
      if(bar==0. || bar==14.){
        float angle=t*6.283185;
        float r=.019+.019*passing+.003*mod(lane,3.);
        p.xy=mix(p.xy,vec2(.025*(bar-7.),0.)+r*vec2(cos(angle),sin(angle)),play);
        gleam+=.55*play;
      }
    } else if(lane<80.){
      p.z+=.065*play*passing;
      p.xy*=1.+.048*play*passing;
    }
    gain-=.43*play;
    gleam+=1.85*passing*play;
  } else if(play>0. && pose==3.){
    // Stagger four round trips. Light a rack exactly when its packet lands.
    if(lane>=48.){
      float rack=lane>=144. ? mod(lane,4.) : floor((lane-48.)/24.);
      float packet=1.-abs(2.*fract(clock*.52+.25*rack)-1.);
      float dist=lane>=144. ? abs(t-packet) : 1.-packet;
      float hit=1.-smoothstep(.0,.24,dist);
      gain-=play*(lane>=144. ? .75 : .37);
      gleam+=play*hit*(lane>=144. ? 2.7 : .86);
    } else {
      float layer=floor(lane/16.)-1.;
      p.y+=play*layer*(.018+.008*sin(clock*6.535));
    }
  } else if(pose==4. && settled>0.){
    // Focus the lens for computer vision. For robotics the outer rings
    // unwind into a meandering track, with a small moving point of light.
    float focus=roles.x*settled;
    float track=roles.y*settled;
    if(lane<128.){
      float tip=t*t*focus;
      p.xy=rot(-.46*tip+.17*track)*p.xy*(1.-.39*tip-.15*track);
      gleam+=focus*(1.-smoothstep(.0,.065,abs(p.y-.26*sin(clock*1.65))));
    } else {
      float run=fract(clock*.24);
      float u=t*2.-1.;
      float offset=.0011*(lane-144.);
      vec2 rail=vec2(.407*u,.087*sin(5.*u)+offset);
      p.xy=mix(p.xy,rail,track);
      gleam+=track*(.21+2.4*(1.-smoothstep(.0,.07,abs(t-run))));
      gleam+=focus*.30;
    }
  }
  if(phase>3.5 && phase<4. && lane<128.){
    // Only the inner blade tips close on approach. The barrel stays fixed.
    float shut=smoothstep(3.5,3.81,phase)*(1.-smoothstep(3.81,4.,phase))*t*t;
    p.xy=rot(-.48*shut)*p.xy*(1.-.72*shut);
  } else if(phase>4.5){
    float swell=smoothstep(4.5,5.,phase);
    p.y+=.024*swell*sin(7.*t-1.1*clock+lane*.018);
    p.z+=.036*swell*cos(5.*t-clock+lane*.012);
  }
`,Ve=`
  intensity*=gain+1.7*gleam;
  c=mix(c,accent,min(1.,gleam));
  c=mix(c,light,failure);
`;function qe(e){const l=document.querySelector(".hero h1"),S=e.createTexture();return e.bindTexture(e.TEXTURE_2D,S),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),()=>{const t=l.getBoundingClientRect(),f=getComputedStyle(l),s=parseFloat(f.fontSize),r=new DOMMatrixReadOnly(f.transform==="none"?void 0:f.transform),h=Math.ceil(s*.28),g=36/s,N=document.createElement("canvas"),w=N.width=Math.ceil((t.width+2*h)*g),E=N.height=Math.ceil((t.height+2*h)*g),A=N.getContext("2d",{willReadFrequently:!0});if(!A)return[0,0,0,0];A.scale(g,g),A.textBaseline="middle";for(const i of l.children){const p=getComputedStyle(i),D=i.getBoundingClientRect();A.font=p.fontWeight+" "+p.fontSize+" "+p.fontFamily,A.letterSpacing=p.letterSpacing,A.fillText(i.textContent??"",h+D.left-t.left,h+D.top-t.top+D.height/2)}const _=A.getImageData(0,0,w,E).data,k=new Float32Array(w*E),b=new Float32Array(w*E);for(let i=0;i<w*E;i++)for(let p=-4;p<=4;p++)k[i]+=(_[4*(i+p)+3]||0)*(5-Math.abs(p))/25;for(let i=0;i<w*E;i++){for(let p=-4;p<=4;p++)b[i]+=(k[i+w*p]||0)*(5-Math.abs(p))/25;_[i*4+2]=_[i*4+3],_[i*4+3]=255}for(let i=0;i<w*E;i++)_[4*i]=128+((b[i-1]||0)-(b[i+1]||0))*1.45,_[4*i+1]=128+((b[i+w]||0)-(b[i-w]||0))*1.45;return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,w,E,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(_.buffer)),[t.left-r.m41-h,t.top+scrollY-r.m42-h,w/g,E/g]}}function Ge(){const e=document.createElement("button");e.type="button",e.dataset.scatter="",e.setAttribute("aria-label","Scatter particles"),e.setAttribute("aria-description","Click to scatter, drag to pull, or press Enter for a centered burst.");let l=!1;try{l=sessionStorage.getItem("continuum-hint")==="1"}catch{}e.addEventListener("pointerenter",o=>{if(!(l||o.pointerType!=="mouse"||e.dataset.scatterPose!=="0")){l=!0,e.dataset.hint="";try{sessionStorage.setItem("continuum-hint","1")}catch{}}}),e.addEventListener("animationend",()=>delete e.dataset.hint),e.hidden=!0,document.body.append(e);let S=0,t=0,f=1,s=0,r=0,h=-1,g=!1,N=!1,w=0,E=0,A=0,_=0,k=0,b=0,i=0,p=0,D=0,G=0;const M=2.45;let mt=0,O=!1,H=0,at=0,K=0,X=0,ot=0,Vt=0,Lt=!1,I=-1/0,Y=-1/0,wt=0,B=!1,$=0,zt=0,qt=0,ut=0,Gt=0,nt=0,Nt=0;function rt(){clearTimeout(wt),B=!1,O=!1,Y=I=-1/0,i=k=b=A=_=0,g=!1,e.removeAttribute("data-pulling");const o=h;h=-1,o>=0&&e.hasPointerCapture(o)&&e.releasePointerCapture(o)}function kt(){e.hidden||(rt(),e.hidden=!0)}function j(o){O=o,ot=o?K:0,Vt=o?X:0,at=o?H:0,mt++}function Et(o,U,y=!1){const T=performance.now(),d=g||Y!==-1/0||T-I<M*1e3;rt(),B=y,j(d),w=o,E=U,I=T}e.style.setProperty("-webkit-touch-callout","none"),e.addEventListener("contextmenu",o=>o.preventDefault()),e.addEventListener("pointerdown",o=>{!o.isPrimary||o.button!==0||h!==-1||(o.pointerType==="mouse"&&o.preventDefault(),delete e.dataset.hint,p=D=0,G=o.timeStamp,h=o.pointerId,s=o.clientX,r=o.clientY,N=!1,e.setPointerCapture(h),wt=window.setTimeout(()=>Et(0,0,!0),3e3))});function Dt(o){if(o.pointerId!==h)return;const U=o.clientX-s,y=o.clientY-r;if(!N&&Math.hypot(U,y)>(o.pointerType==="touch"?10:5)&&(N=!0,clearTimeout(wt)),!N||o.pointerType==="touch")return;g||(j(I!==-1/0||Y!==-1/0),Nt=performance.now(),B=!1,k=b=i=0,g=!0,e.dataset.pulling="",A=_=0,I=Y=-1/0,w=(s-S)/f,E=(t-r)/f);const T=Math.max(8,o.timeStamp-G),d=1-Math.exp(-T/32);p+=((U/f-A)/T-p)*d,D+=((-y/f-_)/T-D)*d,G=o.timeStamp,A=U/f,_=-y/f}e.addEventListener("pointermove",Dt);function it(o){const U=1-Math.exp(-Math.min(o,150)/58);k+=(A-k)*U,b+=(_-b)*U;const y=Math.min(1,Math.max(0,(Math.hypot(k,b)-.16)/.57));i=Math.max(i,y*y*(3-2*y))}function st(){if(clearTimeout(wt),h=-1,!g)return;g=!1,e.removeAttribute("data-pulling"),Lt=!k&&!b&&!i,Lt&&it(24),Y=performance.now();const o=Math.min(1,.005/Math.max(1e-5,Math.hypot(p,D)));Gt=p*o,nt=D*o,zt=k,qt=b,ut=i}e.addEventListener("pointerup",o=>{o.pointerId===h&&(Dt(o),N?st():Et((s-S)/f,(t-r)/f))}),e.addEventListener("lostpointercapture",o=>{o.pointerId===h&&st()}),e.addEventListener("pointercancel",o=>{o.pointerId===h&&st()}),e.addEventListener("click",o=>{o.detail===0&&Et(0,0)}),window.addEventListener("blur",rt),document.addEventListener("visibilitychange",rt);function At(o,U,y,T,d,C,Ut){Ut||kt();const Z=(o-I)/1e3;Z>M&&(I=-1/0,B=!1);const P=I===-1/0?-1:Math.max(0,Z);let V=0;if(g)V=1,it(U);else if(Y!==-1/0){const m=Math.min(1,Math.max(0,(o-Y)/(570+Math.max(O?.8:0,ut)*620))),v=1-m*m*m*(10-15*m+6*m*m);V=v;const W=1180*m*(1-m)**6,pt=Lt?1-Math.exp(-m*26):1;k=pt*v*zt+W*Gt,b=pt*v*qt+W*nt,i=pt*ut*(1-m*m*m),m===1&&(Y=-1/0)}const lt=Math.hypot(k,b),Kt=.57+.43*Math.min(1,lt/.65),Yt=K,$t=X,ct=Math.min(1,Math.max(0,P/.64)),ft=P<0?V*(1-.52*i):1-ct*ct*(3-2*ct);K=ot*ft+k*Kt,X=Vt*ft+b*Kt;const Zt=Yt!==K||$t!==X,gt=P<0?0:Math.max(at,.47*Math.min(1,P*5))*Math.min(1,(M-P)*1.45),yt=B?0:Math.min(.47,P<0?Math.max(at*V,i*.47,lt*.3):gt);if(Ut&&(S!==y||t!==T||f!==d||e.hidden||yt!==$||Zt)){S=y,t=T,e.dataset.scatterPose=String(C),C&&delete e.dataset.hint,f=d;const m=d*([.84,.64,.68,.62,.84,.26][C]+yt*(innerWidth<=780?.52:1.55)),v=d*([.88,.96,.8,.98,.86,1.06][C]+yt*1.55);e.style.width=v+"px",e.style.height=m+"px",e.style.transform="translate3d("+(y+K*d-v/2)+"px,"+(T-X*d-m/2)+"px,0)",e.hidden=!1}$=yt;let R=P<0?.34*i+.3*Math.min(.65,lt):gt;if(B){const m=Math.hypot(Math.max(y,innerWidth-y),Math.max(T,innerHeight-T)),v=1-Math.exp(-6*Math.max(0,P-.52)),W=Math.min(1,(M-P)/1.18);R=Math.max(at*(1-v),m/d*v*W*W*(3-2*W))}P<0&&(R=Math.max(R,at*V)),H=R;const J=Math.max(0,(o-Nt)/1e3);return{grabX:w,grabY:E,dx:k,dy:b,tear:i,blast:P,centerX:K,centerY:X,margin:R,nova:B,carry:V,held:J}}return{update:At,disable:kt,get motionId(){return mt},get repeating(){return O},get over(){return!e.hidden&&e.matches(":hover, :focus-visible")},get busy(){return g||Y!==-1/0||I!==-1/0}}}const Ke=`#version 300 es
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
  float iris=1.-smoothstep(0.,.72,abs(phase-4.));
  float solid=smoothstep(0.,1.,phase)*(1.-smoothstep(4.,5.,phase));
  vec4 v=mix(A,B,m);
  vec3 p=v.xyz;
  // The aperture contracts from the inside, leaving the barrel stationary.
  float blade=iris*(1.-smoothstep(.14,.35,length(p.xy)));
  p.xy=rot(blade*.24*sin(clock*.93))*p.xy*(1.+.2*blade*sin(clock*.93));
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
  ${je}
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
  ${Ve}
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
}`,$e=`#version 300 es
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
}`;function Ze(e){const l=e.createProgram();for(const[S,t]of[[e.VERTEX_SHADER,Ke],[e.FRAGMENT_SHADER,$e]]){const f=e.createShader(S);if(e.shaderSource(f,t),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(f)||"Shader compile failed");e.attachShader(l,f),e.deleteShader(f)}if(e.transformFeedbackVaryings(l,["flightState"],e.INTERLEAVED_ATTRIBS),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))throw Error(e.getProgramInfoLog(l)||"Link failed");return e.useProgram(l),l}function ze(){const e=Array.from(document.querySelectorAll("[data-pose]")),l=document.documentElement.scrollHeight-innerHeight;return e.map((S,t)=>{const f=S.getBoundingClientRect(),s=f.left+f.width/2,r=f.top+scrollY+f.height/2,h=t===0?0:Math.min(l,r-innerHeight*.52);return{x:s,y:r,size:f.width,focus:h,maxScroll:l}})}const z=(e,l,S)=>e+(l-e)*S,Pt=e=>Math.min(1,Math.max(e,0));function ta(e){const l=document.createElement("canvas"),S=l.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,powerPreference:"low-power"});if(!S)return;const t=S,f=Ze(t),s=a=>t.getUniformLocation(f,a),r={roles:s("roles"),contact:s("contact"),titleStrength:s("titleStrength"),demo:s("demo"),finale:s("finale"),ripple:s("ripple"),magnet:s("magnet"),letters:s("letters"),phase:s("phase"),grab:s("grab"),pull:s("pull"),tear:s("tear"),blast:s("blast"),nova:s("nova"),kick:s("kick"),transition:s("transition"),center:s("center"),margin:s("margin"),clock:s("clock"),pass:s("pass"),retained:s("retained"),cursor:s("cursor"),accent:s("accent"),light:s("light"),glow:s("glow"),paper:s("paper"),mobile:s("mobile"),pixels:s("pixels")};function h(a,n){const c=t.createBuffer();return t.bindBuffer(a,c),t.bufferData(a,n,t.STATIC_DRAW),c}const g=new Map,N=new Map;function w(a,n){if(g.has(a))return;const c=N.get(a)??{data:new Float32Array(et*4),row:0},Q=Math.min(xt,c.row+n);We(a,c.data,c.row,Q),Q===xt?(g.set(a,h(t.ARRAY_BUFFER,c.data)),N.delete(a)):(c.row=Q,N.set(a,c))}function E(a,n){w(a,xt),t.bindBuffer(t.ARRAY_BUFFER,g.get(a)),t.enableVertexAttribArray(n),t.vertexAttribPointer(n,4,t.FLOAT,!1,0,0)}const A=new Uint16Array(et+xt);for(let a=0;a<xt;a++){for(let n=0;n<Bt;n++)A[a*(Bt+1)+n]=a*61%xt*Bt+n;A[a*(Bt+1)+Bt]=65535}const _=h(t.ELEMENT_ARRAY_BUFFER,A),k=Uint16Array.from({length:Math.floor(et/13)},(a,n)=>n*13),b=h(t.ELEMENT_ARRAY_BUFFER,Uint16Array.from({length:et},(a,n)=>n*103%et)),i=h(t.ELEMENT_ARRAY_BUFFER,k);h(t.ARRAY_BUFFER,new Float32Array([0,1,2,0,1,2])),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,1,t.FLOAT,!1,0,0),t.enable(t.BLEND),l.dataset.field="",l.setAttribute("aria-hidden","true"),l.hidden=!0;const p=document.createElement("div");p.className="field-light",p.hidden=!0,document.body.append(p,l);const D=document.querySelectorAll(".hero h1, #projects .project-title, .experience-layout, .about-copy");let G=-1;const M=Ge(),mt=et*16,O=[];let H,at=0,K=0,X=-1;function ot(a){if(!H){t.disableVertexAttribArray(3),t.vertexAttrib4f(3,0,0,-1,0);return}t.bindBuffer(t.ARRAY_BUFFER,H),t.vertexAttribPointer(3,4,t.FLOAT,!1,a===2?208:16,a===0?0:mt),t.vertexAttribDivisor(3,a===2?1:0),t.enableVertexAttribArray(3)}function Vt(){const a=O[0]&&H===O[0]?1:0;if(!O[a]){const n=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,n),t.bufferData(t.ARRAY_BUFFER,mt*2,t.DYNAMIC_COPY),O[a]=n}E(at,0),E(K,1),t.disableVertexAttribArray(2),t.enable(t.RASTERIZER_DISCARD);for(let n=0;n<=1;n++)ot(n),t.uniform1i(r.pass,n),t.bindBufferRange(t.TRANSFORM_FEEDBACK_BUFFER,0,O[a],n*mt,mt),t.beginTransformFeedback(t.POINTS),t.drawArrays(t.POINTS,0,et),t.endTransformFeedback();return t.bindBufferBase(t.TRANSFORM_FEEDBACK_BUFFER,0,null),t.disable(t.RASTERIZER_DISCARD),O[a]}const Lt=qe(t);let I=[0,0,0,0];const Y=Array.from(document.querySelectorAll(".project-list .project")),wt=Y.map(a=>a.querySelector("[data-project-title]")?.style.getPropertyValue("--title-name").replace(/^title-/,"art-")),B=matchMedia("(pointer:coarse)"),$=document.getElementById("contact");let zt=$.offsetTop+$.offsetHeight*.5;const qt=$.querySelector(".contact-email"),ut=$.querySelector(".address"),Gt=document.querySelector(".about-detail");let nt={left:0,right:0,top:0,bottom:0};const Nt=Array.from(document.querySelectorAll(".experience .role"));let rt=0,kt=0,j=0,Et=0,Dt=-1,it={x:0,y:0,half:0};window.addEventListener("pointerdown",a=>{Dt=a.pointerType==="touch"?Nt.findIndex(n=>n.contains(a.target)):-1,ut.contains(a.target)&&(y=performance.now())},{passive:!0});let st=0,At=0,o=!1,U=!1,y=-1/0,T=[],d=[],C="",Ut=1,Z=0;const P=navigator,V=P.connection?.saveData,lt=B.matches&&(navigator.hardwareConcurrency<=4||(P.deviceMemory??8)<=4),Kt=lt?.82:1;window.addEventListener("contact-copy",()=>{y=performance.now(),ht()}),document.fonts.ready.then(Jt);let Yt=!1,$t=!1,ct=!0,ft=0,Zt=0,gt=0;const yt="portfolio-phase:"+location.pathname;try{if(performance.getEntriesByType("navigation")[0]?.type==="back_forward"){const n=Number(sessionStorage.getItem(yt));Number.isFinite(n)&&n>0&&(gt=n)}}catch{}window.addEventListener("pagehide",()=>{try{sessionStorage.setItem(yt,String(gt))}catch{}});let R=1,J=0,m=1,v=ze(),W=0,pt=0,Mt=0,Tt=0;function ht(){!ft&&Yt&&!document.hidden&&(ft=requestAnimationFrame(Ne))}function xe(){const a=getComputedStyle(document.documentElement);function n(Rt){const Ot=a.getPropertyValue(Rt).trim();return[1,3,5].map(Qt=>parseInt(Ot.slice(Qt,Qt+2),16)/255)}const c=n("--frame").reduce((Rt,Ot)=>Rt+Ot)>1.55;t.blendFunc(t.ONE,c?t.ONE_MINUS_SRC_ALPHA:t.ONE),t.uniform1i(r.paper,+c),T=[...n("--metal"),...n("--accent")],d.length||(d=T.slice()),Ut=Pt(Number(a.getPropertyValue("--density").trim()||1));const Q=document.documentElement.dataset.quality||"auto";C!==Q&&(C=Q,R=C==="performance"?.64:C!=="auto"?1:V?.55:lt?.64:1,J=Z=0),m=Number(a.getPropertyValue("--glow").trim()||1),t.uniform1f(r.glow,m),ht()}function Jt(){ct=!0,ht()}let re=-1,Ct=!1;function Ne(a){ft=0;const n=a-Zt,c=scrollY,Q=it.y-c<innerHeight+120&&ut.matches(B.matches?":focus-within":":hover,:focus-within"),Rt=Q?1:B.matches?.6:0,Ot=Ct&&(j!==Rt||a-y<750),Qt=Ct?j>0?31:65:C==="auto"&&R<.64?45:31;if(!ct&&!Ot&&!M.busy&&c===re&&n<Qt&&Math.abs(W-Mt)+Math.abs(pt-Tt)<.01){ht();return}X>=0&&M.motionId!==X&&(H=M.busy?Vt():void 0);const Me=c!==re||M.busy;if(re=c,ct){v=ze(),I=Lt();const u=Gt.getBoundingClientRect();nt={left:u.left,right:u.right,top:u.top+c,bottom:u.bottom+c},zt=$.getBoundingClientRect().top+c+$.offsetHeight*.5;const q=qt.getBoundingClientRect();it={x:q.left+q.width/2,y:q.top+c+q.height/2,half:q.width/2},ct=!1}Zt=a,gt+=Math.min(n,90)*.001;for(let u=0;u<6;u++)d[u]=z(d[u],T[u],1-Math.exp(-n/86));t.uniform3f(r.light,d[0],d[1],d[2]),t.uniform3f(r.accent,d[3],d[4],d[5]),Mt+=(W-Mt)*.075,Tt+=(pt-Tt)*.075;let tt=0;for(;tt<v.length-2&&c>=v[tt+1].focus;)tt++;const Ht=v[tt],te=v[tt+1],ee=v[v.length-1],se=c>=ee.maxScroll-1?1:Pt((c-ee.focus)/Math.max(1,ee.maxScroll-ee.focus)),L=se*se*(3-2*se);Ct=L===1,t.uniform1f(r.finale,L);const Te=Math.max(0,(a-y)/750);t.uniform1f(r.ripple,Te<1?Math.sin(Math.PI*Te):0);const Ue=Pt((c-Ht.focus)/Math.max(1,te.focus-Ht.focus)),St=Pt((Ue-.18)/.64),Xt=St*St*(3-2*St),dt=4*Xt*(1-Xt),ae=innerWidth<=780;t.uniform1i(r.mobile,+ae);const le=!ae&&tt===4?.15:0,_t=z(z(Ht.x,te.x,Xt)-dt*le*Math.min(innerWidth,1600),innerWidth*.5,L),It=z(z(Ht.y,te.y,Xt),zt,L)-c,Re=z(Ht.size,te.size,Xt),Ye=ae?z(Re,innerWidth,Math.min(1,dt*1.35)):Re*(1-dt*(le?.43:.12)),F=z(Ye,Math.max(innerWidth,innerHeight)*.99,L),x=M.update(a,n,_t,It,F,Math.round(tt+St),dt<.26&&L<.25),ce=Pt(Math.max(dt/.26,L/.25)),Wt=1-ce*ce*(3-2*ce),fe=x.centerX*Wt,pe=x.centerY*Wt,Se=x.margin*Wt;t.uniform3f(r.transition,x.carry,x.held,Wt);const bt=Math.round(tt+St),he=Y[bt-1],de=he&&dt<.26?wt[bt-1]:"none";de&&l.style.viewTransitionName!==de&&(l.style.viewTransitionName=de);const Ce=he&&(B.matches||M.over||he.matches(":hover,:focus-within")),oe=1-Math.exp(-n/135),_e=bt===4?Nt.findIndex((u,q)=>q===Dt||u.matches(B.matches?":focus-within":":hover,:focus-within")):-1;rt=z(rt,_e===0?1:0,oe*.58),kt=z(kt,_e===1?1:0,oe*.58),t.uniform2f(r.roles,rt,kt),st=z(st,Ce?1:0,oe),At=z(At,o&&dt<.3&&!M.busy?1:0,oe);const Ie=(Mt+.5)*innerWidth,Fe=(Tt+.5)*innerHeight+c,Oe=Math.max(nt.left-Ie,Ie-nt.right,nt.top-Fe,Fe-nt.bottom),me=Pt((Oe-24)/100),ue=me*me*(3-2*me);t.uniform1f(r.demo,st<.001?0:st),t.uniform4f(r.magnet,((Mt+.5)*innerWidth-_t)/F,(It-(Tt+.5)*innerHeight)/F,At<.001?0:At*ue,U?1:0);const ge=Xe(c);t.uniform1f(r.titleStrength,1-ge.fade),t.uniform4f(r.letters,(I[0]+ge.dx-_t)/F,(It+c-I[1]-ge.dy)/F,bt===0?I[2]/F:0,-I[3]/F),t.uniform2f(r.grab,x.grabX,x.grabY),t.uniform2f(r.pull,x.dx,x.dy),t.uniform1f(r.tear,x.tear),X=M.busy?M.motionId:-1,X<0&&(H=void 0),t.uniform1f(r.kick,M.motionId%1024),t.uniform1f(r.blast,x.blast),t.uniform1i(r.nova,+x.nova),t.uniform2f(r.center,fe,pe),t.uniform1f(r.margin,Se);const Be=1.42*F,vt=Be+2*Se*F,jt=L>(Q?.1:.9)?Rt:0,He=Math.min(n,jt===Et?70:16);Et=jt,j=z(j,jt,1-Math.exp(-He/175)),Math.abs(j-jt)<.004&&(j=jt),t.uniform4f(r.contact,(it.x-_t)*2/vt,(It+c-it.y)*2/vt,it.half*2/vt,j);const Ft=Math.min(C==="auto"&&(V||lt)?896:1500,Math.max(256,Math.ceil(Be*Math.min(1.7,devicePixelRatio)*R/128)*128));l.width!==Ft&&(l.width=l.height=Ft,t.viewport(0,0,Ft,Ft)),t.uniform1f(r.pixels,Ft*F/vt),G!==bt&&(D[G]?.removeAttribute("data-lit"),D[bt]?.setAttribute("data-lit",""),G=bt);const Pe=x.blast<0?0:Math.exp(-Math.abs(x.blast-(x.nova?.52:0))*7);p.hidden=!1,p.style.opacity=String(Math.min(1,m*(.37+.55*Pe))*(1-L*.65)),p.style.transform=`translate3d(${_t+fe*F-256}px,${It-pe*F-256}px,0) scale(${F*(1.58+.46*Pe)/512})`,l.style.transform="translate3d("+(_t+fe*F-vt*.5)+"px,"+(It-pe*F-vt*.5)+"px,0) scale("+vt/Ft+")",l.style.opacity=String((1-.25*L)*(1-dt*(ae?.12:le?.58:.19)));const ye=tt+St,ne=Math.floor(ye),be=Math.ceil(ye);at=ne,K=be,E(ne,0),E(be,1),ot(1),t.uniform1f(r.phase,ye),t.uniform1f(r.clock,gt),t.uniform2f(r.cursor,Mt*ue,Tt*ue),t.clear(t.COLOR_BUFFER_BIT),t.disableVertexAttribArray(2);const ve=Math.max(.26,Ut*R),Le=Math.floor(k.length*ve*.76);if(t.uniform1i(r.retained,Le),l.hidden&&(document.documentElement.dataset.fieldReady="",l.hidden=!1),Ct){t.uniform1i(r.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,i),t.drawElements(t.POINTS,Le,t.UNSIGNED_SHORT,0),ht();return}if(m>0&&L<.32&&(t.uniform1i(r.pass,3),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,i),t.drawElements(t.POINTS,k.length,t.UNSIGNED_SHORT,0)),L<.32&&(Wt<1||(x.blast<.34||x.blast>(x.nova?1.94:1.5))&&x.tear<.85)&&(H&&ot(0),t.uniform1i(r.pass,0),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,_),t.drawElements(t.LINE_STRIP,Math.round(xt*Math.max(.5,ve))*(Bt+1),t.UNSIGNED_SHORT,0)),H&&ot(1),t.uniform1i(r.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,b),t.drawElements(t.POINTS,Math.round(et*z(ve,1,L)),t.UNSIGNED_SHORT,0),L<.32){H&&ot(2),t.uniform1i(r.pass,2);for(let u=0;u<2;u++)t.bindBuffer(t.ARRAY_BUFFER,g.get(u===0?ne:be)),t.vertexAttribPointer(u,4,t.FLOAT,!1,208,0),t.vertexAttribDivisor(u,1);t.enableVertexAttribArray(2),t.drawArraysInstanced(t.TRIANGLES,0,6,Math.floor(et/13)),t.vertexAttribDivisor(0,0),t.vertexAttribDivisor(1,0)}for(let u=1;u<v.length;u++){const q=(ne+u)%v.length;if(!g.has(q)){w(q,12);break}}C==="auto"&&!V&&!Ct&&n<500&&(J=n>(Me?29:R<.64?62:49)?J+1:Math.max(0,J-1),Z=n<(Me?21:R<.64?54:39)?Z+1:0,J>=14&&(R=Math.max(lt?.46:.55,R-.18),J=Z=0),Z>=150&&(R=Math.min(Kt,R+.18),J=Z=0)),ht()}const ie=new ResizeObserver(Jt);ie.observe(document.body),ie.observe(e),ie.observe(ut);let we=innerWidth,ke=innerHeight,Ee=0;function De(){clearTimeout(Ee);const a=B.matches&&we===innerWidth&&Math.abs(innerHeight-ke)<145;function n(){we=innerWidth,ke=innerHeight,Jt()}a?Ee=window.setTimeout(n,105):n()}window.addEventListener("resize",De),window.addEventListener("scroll",ht,{passive:!0}),window.addEventListener("mercury-color",xe),window.addEventListener("pointermove",a=>{o=a.pointerType!=="touch",U=a.target instanceof Element&&!!a.target.closest("button:not([data-scatter]), a:not(.about-detail a)"),W=a.clientX/innerWidth-.5,pt=a.clientY/innerHeight-.5},{passive:!0}),document.addEventListener("pointerleave",()=>{o=!1,W=pt=0}),document.addEventListener("visibilitychange",ht),l.addEventListener("webglcontextlost",()=>{$t=!0,Ae(!1)}),xe();function Ae(a){Yt=a&&!$t,Yt?Jt():(M.disable(),cancelAnimationFrame(ft),ft=0,p.hidden=!0,D[G]?.removeAttribute("data-lit"),G=-1,l.hidden=!0,delete document.documentElement.dataset.fieldReady)}return Ae}export{ta as mount};
