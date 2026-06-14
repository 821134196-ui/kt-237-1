export interface ParamDef {
  key: string;
  label: string;
  symbol?: string;
  min: number;
  max: number;
  step: number;
  default: number;
  description: string;
}

export interface PopulationModel {
  readonly name: string;
  readonly description: string;
  readonly species: string[];
  readonly paramDefs: ParamDef[];
  readonly hasEquilibria: boolean;
  readonly hasJacobian: boolean;

  derivatives(
    state: number[],
    params: Record<string, number>,
    t: number
  ): number[];

  equilibria?(params: Record<string, number>): Array<{
    state: number[];
    type?: string;
    label?: string;
  }>;

  jacobian?(
    state: number[],
    params: Record<string, number>
  ): number[][];
}

export type ModelType = 'classic' | 'logistic' | 'multi';
