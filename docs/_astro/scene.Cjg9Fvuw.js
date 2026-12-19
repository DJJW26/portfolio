import{t as Ae}from"./Site.astro_astro_type_script_index_1_lang.T7IZkh_n.js";import{s as ft,a as xt,c as tt,f as Me}from"./forms.DikhONTB.js";const Re=`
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
`,Te=`
  intensity*=gain+1.7*gleam;
  c=mix(c,accent,min(1.,gleam));
  c=mix(c,light,failure);
`;function Se(e){const s=document.querySelector(".hero h1"),M=e.createTexture();return e.bindTexture(e.TEXTURE_2D,M),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),()=>{const t=s.getBoundingClientRect(),c=getComputedStyle(s),i=parseFloat(c.fontSize),n=new DOMMatrixReadOnly(c.transform==="none"?void 0:c.transform),d=Math.ceil(i*.28),u=36/i,L=document.createElement("canvas"),y=L.width=Math.ceil((t.width+2*d)*u),v=L.height=Math.ceil((t.height+2*d)*u),x=L.getContext("2d",{willReadFrequently:!0});if(!x)return[0,0,0,0];x.scale(u,u),x.textBaseline="middle";for(const l of s.children){const f=getComputedStyle(l),F=l.getBoundingClientRect();x.font=f.fontWeight+" "+f.fontSize+" "+f.fontFamily,x.letterSpacing=f.letterSpacing,x.fillText(l.textContent??"",d+F.left-t.left,d+F.top-t.top+F.height/2)}const R=x.getImageData(0,0,y,v).data,E=new Float32Array(y*v),w=new Float32Array(y*v);for(let l=0;l<y*v;l++)for(let f=-4;f<=4;f++)E[l]+=(R[4*(l+f)+3]||0)*(5-Math.abs(f))/25;for(let l=0;l<y*v;l++){for(let f=-4;f<=4;f++)w[l]+=(E[l+y*f]||0)*(5-Math.abs(f))/25;R[l*4+2]=R[l*4+3],R[l*4+3]=255}for(let l=0;l<y*v;l++)R[4*l]=128+((w[l-1]||0)-(w[l+1]||0))*1.45,R[4*l+1]=128+((w[l+y]||0)-(w[l-y]||0))*1.45;return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,y,v,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(R.buffer)),[t.left-n.m41-d,t.top+scrollY-n.m42-d,y/u,v/u]}}function _e(){const e=document.createElement("button");e.type="button",e.dataset.scatter="",e.setAttribute("aria-label","Scatter particles"),e.setAttribute("aria-description","Click to scatter, drag to pull, or press Enter for a centered burst.");let s=!1;try{s=sessionStorage.getItem("continuum-hint")==="1"}catch{}e.addEventListener("pointerenter",o=>{if(!(s||o.pointerType!=="mouse"||e.dataset.scatterPose!=="0")){s=!0,e.dataset.hint="";try{sessionStorage.setItem("continuum-hint","1")}catch{}}}),e.addEventListener("animationend",()=>delete e.dataset.hint),e.hidden=!0,document.body.append(e);let M=0,t=0,c=1,i=0,n=0,d=-1,u=!1,L=!1,y=0,v=0,x=0,R=0,E=0,w=0,l=0,f=0,F=0,G=0;const T=2.45;let nt=0,j=!1,U=0,wt=0,z=-1/0,D=-1/0,X=0,et=!1,Ft=0,at=0,kt=0,Et=0;function C(){clearTimeout(X),et=!1,j=!1,D=z=-1/0,l=E=w=x=R=0,u=!1,e.removeAttribute("data-pulling");const o=d;d=-1,o>=0&&e.hasPointerCapture(o)&&e.releasePointerCapture(o)}function $(){e.hidden||(C(),e.hidden=!0)}function pt(o,I,b=!1){const k=performance.now(),A=k-z<T*1e3;C(),et=b,j=A,wt=A?U:0,nt++,y=o,v=I,z=k}e.style.setProperty("-webkit-touch-callout","none"),e.addEventListener("contextmenu",o=>o.preventDefault()),e.addEventListener("pointerdown",o=>{!o.isPrimary||o.button!==0||d!==-1||(o.pointerType==="mouse"&&o.preventDefault(),delete e.dataset.hint,f=F=0,G=o.timeStamp,d=o.pointerId,i=o.clientX,n=o.clientY,L=!1,e.setPointerCapture(d),X=window.setTimeout(()=>pt(0,0,!0),3e3))});function It(o){if(o.pointerId!==d)return;const I=o.clientX-i,b=o.clientY-n;if(!L&&Math.hypot(I,b)>(o.pointerType==="touch"?10:5)&&(L=!0,clearTimeout(X)),!L||o.pointerType==="touch")return;u||(u=!0,e.dataset.pulling="",x=R=0,z=D=-1/0,y=(i-M)/c,v=(t-n)/c);const k=Math.max(8,o.timeStamp-G),A=1-Math.exp(-k/32);f+=((I/c-x)/k-f)*A,F+=((-b/c-R)/k-F)*A,G=o.timeStamp,x=I/c,R=-b/c}e.addEventListener("pointermove",It);function ht(o){const I=1-Math.exp(-Math.min(o,150)/58);E+=(x-E)*I,w+=(R-w)*I;const b=Math.min(1,Math.max(0,(Math.hypot(E,w)-.16)/.57));l=Math.max(l,b*b*(3-2*b))}function dt(){if(clearTimeout(X),d=-1,!u)return;u=!1,e.removeAttribute("data-pulling"),!E&&!w&&!l&&ht(24),D=performance.now();const o=Math.min(1,.005/Math.max(1e-5,Math.hypot(f,F)));f*=o,F*=o,at=E,kt=w,Et=l}e.addEventListener("pointerup",o=>{o.pointerId===d&&(It(o),L?dt():pt((i-M)/c,(t-n)/c))}),e.addEventListener("lostpointercapture",o=>{o.pointerId===d&&dt()}),e.addEventListener("pointercancel",o=>{o.pointerId===d&&dt()}),e.addEventListener("click",o=>{o.detail===0&&pt(0,0)}),window.addEventListener("blur",C),document.addEventListener("visibilitychange",C);function At(o,I,b,k,A,K,mt){mt||$();const Mt=(o-z)/1e3;Mt>T&&(z=-1/0,et=!1);const O=z===-1/0?-1:Math.max(0,Mt),ut=O<0?0:Math.max(wt,.47*Math.min(1,O*5))*Math.min(1,(T-O)*1.45),S=et?0:Math.min(.47,ut);if(mt&&(M!==b||t!==k||c!==A||e.hidden||S!==Ft)){M=b,t=k,e.dataset.scatterPose=String(K),K&&delete e.dataset.hint,c=A;const g=A*([.84,.64,.68,.62,.84,.26][K]+S*(innerWidth<=780?.52:1.55)),Y=A*([.88,.96,.8,.98,.86,1.06][K]+S*1.55);e.style.width=Y+"px",e.style.height=g+"px",e.style.transform="translate3d("+(b-Y/2)+"px,"+(k-g/2)+"px,0)",e.hidden=!1}if(u)ht(I);else if(D!==-1/0){const g=Math.min(1,Math.max(0,(o-D)/(570+Et*620))),Y=1-g*g*g*(10-15*g+6*g*g),H=1180*g*(1-g)**6;E=Y*at+H*f,w=Y*kt+H*F,l=Et*(1-g*g*g),g===1&&(D=-1/0)}const W=Math.hypot(E,w),Bt=.57+.43*Math.min(1,W/.65);Ft=S;let V=O<0?.34*l+.3*Math.min(.65,W):ut;if(et){const g=Math.hypot(Math.max(b,innerWidth-b),Math.max(k,innerHeight-k)),Y=1-Math.exp(-6*Math.max(0,O-.52)),H=Math.min(1,(T-O)/1.18);V=g/A*Y*H*H*(3-2*H)}return U=V,{grabX:y,grabY:v,dx:E,dy:w,tear:l,blast:O,follow:Bt,margin:V,nova:et}}return{update:At,disable:$,get burstId(){return nt},get repeating(){return j},get over(){return!e.hidden&&e.matches(":hover, :focus-visible")},get busy(){return u||D!==-1/0||z!==-1/0}}}const Fe=`#version 300 es
precision highp float;
layout(location=0) in vec4 A;
layout(location=1) in vec4 B;
layout(location=2) in float corner;
layout(location=3) in vec4 prior;
out vec4 flightState;
uniform float kick, titleStrength;
uniform float clock, phase, pixels, glow;
uniform vec2 cursor, grab, pull;
uniform float tear, blast, follow, margin;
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
  ${Re}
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
  ${Te}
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
  if(magnet.z>0. && blast<0. && tear==0.){
    vec2 reach=magnet.xy-pos;
    float force=magnet.z*(1.-smoothstep(.02,.38+.22*magnet.w,length(reach)));
    pos+=reach*force*(.31+.28*magnet.w);
    alpha*=1.+force*.64;
  }
  if(nova){
    float collapse=smoothstep(.04*n,.51,blast);
    float reform=smoothstep(1.21+.36*n,2.45,blast);
    float spread=collapse*(1.-reform);
    float front=exp(-5.*abs(blast-.52))*spread;
    float angle=lane*2.4+.16*(k-.5)+.28*blast*(n-.5);
    float radius=margin*(.05+.95*pow(k,.74));
    pos=rot(spread*(n-.5)*3.)*pos*(1.-.98*spread);
    pos+=radius*vec2(cos(angle),sin(angle));
    facet*=1.-.8*spread;
    flightState=vec4(pos,spread,front);
    if(pass==0) alpha*=1.-smoothstep(.32,.95,spread);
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
  } else if(length(pull)>0. || tear>0.){
    // Near the grab the surface tracks the pointer. Distant strands resist,
    // stretch, then release in order, keeping the foreground bundle intact.
    float weight=exp(-3.8*length(pos-grab));
    float detach=smoothstep(.02+.47*n,.56+.44*n,tear);
    float elasticity=mix(.17+.96*weight, .97+.03*n,detach);
    vec2 center=pull*follow;
    vec2 drag=pull*elasticity;
    vec2 debris=vec2(cos(71.*k+a),sin(71.*k+a))*(.09+.25*k);
    pos+=drag-center+detach*(debris-.52*pos+grab*.76);
    if(pass==0)alpha*=1.-smoothstep(0.,.22,detach);
    else alpha*=1.+.66*weight*smoothstep(0.,.17,length(pull))+.22*detach;
  }
  if(letters.z>0. && titleStrength>0.){
    vec2 uv=(pos+pull*follow-letters.xy)/letters.zw;
    if(all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){
      vec3 mask=texture(titleMap,uv).rgb;
      pos+=(mask.rg-vec2(128./255.))*.068*titleStrength;
      alpha*=1.-.92*mask.b*titleStrength;
    }
  }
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
}`,Ie=`#version 300 es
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
}`;function Be(e){const s=e.createProgram();for(const[M,t]of[[e.VERTEX_SHADER,Fe],[e.FRAGMENT_SHADER,Ie]]){const c=e.createShader(M);if(e.shaderSource(c,t),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(c)||"Shader compile failed");e.attachShader(s,c),e.deleteShader(c)}if(e.transformFeedbackVaryings(s,["flightState"],e.INTERLEAVED_ATTRIBS),e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw Error(e.getProgramInfoLog(s)||"Link failed");return e.useProgram(s),s}function ge(){const e=Array.from(document.querySelectorAll("[data-pose]")),s=document.documentElement.scrollHeight-innerHeight;return e.map((M,t)=>{const c=M.getBoundingClientRect(),i=c.left+c.width/2,n=c.top+scrollY+c.height/2,d=t===0?0:Math.min(s,n-innerHeight*.52);return{x:i,y:n,size:c.width,focus:d,maxScroll:s}})}const P=(e,s,M)=>e+(s-e)*M,Xt=e=>Math.min(1,Math.max(e,0));function De(e){const s=document.createElement("canvas"),M=s.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,powerPreference:"low-power"});if(!M)return;const t=M,c=Be(t),i=a=>t.getUniformLocation(c,a),n={roles:i("roles"),contact:i("contact"),titleStrength:i("titleStrength"),demo:i("demo"),finale:i("finale"),ripple:i("ripple"),magnet:i("magnet"),letters:i("letters"),phase:i("phase"),grab:i("grab"),pull:i("pull"),tear:i("tear"),blast:i("blast"),nova:i("nova"),kick:i("kick"),follow:i("follow"),margin:i("margin"),clock:i("clock"),pass:i("pass"),retained:i("retained"),cursor:i("cursor"),accent:i("accent"),light:i("light"),glow:i("glow"),paper:i("paper"),mobile:i("mobile"),pixels:i("pixels")};function d(a,r){const p=t.createBuffer();return t.bindBuffer(a,p),t.bufferData(a,r,t.STATIC_DRAW),p}const u=new Map,L=new Map;function y(a,r){if(u.has(a))return;const p=L.get(a)??{data:new Float32Array(tt*4),row:0},J=Math.min(ft,p.row+r);Me(a,p.data,p.row,J),J===ft?(u.set(a,d(t.ARRAY_BUFFER,p.data)),L.delete(a)):(p.row=J,L.set(a,p))}function v(a,r){y(a,ft),t.bindBuffer(t.ARRAY_BUFFER,u.get(a)),t.enableVertexAttribArray(r),t.vertexAttribPointer(r,4,t.FLOAT,!1,0,0)}const x=new Uint16Array(tt+ft);for(let a=0;a<ft;a++){for(let r=0;r<xt;r++)x[a*(xt+1)+r]=a*61%ft*xt+r;x[a*(xt+1)+xt]=65535}const R=d(t.ELEMENT_ARRAY_BUFFER,x),E=Uint16Array.from({length:Math.floor(tt/13)},(a,r)=>r*13),w=d(t.ELEMENT_ARRAY_BUFFER,Uint16Array.from({length:tt},(a,r)=>r*103%tt)),l=d(t.ELEMENT_ARRAY_BUFFER,E);d(t.ARRAY_BUFFER,new Float32Array([0,1,2,0,1,2])),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,1,t.FLOAT,!1,0,0),t.enable(t.BLEND),s.dataset.field="",s.setAttribute("aria-hidden","true"),s.hidden=!0;const f=document.createElement("div");f.className="field-light",f.hidden=!0,document.body.append(f,s);const F=document.querySelectorAll(".hero h1, #projects .project-title, .experience-layout, .about-copy");let G=-1;const T=_e(),nt=tt*16,j=[];let U,wt=0,z=0,D=-1;function X(a){if(!U){t.disableVertexAttribArray(3),t.vertexAttrib4f(3,0,0,-1,0);return}t.bindBuffer(t.ARRAY_BUFFER,U),t.vertexAttribPointer(3,4,t.FLOAT,!1,a===2?208:16,a===0?0:nt),t.vertexAttribDivisor(3,a===2?1:0),t.enableVertexAttribArray(3)}function et(){const a=j[0]&&U===j[0]?1:0;if(!j[a]){const r=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,r),t.bufferData(t.ARRAY_BUFFER,nt*2,t.DYNAMIC_COPY),j[a]=r}v(wt,0),v(z,1),t.disableVertexAttribArray(2),t.enable(t.RASTERIZER_DISCARD);for(let r=0;r<=1;r++)X(r),t.uniform1i(n.pass,r),t.bindBufferRange(t.TRANSFORM_FEEDBACK_BUFFER,0,j[a],r*nt,nt),t.beginTransformFeedback(t.POINTS),t.drawArrays(t.POINTS,0,tt),t.endTransformFeedback();return t.bindBufferBase(t.TRANSFORM_FEEDBACK_BUFFER,0,null),t.disable(t.RASTERIZER_DISCARD),j[a]}const Ft=Se(t);let at=[0,0,0,0];const kt=Array.from(document.querySelectorAll(".project-list .project")),Et=kt.map(a=>a.querySelector("[data-project-title]")?.style.getPropertyValue("--title-name").replace(/^title-/,"art-")),C=matchMedia("(pointer:coarse)"),$=document.getElementById("contact");let pt=$.offsetTop+$.offsetHeight*.5;const It=$.querySelector(".contact-email"),ht=$.querySelector(".address"),dt=Array.from(document.querySelectorAll(".experience .role"));let At=0,o=0,I=0,b=-1,k={x:0,y:0,half:0};window.addEventListener("pointerdown",a=>{b=a.pointerType==="touch"?dt.findIndex(r=>r.contains(a.target)):-1,ht.contains(a.target)&&(O=performance.now())},{passive:!0});let A=0,K=0,mt=!1,Mt=!1,O=-1/0,ut=[],S=[],W="",Bt=1,V=0;const g=navigator,Y=g.connection?.saveData,H=C.matches&&(navigator.hardwareConcurrency<=4||(g.deviceMemory??8)<=4),ye=H?.82:1;window.addEventListener("contact-copy",()=>{O=performance.now(),ot()}),document.fonts.ready.then(Ut);let Wt=!1,ae=!1,Pt=!0,Rt=0,oe=0,ne=0,q=1,rt=0,Lt=1,Z=ge(),Nt=0,Dt=0,Tt=0,St=0;function ot(){!Rt&&Wt&&!document.hidden&&(Rt=requestAnimationFrame(be))}function re(){const a=getComputedStyle(document.documentElement);function r(N){const Q=a.getPropertyValue(N).trim();return[1,3,5].map(st=>parseInt(Q.slice(st,st+2),16)/255)}const p=r("--frame").reduce((N,Q)=>N+Q)>1.55;t.blendFunc(t.ONE,p?t.ONE_MINUS_SRC_ALPHA:t.ONE),t.uniform1i(n.paper,+p),ut=[...r("--metal"),...r("--accent")],S.length||(S=ut.slice()),Bt=Xt(Number(a.getPropertyValue("--density").trim()||1));const J=document.documentElement.dataset.quality||"auto";W!==J&&(W=J,q=W==="performance"?.64:W!=="auto"?1:Y?.55:H?.64:1,rt=V=0),Lt=Number(a.getPropertyValue("--glow").trim()||1),t.uniform1f(n.glow,Lt),ot()}function Ut(){Pt=!0,ot()}let Vt=-1,zt=!1;function be(a){Rt=0;const r=a-oe,p=scrollY;if(!Pt&&!T.busy&&p===Vt&&r<(zt?65:W==="auto"&&q<.64?45:31)&&Math.abs(Nt-Tt)+Math.abs(Dt-St)<.01){ot();return}D>=0&&T.burstId!==D&&(U=T.repeating?et():void 0);const J=p!==Vt||T.busy;if(Vt=p,Pt){Z=ge(),at=Ft(),pt=$.getBoundingClientRect().top+p+$.offsetHeight*.5;const m=It.getBoundingClientRect();k={x:m.left+m.width/2,y:m.top+p+m.height/2,half:m.width/2},Pt=!1}oe=a,ne+=Math.min(r,90)*.001;for(let m=0;m<6;m++)S[m]=P(S[m],ut[m],1-Math.exp(-r/86));t.uniform3f(n.light,S[0],S[1],S[2]),t.uniform3f(n.accent,S[3],S[4],S[5]),Tt+=(Nt-Tt)*.075,St+=(Dt-St)*.075;let N=0;for(;N<Z.length-2&&p>=Z[N+1].focus;)N++;const Q=Z[N],st=Z[N+1],Ct=Z[Z.length-1],Gt=p>=Ct.maxScroll-1?1:Xt((p-Ct.focus)/Math.max(1,Ct.maxScroll-Ct.focus)),B=Gt*Gt*(3-2*Gt);zt=B===1,t.uniform1f(n.finale,B);const fe=Math.max(0,(a-O)/750);t.uniform1f(n.ripple,fe<1?Math.sin(Math.PI*fe):0);const xe=Xt((p-Q.focus)/Math.max(1,st.focus-Q.focus)),gt=Xt((xe-.18)/.64),_t=gt*gt*(3-2*gt),it=4*_t*(1-_t),Ot=innerWidth<=780;t.uniform1i(n.mobile,+Ot);const $t=!Ot&&N===4?.15:0,yt=P(P(Q.x,st.x,_t)-it*$t*Math.min(innerWidth,1600),innerWidth*.5,B),bt=P(P(Q.y,st.y,_t),pt,B)-p,pe=P(Q.size,st.size,_t),we=Ot?P(pe,innerWidth,Math.min(1,it*1.35)):pe*(1-it*($t?.43:.12)),_=P(we,Math.max(innerWidth,innerHeight)*.99,B),h=T.update(a,r,yt,bt,_,Math.round(N+gt),it<.26&&B<.25),lt=Math.round(N+gt),Kt=kt[lt-1],Zt=Kt&&it<.26?Et[lt-1]:"none";Zt&&s.style.viewTransitionName!==Zt&&(s.style.viewTransitionName=Zt);const ke=Kt&&(C.matches||T.over||Kt.matches(":hover,:focus-within")),Yt=1-Math.exp(-r/135),he=lt===4?dt.findIndex((m,jt)=>jt===b||m.matches(C.matches?":focus-within":":hover,:focus-within")):-1;At=P(At,he===0?1:0,Yt*.58),o=P(o,he===1?1:0,Yt*.58),t.uniform2f(n.roles,At,o),A=P(A,ke?1:0,Yt),K=P(K,mt&&it<.3&&!T.busy?1:0,Yt),t.uniform1f(n.demo,A<.001?0:A),t.uniform4f(n.magnet,((Tt+.5)*innerWidth-yt)/_,(bt-(St+.5)*innerHeight)/_,K<.001?0:K,Mt?1:0);const Jt=Ae(p);t.uniform1f(n.titleStrength,1-Jt.fade),t.uniform4f(n.letters,(at[0]+Jt.dx-yt)/_,(bt+p-at[1]-Jt.dy)/_,lt===0?at[2]/_:0,-at[3]/_),t.uniform2f(n.grab,h.grabX,h.grabY),t.uniform2f(n.pull,h.dx,h.dy),t.uniform1f(n.tear,h.tear),D=h.blast<0?-1:T.burstId,D<0&&(U=void 0),t.uniform1f(n.kick,T.burstId%1024),t.uniform1f(n.blast,h.blast),t.uniform1i(n.nova,+h.nova),t.uniform1f(n.follow,h.follow),t.uniform1f(n.margin,h.margin);const de=1.42*_,ct=de+2*h.margin*_,Ee=B>.1&&ht.matches(C.matches?":focus-within":":hover,:focus-within")?1:C.matches&&B>.9?.6:0;I=P(I,Ee,1-Math.exp(-r/360)),t.uniform4f(n.contact,(k.x-yt)*2/ct,(bt+p-k.y)*2/ct,k.half*2/ct,I);const vt=Math.min(W==="auto"&&(Y||H)?896:1500,Math.max(256,Math.ceil(de*Math.min(1.7,devicePixelRatio)*q/128)*128));s.width!==vt&&(s.width=s.height=vt,t.viewport(0,0,vt,vt)),t.uniform1f(n.pixels,vt*_/ct),G!==lt&&(F[G]?.removeAttribute("data-lit"),F[lt]?.setAttribute("data-lit",""),G=lt);const me=h.blast<0?0:Math.exp(-Math.abs(h.blast-(h.nova?.52:0))*7);f.hidden=!1,f.style.opacity=String(Math.min(1,Lt*(.37+.55*me))*(1-B*.65)),f.style.transform=`translate3d(${yt+h.dx*h.follow*_-256}px,${bt-h.dy*h.follow*_-256}px,0) scale(${_*(1.58+.46*me)/512})`,s.style.transform="translate3d("+(yt+h.dx*h.follow*_-ct*.5)+"px,"+(bt-h.dy*h.follow*_-ct*.5)+"px,0) scale("+ct/vt+")",s.style.opacity=String((1-.25*B)*(1-it*(Ot?.12:$t?.58:.19)));const Qt=N+gt,Ht=Math.floor(Qt),te=Math.ceil(Qt);wt=Ht,z=te,v(Ht,0),v(te,1),X(1),t.uniform1f(n.phase,Qt),t.uniform1f(n.clock,ne),t.uniform2f(n.cursor,Tt,St),t.clear(t.COLOR_BUFFER_BIT),t.disableVertexAttribArray(2);const ee=Math.max(.26,Bt*q),ue=Math.floor(E.length*ee);if(t.uniform1i(n.retained,ue),s.hidden&&(document.documentElement.dataset.fieldReady="",s.hidden=!1),zt){t.uniform1i(n.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,l),t.drawElements(t.POINTS,ue,t.UNSIGNED_SHORT,0),ot();return}if(Lt>0&&B<.32&&(t.uniform1i(n.pass,3),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,l),t.drawElements(t.POINTS,E.length,t.UNSIGNED_SHORT,0)),B<.32&&(h.blast<.34||h.blast>(h.nova?1.94:1.5))&&h.tear<.85&&(U&&X(0),t.uniform1i(n.pass,0),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,R),t.drawElements(t.LINE_STRIP,Math.round(ft*Math.max(.5,ee))*(xt+1),t.UNSIGNED_SHORT,0)),U&&X(1),t.uniform1i(n.pass,1),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,w),t.drawElements(t.POINTS,Math.round(tt*P(ee,1,B)),t.UNSIGNED_SHORT,0),B<.32){U&&X(2),t.uniform1i(n.pass,2);for(let m=0;m<2;m++)t.bindBuffer(t.ARRAY_BUFFER,u.get(m===0?Ht:te)),t.vertexAttribPointer(m,4,t.FLOAT,!1,208,0),t.vertexAttribDivisor(m,1);t.enableVertexAttribArray(2),t.drawArraysInstanced(t.TRIANGLES,0,6,Math.floor(tt/13)),t.vertexAttribDivisor(0,0),t.vertexAttribDivisor(1,0)}for(let m=1;m<Z.length;m++){const jt=(Ht+m)%Z.length;if(!u.has(jt)){y(jt,12);break}}W==="auto"&&!Y&&!zt&&r<500&&(rt=r>(J?29:q<.64?62:49)?rt+1:Math.max(0,rt-1),V=r<(J?21:q<.64?54:39)?V+1:0,rt>=14&&(q=Math.max(H?.46:.55,q-.18),rt=V=0),V>=150&&(q=Math.min(ye,q+.18),rt=V=0)),ot()}const qt=new ResizeObserver(Ut);qt.observe(document.body),qt.observe(e),qt.observe(ht);let se=innerWidth,ie=innerHeight,le=0;function ve(){clearTimeout(le);const a=C.matches&&se===innerWidth&&Math.abs(innerHeight-ie)<145;function r(){se=innerWidth,ie=innerHeight,Ut()}a?le=window.setTimeout(r,105):r()}window.addEventListener("resize",ve),window.addEventListener("scroll",ot,{passive:!0}),window.addEventListener("mercury-color",re),window.addEventListener("pointermove",a=>{mt=a.pointerType!=="touch",Mt=a.target instanceof Element&&!!a.target.closest("button:not([data-scatter]), a"),Nt=a.clientX/innerWidth-.5,Dt=a.clientY/innerHeight-.5},{passive:!0}),document.addEventListener("pointerleave",()=>{mt=!1,Nt=Dt=0}),document.addEventListener("visibilitychange",ot),s.addEventListener("webglcontextlost",()=>{ae=!0,ce(!1)}),re();function ce(a){Wt=a&&!ae,Wt?Ut():(T.disable(),cancelAnimationFrame(Rt),Rt=0,f.hidden=!0,F[G]?.removeAttribute("data-lit"),G=-1,s.hidden=!0,delete document.documentElement.dataset.fieldReady)}return ce}export{De as mount};
