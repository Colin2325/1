import { Vector3 } from 'three';

export interface OrnamentData {
  id: string;
  type: 'box' | 'sphere' | 'light';
  color: string;
  chaosPos: Vector3;
  targetPos: Vector3;
  scale: number;
  weight: number; // 0.1 (light) to 1.0 (heavy) - affects lerp speed
  phase: number; // For animation variation
}

export type AppState = 'CHAOS' | 'FORMED';

export const CONFIG = {
  treeHeight: 14,
  treeRadius: 5.5,
  particleCount: 15000,
  ornamentCount: 400,
  colors: {
    emerald: '#005C45',
    gold: '#D4AF37',
    richRed: '#800020',
    silver: '#C0C0C0',
    glow: '#FFFACD'
  }
};