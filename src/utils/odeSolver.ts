import { parse } from 'mathjs';
import { Point, SolverType } from '../types';

/**
 * Compiles a formula string into a function f(x, y).
 * Returns null if compilation fails.
 */
export function compileFormula(formula: string): ((x: number, y: number) => number) | null {
  try {
    // Basic sanitization and safety
    const compiled = parse(formula).compile();
    
    return (x: number, y: number) => {
      try {
        const val = compiled.evaluate({ x, y });
        
        if (typeof val === 'number') {
          return val;
        }
        
        // Handle complex numbers from mathjs (e.g. sqrt(-1))
        if (val && typeof val === 'object' && 're' in val) {
          return val.re;
        }
        
        // Handle mathjs Unit, BigNumber, Fraction etc. if any
        if (val && typeof val.toNumber === 'function') {
          return val.toNumber();
        }
        
        return Number(val);
      } catch (e) {
        return NaN;
      }
    };
  } catch (error) {
    return null;
  }
}

/**
 * Basic syntax validation that returns an error message if invalid.
 */
export function validateFormula(formula: string): string | null {
  if (!formula || formula.trim() === '') {
    return 'Формула не может быть пустой.';
  }
  try {
    const compiled = parse(formula).compile();
    // Test evaluation with sample values
    const testVal = compiled.evaluate({ x: 1, y: 1 });
    if (testVal === undefined || testVal === null) {
      return 'Выражение возвращает неопределенный результат.';
    }
    return null;
  } catch (e: any) {
    return e.message || 'Ошибка синтаксиса в формуле.';
  }
}

/**
 * Solves an ODE dy/dx = f(x, y) starting from (x0, y0) using the specified method.
 * Integrates both FORWARD (x0 -> xMax) and BACKWARD (x0 -> xMin) to draw the full curve crossing the viewport.
 */
export function solveODE(
  f: (x: number, y: number) => number,
  x0: number,
  y0: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  method: SolverType = 'rk4',
  stepSize: number = 0.05,
  maxSteps: number = 1000
): Point[] {
  const pointsForward = solveDirection(f, x0, y0, xMax, yMin, yMax, method, stepSize, maxSteps, 1);
  const pointsBackward = solveDirection(f, x0, y0, xMin, yMin, yMax, method, stepSize, maxSteps, -1);
  
  // Combine: backward points need to be reversed so the total array is sorted chronologically by x coordinate
  // pointsBackward goes x0 -> xMin. Reversing it means xMin -> x0.
  // Then we append pointsForward (x0 -> xMax) starting from index 1 to avoid duplicate (x0, y0).
  const reversedBackward = [...pointsBackward].reverse();
  return [...reversedBackward, ...pointsForward.slice(1)];
}

function solveDirection(
  f: (x: number, y: number) => number,
  startX: number,
  startY: number,
  limitX: number,
  yMin: number,
  yMax: number,
  method: SolverType,
  stepSize: number,
  maxSteps: number,
  direction: 1 | -1 // 1 for forward, -1 for backward
): Point[] {
  const points: Point[] = [{ x: startX, y: startY }];
  let x = startX;
  let y = startY;
  
  const h = stepSize * direction;
  const paddingY = (yMax - yMin) * 2; // Allow curve to go slightly out of bounds before terminating
  const limitYMin = yMin - paddingY;
  const limitYMax = yMax + paddingY;
  
  for (let step = 0; step < maxSteps; step++) {
    // Stop if we reach x boundary
    if (direction === 1 && x >= limitX) break;
    if (direction === -1 && x <= limitX) break;
    
    // Stop if y explodes to extremely large values or overflows
    if (isNaN(y) || !isFinite(y) || y < limitYMin || y > limitYMax) {
      break;
    }
    
    let nextY = y;
    
    if (method === 'euler') {
      const slope = f(x, y);
      if (isNaN(slope) || !isFinite(slope)) break;
      nextY = y + h * slope;
    } else {
      // RK4 method
      const k1 = f(x, y);
      if (isNaN(k1) || !isFinite(k1)) break;
      
      const xHalf = x + h / 2;
      const k2 = f(xHalf, y + (h * k1) / 2);
      if (isNaN(k2) || !isFinite(k2)) break;
      
      const k3 = f(xHalf, y + (h * k2) / 2);
      if (isNaN(k3) || !isFinite(k3)) break;
      
      const xEnd = x + h;
      const k4 = f(xEnd, y + h * k3);
      if (isNaN(k4) || !isFinite(k4)) break;
      
      nextY = y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    
    // Stop if next coordinates are corrupted
    if (isNaN(nextY) || !isFinite(nextY)) {
      break;
    }
    
    x += h;
    y = nextY;
    points.push({ x, y });
  }
  
  return points;
}
