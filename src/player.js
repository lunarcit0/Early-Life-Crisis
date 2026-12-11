// Adapted from src/player-movement.ts, Hit & Run in the browser (MIT; see LICENSE-upstream).
import * as THREE from 'three';
export const PLAYER_RULES={walkSpeed:4,runSpeed:8,acceleration:20,deceleration:10,gravity:25,jumpHeight:1.9,doubleJumpHeight:1,doubleJumpUpSpeed:2,doubleJumpFallSpeed:12,airSpeed:4,airAcceleration:Math.fround(.078)*60,stompGravityScale:Math.fround(3.22)};
export class PlayerMovement {
 velocity=new THREE.Vector3();heading=0;jumps=0;stomping=false;wasGrounded=false;frame=0;held={x:0,z:0};
 reset(heading=0){this.velocity.set(0,0,0);this.heading=heading;this.jumps=0;this.stomping=false;this.wasGrounded=false;this.frame=heading;this.held={x:0,z:0};}
 update(state,controls,dt,terrain,cameraYaw=state.heading){
  const previous=state.position.clone();if(state.grounded){this.jumps=0;this.stomping=false;}
  if(controls.jump){const second=this.jumps===1&&state.verticalSpeed<=PLAYER_RULES.doubleJumpUpSpeed&&state.verticalSpeed>=-PLAYER_RULES.doubleJumpFallSpeed;if(state.grounded||second){state.verticalSpeed=Math.sqrt(2*PLAYER_RULES.gravity*(second?PLAYER_RULES.doubleJumpHeight:PLAYER_RULES.jumpHeight));this.jumps=second?2:1;state.grounded=false;}}
  const magnitude=Math.min(1,Math.hypot(controls.x,controls.z));const speed=magnitude*(state.grounded?(controls.run?PLAYER_RULES.runSpeed:PLAYER_RULES.walkSpeed):PLAYER_RULES.airSpeed);
  if(controls.x!==this.held.x||controls.z!==this.held.z){this.frame=cameraYaw;this.held={x:controls.x,z:controls.z};}
  const direction=this.frame-Math.atan2(controls.x,controls.z);const desired=new THREE.Vector3(Math.sin(direction)*speed,0,Math.cos(direction)*speed);
  const delta=desired.sub(this.velocity),rate=state.grounded?(speed>this.velocity.length()?PLAYER_RULES.acceleration:PLAYER_RULES.deceleration):PLAYER_RULES.airAcceleration;
  if(delta.length()>rate*dt)delta.setLength(rate*dt);this.velocity.add(delta);if(!state.grounded&&this.velocity.length()>PLAYER_RULES.airSpeed)this.velocity.setLength(PLAYER_RULES.airSpeed);if(magnitude)this.heading=direction;state.heading=this.heading;state.position.addScaledVector(this.velocity,dt);
  terrain.resolve(state,previous,dt,.35,true,PLAYER_RULES.gravity);const travelled=state.position.clone().sub(previous);travelled.y=0;state.speed=travelled.length()/dt;state.distance+=travelled.length();if(state.grounded&&!this.wasGrounded)this.jumps=0;this.wasGrounded=!!state.grounded;
 }
}
