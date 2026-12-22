import{t as Ie}from"./Site.astro_astro_type_script_index_1_lang.EHCBjbbE.js";import{a as wt,s as Bt,c as et,f as Fe}from"./forms.CEzQLNHk.js";const Be=`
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
`,Le=`
  intensity*=gain+1.7*gleam;
  c=mix(c,accent,min(1.,gleam));
  c=mix(c,light,failure);
`;function Pe(e){const l=document.querySelector(".hero h1"),R=e.createTexture();return e.bindTexture(e.TEXTURE_2D,R),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),()=>{const t=l.getBoundingClientRect(),c=getComputedStyle(l),i=parseFloat(c.fontSize),r=new DOMMatrixReadOnly(c.transform==="none"?void 0:c.transform),h=Math.ceil(i*.28),g=36/i,D=document.createElement("canvas"),w=D.width=Math.ceil((t.width+2*h)*g),E=D.height=Math.ceil((t.height+2*h)*g),A=D.getContext("2d",{willReadFrequently:!0});if(!A)return[0,0,0,0];A.scale(g,g),A.textBaseline="middle";for(const s of l.children){const f=getComputedStyle(s),z=s.getBoundingClientRect();A.font=f.fontWeight+" "+f.fontSize+" "+f.fontFamily,A.letterSpacing=f.letterSpacing,A.fillText(s.textContent??"",h+z.left-t.left,h+z.top-t.top+z.height/2)}const T=A.getImageData(0,0,w,E).data,k=new Float32Array(w*E),b=new Float32Array(w*E);for(let s=0;s<w*E;s++)for(let f=-4;f<=4;f++)k[s]+=(T[4*(s+f)+3]||0)*(5-Math.abs(f))/25;for(let s=0;s<w*E;s++){for(let f=-4;f<=4;f++)b[s]+=(k[s+w*f]||0)*(5-Math.abs(f))/25;T[s*4+2]=T[s*4+3],T[s*4+3]=255}for(let s=0;s<w*E;s++)T[4*s]=128+((b[s-1]||0)-(b[s+1]||0))*1.45,T[4*s+1]=128+((b[s+w]||0)-(b[s-w]||0))*1.45;return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,w,E,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(T.buffer)),[t.left-r.m41-h,t.top+scrollY-r.m42-h,w/g,E/g]}}function Ne(){const e=document.createElement("button");e.type="button",e.dataset.scatter="",e.setAttribute("aria-label","Scatter particles"),e.setAttribute("aria-description","Click to scatter, drag to pull, or press Enter for a centered burst.");let l=!1;try{l=sessionStorage.getItem("continuum-hint")==="1"}catch{}e.addEventListener("pointerenter",o=>{if(!(l||o.pointerType!=="mouse"||e.dataset.scatterPose!=="0")){l=!0,e.dataset.hint="";try{sessionStorage.setItem("continuum-hint","1")}catch{}}}),e.addEventListener("animationend",()=>delete e.dataset.hint),e.hidden=!0,document.body.append(e);let R=0,t=0,c=1,i=0,r=0,h=-1,g=!1,D=!1,w=0,E=0,A=0,T=0,k=0,b=0,s=0,f=0,z=0,K=0;const M=2.45;let ct=0,j=!1,V=0,at=0,$=0,W=0,ot=0,Ht=0,Lt=!1,S=-1/0,C=-1/0,kt=0,P=!1,Z=0,Pt=0,Xt=0,ft=0,Nt=0,Et=0,At=0;function nt(){clearTimeout(kt),P=!1,j=!1,C=S=-1/0,s=k=b=A=T=0,g=!1,e.removeAttribute("data-pulling");const o=h;h=-1,o>=0&&e.hasPointerCapture(o)&&e.releasePointerCapture(o)}function Dt(){e.hidden||(nt(),e.hidden=!0)}function pt(o){j=o,ot=o?$:0,Ht=o?W:0,at=o?V:0,ct++}function rt(o,y,d=!1){const _=performance.now(),v=g||C!==-1/0||_-S<M*1e3;nt(),P=d,pt(v),w=o,E=y,S=_}e.style.setProperty("-webkit-touch-callout","none"),e.addEventListener("contextmenu",o=>o.preventDefault()),e.addEventListener("pointerdown",o=>{!o.isPrimary||o.button!==0||h!==-1||(o.pointerType==="mouse"&&o.preventDefault(),delete e.dataset.hint,f=z=0,K=o.timeStamp,h=o.pointerId,i=o.clientX,r=o.clientY,D=!1,e.setPointerCapture(h),kt=window.setTimeout(()=>rt(0,0,!0),3e3))});function st(o){if(o.pointerId!==h)return;const y=o.clientX-i,d=o.clientY-r;if(!D&&Math.hypot(y,d)>(o.pointerType==="touch"?10:5)&&(D=!0,clearTimeout(kt)),!D||o.pointerType==="touch")return;g||(pt(S!==-1/0||C!==-1/0),At=performance.now(),P=!1,k=b=s=0,g=!0,e.dataset.pulling="",A=T=0,S=C=-1/0,w=(i-R)/c,E=(t-r)/c);const _=Math.max(8,o.timeStamp-K),v=1-Math.exp(-_/32);f+=((y/c-A)/_-f)*v,z+=((-d/c-T)/_-z)*v,K=o.timeStamp,A=y/c,T=-d/c}e.addEventListener("pointermove",st);function ht(o){const y=1-Math.exp(-Math.min(o,150)/58);k+=(A-k)*y,b+=(T-b)*y;const d=Math.min(1,Math.max(0,(Math.hypot(k,b)-.16)/.57));s=Math.max(s,d*d*(3-2*d))}function dt(){if(clearTimeout(kt),h=-1,!g)return;g=!1,e.removeAttribute("data-pulling"),Lt=!k&&!b&&!s,Lt&&ht(24),C=performance.now();const o=Math.min(1,.005/Math.max(1e-5,Math.hypot(f,z)));Nt=f*o,Et=z*o,Pt=k,Xt=b,ft=s}e.addEventListener("pointerup",o=>{o.pointerId===h&&(st(o),D?dt():rt((i-R)/c,(t-r)/c))}),e.addEventListener("lostpointercapture",o=>{o.pointerId===h&&dt()}),e.addEventListener("pointercancel",o=>{o.pointerId===h&&dt()}),e.addEventListener("click",o=>{o.detail===0&&rt(0,0)}),window.addEventListener("blur",nt),document.addEventListener("visibilitychange",nt);function zt(o,y,d,_,v,mt,Mt){Mt||Dt();const ut=(o-S)/1e3;ut>M&&(S=-1/0,P=!1);const U=S===-1/0?-1:Math.max(0,ut);let q=0;if(g)q=1,ht(y);else if(C!==-1/0){const m=Math.min(1,Math.max(0,(o-C)/(570+Math.max(j?.8:0,ft)*620))),F=1-m*m*m*(10-15*m+6*m*m);q=F;const H=1180*m*(1-m)**6,X=Lt?1-Math.exp(-m*26):1;k=X*F*Pt+H*Nt,b=X*F*Xt+H*Et,s=X*ft*(1-m*m*m),m===1&&(C=-1/0)}const Rt=Math.hypot(k,b),gt=.57+.43*Math.min(1,Rt/.65),yt=$,jt=W,it=Math.min(1,Math.max(0,U/.64)),Ut=U<0?q*(1-.52*s):1-it*it*(3-2*it);$=ot*Ut+k*gt,W=Ht*Ut+b*gt;const O=yt!==$||jt!==W,G=U<0?0:Math.max(at,.47*Math.min(1,U*5))*Math.min(1,(M-U)*1.45),J=P?0:Math.min(.47,U<0?Math.max(at*q,s*.47,Rt*.3):G);if(Mt&&(R!==d||t!==_||c!==v||e.hidden||J!==Z||O)){R=d,t=_,e.dataset.scatterPose=String(mt),mt&&delete e.dataset.hint,c=v;const m=v*([.84,.64,.68,.62,.84,.26][mt]+J*(innerWidth<=780?.52:1.55)),F=v*([.88,.96,.8,.98,.86,1.06][mt]+J*1.55);e.style.width=F+"px",e.style.height=m+"px",e.style.transform="translate3d("+(d+$*v-F/2)+"px,"+(_-W*v-m/2)+"px,0)",e.hidden=!1}Z=J;let I=U<0?.34*s+.3*Math.min(.65,Rt):G;if(P){const m=Math.hypot(Math.max(d,innerWidth-d),Math.max(_,innerHeight-_)),F=1-Math.exp(-6*Math.max(0,U-.52)),H=Math.min(1,(M-U)/1.18);I=Math.max(at*(1-F),m/v*F*H*H*(3-2*H))}U<0&&(I=Math.max(I,at*q)),V=I;const Tt=Math.max(0,(o-At)/1e3);return{grabX:w,grabY:E,dx:k,dy:b,tear:s,blast:U,centerX:$,centerY:W,margin:I,nova:P,carry:q,held:Tt}}return{update:zt,disable:Dt,get motionId(){return ct},get repeating(){return j},get over(){return!e.hidden&&e.matches(":hover, :focus-visible")},get busy(){return g||C!==-1/0||S!==-1/0}}}const De=`#version 300 es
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
  float gather=0.;
  if(finale>0.){
    star+=vec2(.013*sin(clock*.21+n*36.),.018*cos(clock*.17+k*41.));
    star*=1.62;
    // Form two loose arcs just above and below the address. Leave the
    // centre clear and keep part of the sky stationary for depth.
    float angle=k*6.283185+clock*.21;
    vec2 halo=contact.xy+vec2((contact.z+.032)*cos(angle),.047*sin(angle));
    halo+=.017*(n-.5)*vec2(cos(angle),sin(angle));
    gather=smoothstep(0.,.94,contact.w)*smoothstep(.33,.78,n);
    star=mix(star,halo,gather);
    star+=normalize(star-contact.xy+vec2(.0001))*ripple*.085;
  }
  if(finale==1.){
    float shine=rand(k*411.);
    gl_Position=vec4(star,0.,1.);
    gl_PointSize=clamp(pixels/660.,.58,1.45)*(1.45+3.6*pow(shine,7.)+gather*(1.4+1.15*shine));
    tint=vec4(mix(accent,light,n),(.22+.48*shine)*(.7+.29*sin(clock*.8+100.*k))+.44*gather);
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
  ${Be}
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
  ${Le}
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
      float shine=rand(k*411.);
      // Only the stars retained by the final indexed pass remain bright.
      bool stays=id%13==0 && id/13<retained;
      alpha=mix(alpha,stays?(.22+.48*shine)*(.7+.29*sin(clock*.8+100.*k))+.44*gather:0.,lift);
      gl_PointSize=mix(gl_PointSize,clamp(pixels/660.,.58,1.45)*(1.45+3.6*pow(shine,7.)+gather*(1.4+1.15*shine)),lift);
      c=mix(c,mix(accent,light,n),lift);
    } else alpha*=1.-smoothstep(.0,.32,finale);
  }
  tint=vec4(c,clamp(alpha,0.,1.));
  // Move the facet as one piece, even directly over the impact.
  gl_Position=vec4((pos+facet)/(.71+margin),0.,1.);
}`,ze=`#version 300 es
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
}`;function Ue(e){const l=e.createProgram();for(const[R,t]of[[e.VERTEX_SHADER,De],[e.FRAGMENT_SHADER,ze]]){const c=e.createShader(R);if(e.shaderSource(c,t),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(c)||"Shader compile failed");e.attachShader(l,c),e.deleteShader(c)}if(e.transformFeedbackVaryings(l,["flightState"],e.INTERLEAVED_ATTRIBS),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))throw Error(e.getProgramInfoLog(l)||"Link failed");return e.useProgram(l),l}function Ee(){const e=Array.from(document.querySelectorAll("[data-pose]")),l=document.documentElement.scrollHeight-innerHeight;return e.map((R,t)=>{const c=R.getBoundingClientRect(),i=c.left+c.width/2,r=c.top+scrollY+c.height/2,h=t===0?0:Math.min(l,r-innerHeight*.52);return{x:i,y:r,size:c.width,focus:h,maxScroll:l}})}const N=(e,l,R)=>e+(l-e)*R,Ot=e=>Math.min(1,Math.max(e,0));function He(e){const l=document.createElement("canvas"),R=l.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,powerPreference:"low-power"});if(!R)return;const t=R,c=Ue(t),i=a=>t.getUniformLocation(c,a),r={roles:i("roles"),contact:i("contact"),titleStrength:i("titleStrength"),demo:i("demo"),finale:i("finale"),ripple:i("ripple"),magnet:i("magnet"),letters:i("letters"),phase:i("phase"),grab:i("grab"),pull:i("pull"),tear:i("tear"),blast:i("blast"),nova:i("nova"),kick:i("kick"),transition:i("transition"),center:i("center"),margin:i("margin"),clock:i("clock"),pass:i("pass"),retained:i("retained"),cursor:i("cursor"),accent:i("accent"),light:i("light"),glow:i("glow"),paper:i("paper"),mobile:i("mobile"),pixels:i("pixels")};function h(a,n){const p=t.createBuffer();return t.bindBuffer(a,p),t.bufferData(a,n,t.STATIC_DRAW),p}const g=new Map,D=new Map;function w(a,n){if(g.has(a))return;const p=D.get(a)??{data:new Float32Array(et*4),row:0},Q=Math.min(wt,p.row+n);Fe(a,p.data,p.row,Q),Q===wt?(g.set(a,h(t.ARRAY_BUFFER,p.data)),D.delete(a)):(p.row=Q,D.set(a,p))}function E(a,n){w(a,wt),t.bindBuffer(t.ARRAY_BUFFER,g.get(a)),t.enableVertexAttribArray(n),t.vertexAttribPointer(n,4,t.FLOAT,!1,0,0)}const A=new Uint16Array(et+wt);for(let a=0;a<wt;a++){for(let n=0;n<Bt;n++)A[a*(Bt+1)+n]=a*61%wt*Bt+n;A[a*(Bt+1)+Bt]=65535}const T=h(t.ELEMENT_ARRAY_BUFFER,A),k=Uint16Array.from({length:Math.floor(et/13)},(a,n)=>n*13),b=h(t.ELEMENT_ARRAY_BUFFER,Uint16Array.from({length:et},(a,n)=>n*103%et)),s=h(t.ELEMENT_ARRAY_BUFFER,k);h(t.ARRAY_BUFFER,new Float32Array([0,1,2,0,1,2])),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,1,t.FLOAT,!1,0,0),t.enable(t.BLEND),l.dataset.field="",l.setAttribute("aria-hidden","true"),l.hidden=!0;const f=document.createElement("div");f.className="field-light",f.hidden=!0,document.body.append(f,l);const z=document.querySelectorAll(".hero h1, #projects .project-title, .experience-layout, .about-copy");let K=-1;const M=Ne(),ct=et*16,j=[];let V,at=0,$=0,W=-1;function ot(a){if(!V){t.disableVertexAttribArray(3),t.vertexAttrib4f(3,0,0,-1,0);return}t.bindBuffer(t.ARRAY_BUFFER,V),t.vertexAttribPointer(3,4,t.FLOAT,!1,a===2?208:16,a===0?0:ct),t.vertexAttribDivisor(3,a===2?1:0),t.enableVertexAttribArray(3)}function Ht(){const a=j[0]&&V===j[0]?1:0;if(!j[a]){const n=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,n),t.bufferData(t.ARRAY_BUFFER,ct*2,t.DYNAMIC_COPY),j[a]=n}E(at,0),E($,1),t.disableVertexAttribArray(2),t.enable(t.RASTERIZER_DISCARD);for(let n=0;n<=1;n++)ot(n),t.uniform1i(r.pass,n),t.bindBufferRange(t.TRANSFORM_FEEDBACK_BUFFER,0,j[a],n*ct,ct),t.beginTransformFeedback(t.POINTS),t.drawArrays(t.POINTS,0,et),t.endTransformFeedback();return t.bindBufferBase(t.TRANSFORM_FEEDBACK_BUFFER,0,null),t.disable(t.RASTERIZER_DISCARD),j[a]}const Lt=Pe(t);let S=[0,0,0,0];const C=Array.from(document.querySelectorAll(".project-list .project")),kt=C.map(a=>a.querySelector("[data-project-title]")?.style.getPropertyValue("--title-name").replace(/^title-/,"art-")),P=matchMedia("(pointer:coarse)"),Z=document.getElementById("contact");let Pt=Z.offsetTop+Z.offsetHeight*.5;const Xt=Z.querySelector(".contact-email"),ft=Z.querySelector(".address"),Nt=Array.from(document.querySelectorAll(".experience .role"));let Et=0,At=0,nt=0,Dt=-1,pt={x:0,y:0,half:0};window.addEventListener("pointerdown",a=>{Dt=a.pointerType==="touch"?Nt.findIndex(n=>n.contains(a.target)):-1,ft.contains(a.target)&&(zt=performance.now())},{passive:!0});let rt=0,st=0,ht=!1,dt=!1,zt=-1/0,o=[],y=[],d="",_=1,v=0;const mt=navigator,Mt=mt.connection?.saveData,ut=P.matches&&(navigator.hardwareConcurrency<=4||(mt.deviceMemory??8)<=4),U=ut?.82:1;window.addEventListener("contact-copy",()=>{zt=performance.now(),X()}),document.fonts.ready.then(Vt);let q=!1,Rt=!1,gt=!0,yt=0,jt=0,it=0;const Ut="portfolio-phase:"+location.pathname;try{if(performance.getEntriesByType("navigation")[0]?.type==="back_forward"){const n=Number(sessionStorage.getItem(Ut));Number.isFinite(n)&&n>0&&(it=n)}}catch{}window.addEventListener("pagehide",()=>{try{sessionStorage.setItem(Ut,String(it))}catch{}});let O=1,G=0,J=1,I=Ee(),Tt=0,m=0,F=0,H=0;function X(){!yt&&q&&!document.hidden&&(yt=requestAnimationFrame(Ae))}function pe(){const a=getComputedStyle(document.documentElement);function n(Y){const tt=a.getPropertyValue(Y).trim();return[1,3,5].map(bt=>parseInt(tt.slice(bt,bt+2),16)/255)}const p=n("--frame").reduce((Y,tt)=>Y+tt)>1.55;t.blendFunc(t.ONE,p?t.ONE_MINUS_SRC_ALPHA:t.ONE),t.uniform1i(r.paper,+p),o=[...n("--metal"),...n("--accent")],y.length||(y=o.slice()),_=Ot(Number(a.getPropertyValue("--density").trim()||1));const Q=document.documentElement.dataset.quality||"auto";d!==Q&&(d=Q,O=d==="performance"?.64:d!=="auto"?1:Mt?.55:ut?.64:1,G=v=0),J=Number(a.getPropertyValue("--glow").trim()||1),t.uniform1f(r.glow,J),X()}function Vt(){gt=!0,X()}let Jt=-1,Wt=!1;function Ae(a){yt=0;const n=a-jt,p=scrollY;if(!gt&&!M.busy&&p===Jt&&n<(Wt?65:d==="auto"&&O<.64?45:31)&&Math.abs(Tt-F)+Math.abs(m-H)<.01){X();return}W>=0&&M.motionId!==W&&(V=M.busy?Ht():void 0);const Q=p!==Jt||M.busy;if(Jt=p,gt){I=Ee(),S=Lt(),Pt=Z.getBoundingClientRect().top+p+Z.offsetHeight*.5;const u=Xt.getBoundingClientRect();pt={x:u.left+u.width/2,y:u.top+p+u.height/2,half:u.width/2},gt=!1}jt=a,it+=Math.min(n,90)*.001;for(let u=0;u<6;u++)y[u]=N(y[u],o[u],1-Math.exp(-n/86));t.uniform3f(r.light,y[0],y[1],y[2]),t.uniform3f(r.accent,y[3],y[4],y[5]),F+=(Tt-F)*.075,H+=(m-H)*.075;let Y=0;for(;Y<I.length-2&&p>=I[Y+1].focus;)Y++;const tt=I[Y],bt=I[Y+1],qt=I[I.length-1],te=p>=qt.maxScroll-1?1:Ot((p-qt.focus)/Math.max(1,qt.maxScroll-qt.focus)),B=te*te*(3-2*te);Wt=B===1,t.uniform1f(r.finale,B);const ge=Math.max(0,(a-zt)/750);t.uniform1f(r.ripple,ge<1?Math.sin(Math.PI*ge):0);const Re=Ot((p-tt.focus)/Math.max(1,bt.focus-tt.focus)),St=Ot((Re-.18)/.64),Yt=St*St*(3-2*St),lt=4*Yt*(1-Yt),Gt=innerWidth<=780;t.uniform1i(r.mobile,+Gt);const ee=!Gt&&Y===4?.15:0,_t=N(N(tt.x,bt.x,Yt)-lt*ee*Math.min(innerWidth,1600),innerWidth*.5,B),It=N(N(tt.y,bt.y,Yt),Pt,B)-p,ye=N(tt.size,bt.size,Yt),Te=Gt?N(ye,innerWidth,Math.min(1,lt*1.35)):ye*(1-lt*(ee?.43:.12)),L=N(Te,Math.max(innerWidth,innerHeight)*.99,B),x=M.update(a,n,_t,It,L,Math.round(Y+St),lt<.26&&B<.25),ae=Ot(Math.max(lt/.26,B/.25)),Ct=1-ae*ae*(3-2*ae),oe=x.centerX*Ct,ne=x.centerY*Ct,be=x.margin*Ct;t.uniform3f(r.transition,x.carry,x.held,Ct);const vt=Math.round(Y+St),re=C[vt-1],se=re&&lt<.26?kt[vt-1]:"none";se&&l.style.viewTransitionName!==se&&(l.style.viewTransitionName=se);const Se=re&&(P.matches||M.over||re.matches(":hover,:focus-within")),Kt=1-Math.exp(-n/135),ve=vt===4?Nt.findIndex((u,Zt)=>Zt===Dt||u.matches(P.matches?":focus-within":":hover,:focus-within")):-1;Et=N(Et,ve===0?1:0,Kt*.58),At=N(At,ve===1?1:0,Kt*.58),t.uniform2f(r.roles,Et,At),rt=N(rt,Se?1:0,Kt),st=N(st,ht&&lt<.3&&!M.busy?1:0,Kt),t.uniform1f(r.demo,rt<.001?0:rt),t.uniform4f(r.magnet,((F+.5)*innerWidth-_t)/L,(It-(H+.5)*innerHeight)/L,st<.001?0:st,dt?1:0);const ie=Ie(p);t.uniform1f(r.titleStrength,1-ie.fade),t.uniform4f(r.letters,(S[0]+ie.dx-_t)/L,(It+p-S[1]-ie.dy)/L,vt===0?S[2]/L:0,-S[3]/L),t.uniform2f(r.grab,x.grabX,x.grabY),t.uniform2f(r.pull,x.dx,x.dy),t.uniform1f(r.tear,x.tear),W=M.busy?M.motionId:-1,W<0&&(V=void 0),t.uniform1f(r.kick,M.motionId%1024),t.uniform1f(r.blast,x.blast),t.uniform1i(r.nova,+x.nova),t.uniform2f(r.center,oe,ne),t.uniform1f(r.margin,be);const xe=1.42*L,xt=xe+2*be*L,_e=B>.1&&ft.matches(P.matches?":focus-within":":hover,:focus-within")?1:P.matches&&B>.9?.6:0;nt=N(nt,_e,1-Math.exp(-n/360)),t.uniform4f(r.contact,(pt.x-_t)*2/xt,(It+p-pt.y)*2/xt,pt.half*2/xt,nt);const Ft=Math.min(d==="auto"&&(Mt||ut)?896:1500,Math.max(256,Math.ceil(xe*Math.min(1.7,devicePixelRatio)*O/128)*128));l.width!==Ft&&(l.width=l.height=Ft,t.viewport(0,0,Ft,Ft)),t.uniform1f(r.pixels,Ft*L/xt),K!==vt&&(z[K]?.removeAttribute("data-lit"),z[vt]?.setAttribute("data-lit",""),K=vt);const we=x.blast<0?0:Math.exp(-Math.abs(x.blast-(x.nova?.52:0))*7);f.hidden=!1,f.style.opacity=String(Math.min(1,J*(.37+.55*we))*(1-B*.65)),f.style.transform=`translate3d(${_t+oe*L-256}px,${It-ne*L-256}px,0) scale(${L*(1.58+.46*we)/512})`,l.style.transform="translate3d("+(_t+oe*L-xt*.5)+"px,"+(It-ne*L-xt*.5)+"px,0) scale("+xt/Ft+")",l.style.opacity=String((1-.25*B)*(1-lt*(Gt?.12:ee?.58:.19)));const le=Y+St,$t=Math.floor(le),ce=Math.ceil(le);at=$t,$=ce,E($t,0),E(ce,1),ot(1),t.uniform1f(r.phase,le),t.uniform1f(r.clock,it),t.uniform2f(r.cursor,F,H),t.clear(t.COLOR_BUFFER_BIT),t.disableVertexAttribArray(2);const fe=Math.max(.26,_*O),ke=Math.floor(k.length*fe);if(t.uniform1i(r.retained,ke),l.hidden&&(document.documentElement.dataset.fieldReady="",l.hidden=!1),Wt){t.uniform1i(r.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,s),t.drawElements(t.POINTS,ke,t.UNSIGNED_SHORT,0),X();return}if(J>0&&B<.32&&(t.uniform1i(r.pass,3),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,s),t.drawElements(t.POINTS,k.length,t.UNSIGNED_SHORT,0)),B<.32&&(Ct<1||(x.blast<.34||x.blast>(x.nova?1.94:1.5))&&x.tear<.85)&&(V&&ot(0),t.uniform1i(r.pass,0),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,T),t.drawElements(t.LINE_STRIP,Math.round(wt*Math.max(.5,fe))*(Bt+1),t.UNSIGNED_SHORT,0)),V&&ot(1),t.uniform1i(r.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,b),t.drawElements(t.POINTS,Math.round(et*N(fe,1,B)),t.UNSIGNED_SHORT,0),B<.32){V&&ot(2),t.uniform1i(r.pass,2);for(let u=0;u<2;u++)t.bindBuffer(t.ARRAY_BUFFER,g.get(u===0?$t:ce)),t.vertexAttribPointer(u,4,t.FLOAT,!1,208,0),t.vertexAttribDivisor(u,1);t.enableVertexAttribArray(2),t.drawArraysInstanced(t.TRIANGLES,0,6,Math.floor(et/13)),t.vertexAttribDivisor(0,0),t.vertexAttribDivisor(1,0)}for(let u=1;u<I.length;u++){const Zt=($t+u)%I.length;if(!g.has(Zt)){w(Zt,12);break}}d==="auto"&&!Mt&&!Wt&&n<500&&(G=n>(Q?29:O<.64?62:49)?G+1:Math.max(0,G-1),v=n<(Q?21:O<.64?54:39)?v+1:0,G>=14&&(O=Math.max(ut?.46:.55,O-.18),G=v=0),v>=150&&(O=Math.min(U,O+.18),G=v=0)),X()}const Qt=new ResizeObserver(Vt);Qt.observe(document.body),Qt.observe(e),Qt.observe(ft);let he=innerWidth,de=innerHeight,me=0;function Me(){clearTimeout(me);const a=P.matches&&he===innerWidth&&Math.abs(innerHeight-de)<145;function n(){he=innerWidth,de=innerHeight,Vt()}a?me=window.setTimeout(n,105):n()}window.addEventListener("resize",Me),window.addEventListener("scroll",X,{passive:!0}),window.addEventListener("mercury-color",pe),window.addEventListener("pointermove",a=>{if(a.target instanceof Element&&a.target.closest(".genesis-link")){ht=dt=!1,st=0;return}ht=a.pointerType!=="touch",dt=a.target instanceof Element&&!!a.target.closest("button:not([data-scatter]), a"),Tt=a.clientX/innerWidth-.5,m=a.clientY/innerHeight-.5},{passive:!0}),document.addEventListener("pointerleave",()=>{ht=!1,Tt=m=0}),document.addEventListener("visibilitychange",X),l.addEventListener("webglcontextlost",()=>{Rt=!0,ue(!1)}),pe();function ue(a){q=a&&!Rt,q?Vt():(M.disable(),cancelAnimationFrame(yt),yt=0,f.hidden=!0,z[K]?.removeAttribute("data-lit"),K=-1,l.hidden=!0,delete document.documentElement.dataset.fieldReady)}return ue}export{He as mount};
