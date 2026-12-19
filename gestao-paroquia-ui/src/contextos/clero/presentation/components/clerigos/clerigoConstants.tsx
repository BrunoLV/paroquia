import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import type { Clerigo, ClerigoPayload, Endereco, FuncaoEclesiastica, GrauOrdem } from '@/shared/domain/types/types';
import { formatCep, formatCpf, formatPhone, formatRg } from '@/shared/utils/masks';

export const GRAUS_ORDEM: { value: GrauOrdem; label: string }[] = [
  { value: 'DIACONO_PERMANENTE', label: 'Diácono Permanente' },
  { value: 'DIACONO_TRANSITORIO', label: 'Diácono Transitório' },
  { value: 'PADRE_DIOCESANO', label: 'Padre Diocesano' },
  { value: 'PADRE_RELIGIOSO', label: 'Padre Religioso' },
  { value: 'BISPO', label: 'Bispo' },
];

export const FUNCOES_ECLESIASTICAS: { value: FuncaoEclesiastica; label: string }[] = [
  { value: 'BISPO_DIOCESANO', label: 'Bispo Diocesano' },
  { value: 'PAROCO', label: 'Pároco' },
  { value: 'ADMINISTRADOR_PAROQUIAL', label: 'Administrador Paroquial' },
  { value: 'VIGARIO_PAROQUIAL', label: 'Vigário Paroquial' },
  { value: 'DIACONO_AUXILIAR', label: 'Diácono Auxiliar' },
  { value: 'EMERITO', label: 'Emérito' },
];

export const PAISES_ORIGEM = [
  { codigo: 'BRA', nome: 'Brasil' },
  { codigo: 'ARG', nome: 'Argentina' },
  { codigo: 'BOL', nome: 'Bolívia' },
  { codigo: 'COL', nome: 'Colômbia' },
  { codigo: 'PRT', nome: 'Portugal' },
  { codigo: 'VEN', nome: 'Venezuela' },
  { codigo: 'ITA', nome: 'Itália' },
] as const;

export const obterNomePais = (codigo?: string | null): string => {
  if (!codigo) return 'Brasil';
  const pais = PAISES_ORIGEM.find((p) => p.codigo === codigo);
  return pais ? pais.nome : codigo;
};

export const enderecoVazio = (): Endereco => ({
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
});

export const estadoInicialForm = (): ClerigoPayload => ({
  nomeCivil: '',
  nomeEclesiastico: '',
  dataNascimento: '',
  paisOrigem: 'BRA',
  cpf: '',
  rg: '',
  documentoEstrangeiro: '',
  email: '',
  celular: '',
  isWhatsapp: false,
  telefoneFixo: '',
  endereco: enderecoVazio(),
  grauOrdem: 'PADRE_DIOCESANO',
  dioceseIncardinacao: '',
  institutoReligioso: '',
  numeroDecretoProvisao: '',
  dataDecretoProvisao: '',
  funcaoAtual: 'PAROCO',
  dataOrdenacaoDiaconal: '',
  dataOrdenacaoPresbiteral: '',
  dataOrdenacaoEpiscopal: '',
});

export const clerigoParaPayload = (c: Clerigo): ClerigoPayload => ({
  nomeCivil: c.nomeCivil || '',
  nomeEclesiastico: c.nomeEclesiastico || '',
  dataNascimento: c.dataNascimento || '',
  paisOrigem: c.paisOrigem || 'BRA',
  cpf: formatCpf(c.cpfFormatado || ''),
  rg: formatRg(c.rg || ''),
  documentoEstrangeiro: c.documentoEstrangeiro || '',
  email: c.email || '',
  celular: formatPhone(c.celularFormatado || ''),
  isWhatsapp: Boolean(c.isWhatsapp),
  telefoneFixo: formatPhone(c.telefoneFixoFormatado || ''),
  endereco:
    c.endereco && typeof c.endereco === 'object'
      ? {
          cep: formatCep(c.endereco.cep || ''),
          logradouro: c.endereco.logradouro || '',
          numero: c.endereco.numero || '',
          complemento: c.endereco.complemento || '',
          bairro: c.endereco.bairro || '',
          cidade: c.endereco.cidade || '',
          uf: c.endereco.uf || c.endereco.estado || '',
        }
      : enderecoVazio(),
  grauOrdem: c.grauOrdem || 'PADRE_DIOCESANO',
  dioceseIncardinacao: c.dioceseIncardinacao || '',
  institutoReligioso: c.institutoReligioso || '',
  numeroDecretoProvisao: '',
  dataDecretoProvisao: '',
  funcaoAtual: c.funcaoAtual || 'PAROCO',
  dataOrdenacaoDiaconal: c.dataOrdenacaoDiaconal || '',
  dataOrdenacaoPresbiteral: c.dataOrdenacaoPresbiteral || '',
  dataOrdenacaoEpiscopal: c.dataOrdenacaoEpiscopal || '',
});

export const InfoField = ({
  label,
  value,
  icon,
}: {
  label: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
}) => (
  <Paper
    variant="outlined"
    sx={{
      p: 1.5,
      borderRadius: 1.5,
      bgcolor: 'background.paper',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
    }}
  >
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mb: 0.5 }}>
      {icon && <Box sx={{ color: 'primary.main', display: 'flex', fontSize: 16 }}>{icon}</Box>}
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
    </Stack>
    <Typography variant="body2" sx={{ fontWeight: 500 }}>
      {value || '-'}
    </Typography>
  </Paper>
);
