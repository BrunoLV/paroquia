import React from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditNoteIcon from '@mui/icons-material/EditNote';
import CancelIcon from '@mui/icons-material/Cancel';
import ArchiveIcon from '@mui/icons-material/Archive';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import GroupsIcon from '@mui/icons-material/Groups';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import type { ChipProps, SvgIconProps } from '@mui/material';
import type {
  CondicaoCatecumenal,
  ModalidadeCatequese,
  ModeloItinerario,
  QualificacaoCatequista,
  StatusCelebracaoCatequese,
  StatusCoberturaConteudo,
  StatusEncontroTurma,
  StatusInscricaoCatequese,
  StatusPlanoCatequese,
  StatusPresencaEncontro,
  StatusTurmaCatequese,
  TarefaCatequese,
  TempoCatecumenal,
  TipoCelebracaoCatequese,
  TipoEventoTurma,
  TipoMaterialDidatico,
} from '@/contextos/catequese/domain/catequese';

export interface CatequeseStatusMeta {
  label: string;
  color: ChipProps['color'];
  icon: React.ReactElement<SvgIconProps>;
  tooltip: string;
}

export const MODALIDADE_LABELS: Record<ModalidadeCatequese, string> = {
  INFANTIL_EUCARISTIA: 'Infantil / 1ª Eucaristia',
  PERSEVERANCA: 'Perseverança',
  CRISMA_JOVENS: 'Crisma de Jovens',
  ADULTOS_IVC: 'Adultos / IVC',
};

export const MODALIDADE_META: Record<ModalidadeCatequese, CatequeseStatusMeta> = {
  INFANTIL_EUCARISTIA: { label: 'Infantil / 1ª Eucaristia', color: 'primary', icon: React.createElement(ChildCareIcon), tooltip: 'Exige Termo de Proteção de Menores vigente para catequistas' },
  PERSEVERANCA: { label: 'Perseverança', color: 'info', icon: React.createElement(SchoolIcon), tooltip: 'Exige Termo de Proteção de Menores vigente para catequistas' },
  CRISMA_JOVENS: { label: 'Crisma de Jovens', color: 'secondary', icon: React.createElement(GroupsIcon), tooltip: 'Exige Termo de Proteção de Menores vigente para catequistas' },
  ADULTOS_IVC: { label: 'Adultos / IVC', color: 'default', icon: React.createElement(PersonIcon), tooltip: 'Iniciação à Vida Cristã para adultos' },
};

export const MODELO_ITINERARIO_META: Record<ModeloItinerario, CatequeseStatusMeta> = {
  IVC_RICA: { label: 'IVC / RICA', color: 'primary', icon: React.createElement(AutoStoriesIcon), tooltip: 'Modelo de inspiração catecumenal (RICA / CNBB Doc. 107)' },
  PLANEJAMENTO_PROPRIO: { label: 'Planejamento Próprio', color: 'secondary', icon: React.createElement(MenuBookIcon), tooltip: 'Plano pedagógico próprio da paróquia/comunidade' },
};

