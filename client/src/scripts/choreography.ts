// Each interlude is a waypoint for the same strands, weighted entirely by
// scroll. The mobile renderer takes its own path in screen space.
export const choreography = `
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
`

export const illumination = `
  intensity*=gain+1.7*gleam;
  c=mix(c,accent,min(1.,gleam));
  c=mix(c,light,failure);
`
