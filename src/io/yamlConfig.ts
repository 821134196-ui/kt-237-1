import yaml from 'js-yaml';
import type { ModelType } from '../models/types';
import type { SolverType } from '../solvers/types';

export interface ExperimentConfig {
  version: 1;
  createdAt: string;
  name?: string;
  model: {
    type: ModelType;
    params: Record<string, number>;
  };
  initial: number[];
  solver: {
    method: SolverType;
    dt: number;
    totalTime: number;
    speed: number;
  };
  notes?: string;
}

export function serializeConfig(cfg: ExperimentConfig): string {
  return yaml.dump(cfg, { indent: 2 });
}

export function parseConfig(text: string): ExperimentConfig {
  const obj = yaml.load(text) as Partial<ExperimentConfig>;
  if (!obj || typeof obj !== 'object') {
    throw new Error('无效的 YAML 配置文件');
  }
  if (!obj.model || !obj.initial || !obj.solver) {
    throw new Error('YAML 缺少必要字段: model / initial / solver');
  }
  return {
    version: 1,
    createdAt: obj.createdAt ?? new Date().toISOString(),
    name: obj.name,
    model: obj.model,
    initial: obj.initial,
    solver: obj.solver,
    notes: obj.notes,
  };
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
