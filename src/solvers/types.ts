export type RightHandSide = (
  state: number[],
  t: number,
  params: Record<string, number>
) => number[];

export interface ODESolver {
  readonly id: string;
  readonly name: string;
  readonly order: number;
  readonly description: string;

  step(
    f: RightHandSide,
    state: number[],
    t: number,
    dt: number,
    params: Record<string, number>
  ): number[];
}

export type SolverType = 'euler' | 'rk4';
