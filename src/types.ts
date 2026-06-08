/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number;
  y: number;
}

export interface InitialCondition {
  id: string;
  x: number;
  y: number;
  color: string;
}

export type SolverType = 'euler' | 'rk4';

export interface GraphSettings {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  stepSize: number;
  gridDensity: number; // grid density for vector field
  solver: SolverType;
  showVectorArrows: boolean;
  normalizeVectors: boolean;
  maxSteps: number;
}

export interface Preset {
  id: string;
  name: string;
  formula: string; // The f(x, y) expression
  description: string;
  initialConditions: Omit<InitialCondition, 'id'>[];
  settings?: Partial<GraphSettings>;
}
