// Flat-road adaptation of src/vehicle-physics.ts from Hit & Run in the browser.
// MIT, copyright (c) 2026 Dwayne Charrington. See LICENSE-upstream.
// Terrain contacts are intentionally omitted: the new district has planar roads.
import * as T from 'three';
const Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),X=new T.Vector3(1,0,0);
const wheels=[-1,1].flatMap(z=>[-1,1].map(x=>({position:new T.Vector3(x*.57,.24,z*1.0),radius:.243,front:z>0})));
const profile={half:new T.Vector3(.68,.60,1.55),center:new T.Vector3(0,.64,0),wheels};
export function resetVehicle(s){delete s.vehicleMotion;s.steer=0;s.speed=0;}
function motion(s){if(!s.vehicleMotion)s.vehicleMotion={velocity:new T.Vector3(Math.sin(s.heading)*s.speed,0,Math.cos(s.heading)*s.speed),angularVelocity:new T.Vector3(),orientation:new T.Quaternion().setFromAxisAngle(Y,s.heading),wheelSpin:[0,0,0,0],slip:0,wheelAngle:0};return s.vehicleMotion;}
export function simulateVehicle(s,control,dt,move){
 const body=motion(s),steps=Math.max(1,Math.ceil(dt*120));const h=dt/steps;
 for(let n=0;n<steps;n++){
  const mass=550,g=9.81,gas=3.5,top=80/3.6;
  const up=Y.clone().applyQuaternion(body.orientation),forward=Z.clone().applyQuaternion(body.orientation),right=X.clone().applyQuaternion(body.orientation);
  const speed=body.velocity.length(),along=body.velocity.dot(forward),ratio=Math.min(1,speed/top);
  s.steer=T.MathUtils.damp(s.steer??0,control.steer,10,h);body.wheelAngle=-s.steer*T.MathUtils.degToRad(30)*(1-.27*ratio);
  const com=profile.center.clone().add(new T.Vector3(0,-.1,.22)),centerOfMass=com.clone().applyQuaternion(body.orientation).add(s.position);
  const force=new T.Vector3(),torque=new T.Vector3();let maxTyreForce=0;
  for(let i=0;i<4;i++){
   const wheel=wheels[i],lever=wheel.position.clone().sub(com).applyQuaternion(body.orientation),velocity=body.velocity.clone().add(body.angularVelocity.clone().cross(lever));
   const spring=mass*g/4,wheelForward=forward.clone(),wheelRight=right.clone(),steer=wheel.front?body.wheelAngle:0;
   const steeringSide=wheelRight.clone().multiplyScalar(Math.cos(steer)).addScaledVector(wheelForward,-Math.sin(steer));
   const lateral=velocity.dot(steeringSide)/Math.max(.01,velocity.length());let stiffness=body.slip===0?95:body.slip===2?55:50;
   if(body.slip===1)stiffness*=wheel.front?1.15:.85;if(control.handbrake&&ratio>.02)stiffness*=wheel.front?1.4:.6;
   const grip=2.48*spring,lateralForce=T.MathUtils.clamp(-mass*.25*lateral*stiffness*Math.min(1,ratio/.15)*.8,-grip,grip);
   const wheelForce=wheelRight.multiplyScalar(lateralForce);
   if(!wheel.front){const burnout=ratio<.09&&control.throttle>.99;let acceleration=gas*control.throttle*(burnout?.75:1);if(control.brake)acceleration-=control.brake*(along>.15?11:gas);if(control.handbrake&&speed>.5)acceleration-=Math.sign(along)*3;wheelForce.addScaledVector(wheelForward,acceleration*mass);body.wheelSpin[i]+=along*h/wheel.radius;}else body.wheelSpin[i]+=along*h/wheel.radius;
   maxTyreForce=Math.max(maxTyreForce,wheelForce.length());force.add(wheelForce);torque.add(lever.clone().cross(wheelForce));
  }
  if(control.handbrake&&ratio>.05)body.slip=2;else if(body.slip===0&&maxTyreForce>2.48*mass*g/4)body.slip=1;else if(speed<1||!control.throttle||forward.dot(body.velocity.clone().normalize())>.9659&&Math.abs(s.steer)<.1)body.slip=0;
  if(speed>.01){const drag=2*gas*mass/(top*top)*speed*speed;force.addScaledVector(body.velocity,-drag/speed);if(!control.throttle)force.addScaledVector(body.velocity,-Math.min(mass*1.2,mass*speed/h)/speed);}
  const previous=s.position.clone();body.velocity.addScaledVector(force,h/mass);
  if(control.brake&&along>.15&&body.velocity.dot(forward)<0)body.velocity.addScaledVector(forward,-body.velocity.dot(forward));
  const reverse=body.velocity.dot(forward);if(reverse<-7)body.velocity.addScaledVector(forward,-7-reverse);
  if(speed<.12&&!control.throttle&&(!control.brake||control.handbrake))body.velocity.set(0,0,0);
  if(control.handbrake&&!control.throttle&&speed<.6)body.velocity.set(0,0,0);
  const inertiaY=mass*(profile.half.x**2+profile.half.z**2)/3;
  body.angularVelocity.y=T.MathUtils.clamp((body.angularVelocity.y+torque.y/inertiaY*h)*Math.exp(-h*.8),-4,4);
  body.orientation.premultiply(new T.Quaternion().setFromAxisAngle(Y,body.angularVelocity.y*h)).normalize();
  const proposed=centerOfMass.addScaledVector(body.velocity,h).sub(com.clone().applyQuaternion(body.orientation));
  if(move(s.position,proposed.x-previous.x,proposed.z-previous.z,1.1)){body.velocity.multiplyScalar(-.16);body.angularVelocity.y*=.25;}
  s.position.y=0;const facing=Z.clone().applyQuaternion(body.orientation);s.heading=Math.atan2(facing.x,facing.z);s.speed=body.velocity.dot(facing);
 }
 return body;
}
