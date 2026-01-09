export type Criticality = 'CRITICA' | 'ALTA' | 'MEDIA' | 'BAIXA';

export const CRITICALITY_LABELS: Record<Criticality, string> = {
  CRITICA: 'Crítica',
  ALTA: 'Alta',
  MEDIA: 'Média',
  BAIXA: 'Baixa',
};

export interface PersonalAction {
  id: string;
  data_planejada: string;
  status: 'PENDENTE' | 'CONCLUIDA';
}

export interface TeamAction extends PersonalAction {
  responsavel: string;
  criticidade: Criticality;
}
