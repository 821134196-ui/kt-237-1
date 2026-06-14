import type { ModelType, PopulationModel } from './types';
import { ClassicLV } from './ClassicLV';
import { LogisticLV } from './LogisticLV';
import { MultiSpecies } from './MultiSpecies';

export * from './types';

export function createModel(type: ModelType): PopulationModel {
  switch (type) {
    case 'classic':
      return ClassicLV;
    case 'logistic':
      return LogisticLV;
    case 'multi':
      return MultiSpecies;
    default:
      return ClassicLV;
  }
}

export const MODEL_LIST: Array<{
  type: ModelType;
  name: string;
  description: string;
}> = [
  {
    type: 'classic',
    name: ClassicLV.name,
    description: '经典守恒振荡，适合教学入门',
  },
  {
    type: 'logistic',
    name: LogisticLV.name,
    description: '带环境容量，展示稳定焦点收敛',
  },
  {
    type: 'multi',
    name: MultiSpecies.name,
    description: '三物种占位模型，扩展学习入口',
  },
];
