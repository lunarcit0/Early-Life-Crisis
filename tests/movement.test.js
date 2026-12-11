import {test} from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {PlayerMovement} from '../src/player.js';import {simulateVehicle,resetVehicle} from '../src/vehicle.js';
const ground={resolve(s,p,dt,r,m,g){s.verticalSpeed-=g*dt;s.position.y=Math.max(0,s.position.y+s.verticalSpeed*dt);s.grounded=s.position.y===0;if(s.grounded)s.verticalSpeed=0;}};
const state=()=>({position:new T.Vector3(),heading:0,grounded:true,speed:0,verticalSpeed:0,distance:0});
const move=(p,x,z)=>{p.x+=x;p.z+=z;return false;};
test('player walks, jumps and lands',()=>{const s=state(),c=new PlayerMovement();for(let i=0;i<120;i++)c.update(s,{x:0,z:1,run:false,jump:false},1/60,ground,0);assert(s.position.z>6);c.update(s,{x:0,z:0,run:false,jump:true},1/60,ground,0);assert(s.position.y>0);for(let i=0;i<180;i++)c.update(s,{x:0,z:0,run:false,jump:false},1/60,ground,0);assert.equal(s.position.y,0);assert(s.grounded);});
test('car accelerates, steers and can reset',()=>{const s=state();for(let i=0;i<180;i++)simulateVehicle(s,{steer:0,throttle:1,brake:0,handbrake:false},1/60,move);assert(s.speed>2);assert(s.position.z>3);for(let i=0;i<60;i++)simulateVehicle(s,{steer:.6,throttle:1,brake:0,handbrake:false},1/60,move);assert(Number.isFinite(s.heading));assert(Math.abs(s.heading)>.01);resetVehicle(s);assert.equal(s.speed,0);assert.equal(s.vehicleMotion,undefined);});
test('reverse speed is bounded',()=>{const s=state();for(let i=0;i<300;i++)simulateVehicle(s,{steer:0,throttle:0,brake:1,handbrake:false},1/60,move);assert(s.speed<0);assert(s.speed>=-7.001);});
