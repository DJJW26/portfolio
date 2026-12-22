import{a as e}from"./experience-forms.CjB1jCJH.js";const a=`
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
      // Separate the retried cell into short trails. Suppress the lines
      // while the sparks split so no random chords cross the socket.
      float burst=retry*play;
      float theta=6.283185*k+lane*3.;
      vec2 flight=vec2(cos(theta),sin(theta))*(.034+.112*n);
      if(pass==0) gain*=1.-smoothstep(.02,.23,burst);
      else p.xy+=burst*flight;
      p.y+=play*.193*retry;
      p.z+=play*.04*retry;
      if(pass!=0) gleam+=play*(.53*retry+.81*result);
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
    bool branch=lane>=48. && lane<80.;
    if(branch){
      float endpoint=floor((lane-48.)/8.);
      float path=mod(lane,8.)<2. ? t : 1.;
      route=lane<64. ? .47+.16*path : .88+.09*path;
      route+=.017*mod(endpoint,2.);
    } else if(lane<48.) route=.31+.52*t+.014*sin(lane*.131);
    else if(lane<112.) route=.855;
    else {
      float x=lane<157. ? floor((lane-112.)/3.)/14. : t;
      route=.05+.24*x;
    }
    float elapsed=fract(beat-route+.5)-.5;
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
    } else if(branch){
      if(mod(lane,8.)>=2.){
        vec2 hub=vec2(lane<64. ? -.45 : .45,mod(lane,16.)<8. ? -.157 : .157);
        p.xy+=(v.xy-hub)*(.32*play*passing);
      }
      gain-=.19*play;
    } else if(lane<48.){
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
      // The outside racks lift when their work arrives. Stretch the
      // connecting wire by exactly the same amount at the docking point.
      float load=smoothstep(.52,1.,packet);
      p.y+=play*.046*load*(lane>=144. ? t : 1.);
      gain-=play*(lane>=144. ? .75 : .37);
      gleam+=play*hit*(lane>=144. ? 2.7 : .86);
    } else {
      float layer=floor(lane/16.)-1.;
      p.y+=play*layer*(.018+.008*sin(clock*6.535));
    }
  } else if(play>0. && pose==4.){
    if(lane<20.){
      if(lane==6.) gleam+=play*(.65+.36*sin(3.*clock));
      else gain-=.23*play;
    } else if(lane<118.){
      float car=floor((lane-20.)/7.);
      // Keep every other car parked. Slide the others into their spaces
      // on staggered schedules, with a small pause at either end.
      if(mod(car,2.)==0.){
        float cycle=fract(clock*.167+car*.19);
        float away=settled*smoothstep(.05,.23,cycle)*(1.-smoothstep(.46,.68,cycle));
        float distance=(car<7. ? 1. : -1.)*away;
        p.xyz+=distance*vec3(.036,-.128,.028);
        gain*=1.-smoothstep(.08,.89,away);
        gleam+=play*(1.-smoothstep(.0,.11,abs(cycle-.68)));
      }
      if(car==4.) failure=play;
    } else if(lane<130.){
      float run=(lane-118.+t)/12.;
      float pulse=1.-smoothstep(.0,.13,abs(fract(run-.37*clock+.5)-.5));
      gleam+=play*pulse;
    } else if(lane>=132.){
      p.y+=.018*play*sin(clock*3.);
      gleam+=.17*play;
      gain-=.34*play;
    }
  }
`,l=`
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
      // Packets fan into two parking rows along the central aisle.
      float bank=mod(lane,2.)*2.-1.;
      path=vec3(.91*u,.17*bank+.08*band-.09*u,.18*band);
      path.xy=rot(.48*(1.-m))*path.xy;
    } else if(phase<5.){
      // Unfold the plan into an upright scan of the body.
      path=vec3(.32*band+.068*sin(8.*u+band),.89*u,.17*cos(u*5.+band));
      path.xy=rot(1.1*(1.-m))*path.xy;
    } else if(phase<6.){
      // Keep a central spine as the fabric separates into jointed limbs.
      float side=mod(lane,2.)*2.-1.;
      path=vec3(side*(.15+.07*cos(9.*u)+.09*band),.88*u,.14*sin(8.*u+band));
    } else {
      // Open the last silhouette into the About wave.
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
  ${a}
  ${e}
  if(phase>6.5){
    float swell=smoothstep(6.5,7.,phase);
    p.y+=.024*swell*sin(7.*t-1.1*clock+lane*.018);
    p.z+=.036*swell*cos(5.*t-clock+lane*.012);
  }
`,o=`
  intensity*=gain+1.7*gleam;
  c=mix(c,accent,min(1.,gleam));
  c=mix(c,light,failure);
  if(pose==5.) c=mix(c,lane>=84. ? accent : light,.96*settled);
`;export{l as choreography,o as illumination};