export const STATUS_PLANO_META: Record<StatusPlanoCatequese, CatequeseStatusMeta> = {
  RASCUNHO: { label: 'Rascunho', color: 'default', icon: React.createElement(EditNoteIcon), tooltip: 'Plano em elaboração aguardando homologação do Pároco' },
  VIGENTE: { label: 'Vigente', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Plano homologado e em vigor' },
  ENCERRADO: { label: 'Encerrado', color: 'info', icon: React.createElement(ArchiveIcon), tooltip: 'Ciclo concluído' },
  ARQUIVADO: { label: 'Arquivado', color: 'default', icon: React.createElement(ArchiveIcon), tooltip: 'Registro histórico arquivado' },
};

export const STATUS_TURMA_META: Record<StatusTurmaCatequese, CatequeseStatusMeta> = {
  PLANEJADA: { label: 'Planejada', color: 'default', icon: React.createElement(EditNoteIcon), tooltip: 'Turma em preparação' },
  INSCRICOES_ABERTAS: { label: 'Inscrições abertas', color: 'info', icon: React.createElement(EventAvailableIcon), tooltip: 'Recebendo inscrições normalmente' },
  EM_ANDAMENTO: { label: 'Em andamento', color: 'success', icon: React.createElement(GroupsIcon), tooltip: 'Novas admissões passam por discernimento colegiado (não bloqueadas)' },
  CONCLUIDA: { label: 'Concluída', color: 'primary', icon: React.createElement(CheckCircleIcon), tooltip: 'Caminhada concluída' },
  CANCELADA: { label: 'Cancelada', color: 'error', icon: React.createElement(CancelIcon), tooltip: 'Turma cancelada' },
};

export const STATUS_INSCRICAO_META: Record<StatusInscricaoCatequese, CatequeseStatusMeta> = {
  FILA_ESPERA: { label: 'Fila de espera', color: 'default', icon: React.createElement(HourglassEmptyIcon), tooltip: 'Aguardando definição de turma' },
  INSCRITA: { label: 'Inscrita', color: 'info', icon: React.createElement(EditNoteIcon), tooltip: 'Inscrição recebida e enturmada' },
  EM_DISCERNIMENTO_ADMISSAO_TARDIA: { label: 'Discernimento tardio', color: 'warning', icon: React.createElement(WarningAmberIcon), tooltip: 'Aguarda conversa entre catequistas, coordenador, Pároco e família' },
  EM_CAMINHADA: { label: 'Em caminhada', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Participando regularmente dos encontros' },
  PRONTO_CELEBRACAO: { label: 'Pronto p/ celebração', color: 'primary', icon: React.createElement(AutoStoriesIcon), tooltip: 'Indicado para celebração sacramental' },
  PRORROGAR_CAMINHADA: { label: 'Prorrogar caminhada', color: 'warning', icon: React.createElement(HourglassEmptyIcon), tooltip: 'Discernimento pastoral para acompanhar mais tempo' },
  TRANSFERIDA_TURMA: { label: 'Transferida', color: 'info', icon: React.createElement(GroupsIcon), tooltip: 'Transferida para outra turma' },
  CONCLUIDA: { label: 'Concluída', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Itinerário finalizado' },
  DESLIGADA: { label: 'Desligada', color: 'error', icon: React.createElement(CancelIcon), tooltip: 'Desligada ou anonimizada (LGPD)' },
};

export const STATUS_ENCONTRO_META: Record<StatusEncontroTurma, CatequeseStatusMeta> = {
  AGENDADO: { label: 'Agendado', color: 'info', icon: React.createElement(EventAvailableIcon), tooltip: 'Sincronizado com o Calendário' },
  REALIZADO: { label: 'Realizado', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Registrado no diário de bordo' },
  CANCELADO: { label: 'Cancelado', color: 'error', icon: React.createElement(EventBusyIcon), tooltip: 'Cancelado na turma e no Calendário' },
};

export const STATUS_CELEBRACAO_META: Record<StatusCelebracaoCatequese, CatequeseStatusMeta> = {
  PLANEJADA: { label: 'Planejada', color: 'info', icon: React.createElement(EventAvailableIcon), tooltip: 'Data agendada no Calendário' },
  CONFIRMADA: { label: 'Confirmada', color: 'primary', icon: React.createElement(CheckCircleIcon), tooltip: 'Celebração confirmada' },
  REALIZADA: { label: 'Realizada', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Celebração realizada' },
  CANCELADA: { label: 'Cancelada', color: 'error', icon: React.createElement(EventBusyIcon), tooltip: 'Celebração cancelada' },
};

export const TIPO_EVENTO_TURMA_LABELS: Record<TipoEventoTurma, string> = {
  ENCONTRO_REGULAR: 'Encontro regular',
  ENCONTRO_FAMILIAS: 'Encontro com famílias',
  RETIRO: 'Retiro / Vivência',
  EVENTO_EXTRA: 'Evento extra',
};

export const TIPO_CELEBRACAO_LABELS: Record<TipoCelebracaoCatequese, string> = {
  BATISMO: 'Batismo',
  PRIMEIRA_EUCARISTIA: '1ª Eucaristia',
  CONFIRMACAO: 'Confirmação (Crisma)',
  CELEBRACAO_PENITENCIA_COMUNITARIA: 'Celebração Penitencial Comunitária',
  RITO_ADMISSAO: 'Rito de Admissão',
  ENTREGA_CREDO: 'Entrega do Credo',
  ENTREGA_PAI_NOSSO: 'Entrega do Pai Nosso',
  ESCRUTINIO: 'Escrutínio',
  ENVIO_MISTAGOGICO: 'Envio Mistagógico',
};

export const QUALIFICACAO_CATEQUISTA_LABELS: Record<QualificacaoCatequista, string> = {
  MEMBRO_PASTORAL_CATEQUESE: 'Membro da Pastoral da Catequese',
  MINISTRO_CATEQUISTA: 'Ministro Catequista instituído',
};

export const TEMPO_CATECUMENAL_LABELS: Record<TempoCatecumenal, string> = {
  PRE_CATECUMENATO: 'Pré-catecumenato',
  CATECUMENATO: 'Catecumenato',
  PURIFICACAO_ILUMINACAO: 'Purificação e Iluminação',
  MISTAGOGIA: 'Mistagogia',
};

export const TAREFA_CATEQUESE_LABELS: Record<TarefaCatequese, string> = {
  CONHECIMENTO_FE: 'Conhecimento da fé',
  EDUCACAO_LITURGICA: 'Educação litúrgica',
  FORMACAO_MORAL: 'Formação moral',
  ENSINAR_ORAR: 'Ensinar a orar',
  EDUCACAO_VIDA_COMUNITARIA: 'Vida comunitária',
  INICIACAO_MISSAO: 'Iniciação à missão',
};

export const TIPO_MATERIAL_LABELS: Record<TipoMaterialDidatico, string> = {
  LIVRO_CATEQUIZANDO: 'Livro do catequizando',
  MANUAL_CATEQUISTA: 'Manual do catequista',
  BIBLIA_CATECISMO: 'Bíblia / Catecismo',
  SUBSIDIO_FAMILIA: 'Subsídio da família',
  APOSTILA_PAROQUIAL: 'Apostila paroquial',
  OUTRO: 'Outro material',
};

export const CONDICAO_CATECUMENAL_LABELS: Record<CondicaoCatecumenal, string> = {
  CATECUMENO: 'Catecúmeno (não batizado — Cân. 206)',
  BATIZADO_EM_INICIACAO: 'Batizado em iniciação',
};

export const COBERTURA_CONTEUDO_LABELS: Record<StatusCoberturaConteudo, string> = {
  TRABALHADO: 'Trabalhado',
  ADAPTADO: 'Adaptado',
  DISPENSADO: 'Dispensado',
};

export const PRESENCA_LABELS: Record<StatusPresencaEncontro, string> = {
  PRESENTE: 'Presente',
  AUSENTE: 'Ausente',
  JUSTIFICADA: 'Justificada',
};
