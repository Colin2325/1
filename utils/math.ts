import { Vector3, MathUtils } from 'three';
import { CONFIG } from '../types';

export const getRandomSpherePoint = (radius: number): Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  
  return new Vector3(x, y, z);
};

export const getConePoint = (height: number, radiusBase: number): Vector3 => {
  // Height ranges from -height/2 to height/2
  const y = MathUtils.mapLinear(Math.random(), 0, 1, -height / 2, height / 2);
  
  // Radius at this height (linear taper)
  // At bottom (-h/2), radius is radiusBase. At top (h/2), radius is 0.
  const progress = (y + height / 2) / height;
  const currentRadius = MathUtils.lerp(radiusBase, 0, progress);
  
  // Random point within circle at this height, but biased towards edge for "foliage" look
  const angle = Math.random() * Math.PI * 2;
  // Sqrt for uniform distribution, but we want edge-heavy for foliage
  const r = Math.sqrt(Math.random()) * currentRadius; 
  
  const x = r * Math.cos(angle);
  const z = r * Math.sin(angle);
  
  return new Vector3(x, y, z);
};