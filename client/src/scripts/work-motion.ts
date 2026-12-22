// Lane groups correspond to the curves in project-forms.ts.
export const workMotion = `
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
`
