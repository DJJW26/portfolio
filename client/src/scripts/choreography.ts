import { workMotion } from './work-motion'
import { experienceMotion } from './experience-forms'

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
  ${workMotion}
  ${experienceMotion}
  if(phase>6.5){
    float swell=smoothstep(6.5,7.,phase);
    p.y+=.024*swell*sin(7.*t-1.1*clock+lane*.018);
    p.z+=.036*swell*cos(5.*t-clock+lane*.012);
  }
`

export const illumination = `
  intensity*=gain+1.7*gleam;
  c=mix(c,accent,min(1.,gleam));
  c=mix(c,light,failure);
  if(pose==5.) c=mix(c,lane>=84. ? accent : light,.96*settled);
`
