import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { useNotification } from '@/shared/presentation/context/NotificationContext';

const OPERACOES_ROPA = [
  {
    processo: 'Assentos Sacramentais (Batismo, Crisma, Matrimônio, Ordem)',
    finalidade: 'Registro e fé pública eclesiástica dos sacramentos cristãos',
    baseLegal: 'Obrigação legal / canônica (Art. 7º, II e 11, II, "a" LGPD / Cân. 535 CIC)',
    dados: 'Nome civil, filiação, data de nascimento, padrinhos, cônjuge, testemunhas',
    guarda: 'Perpétua (Livros Tombo eclesiásticos)',
    seguranca: 'Criptografia em repouso AES-256, acesso restrito e autenticado',
  },
  {
    processo: 'Pastoral do Dízimo e Doações Comunitárias',
    finalidade: 'Sustentação material das obras de evangelização e caridade',
    baseLegal:
      'Consentimento específico e destacado do titular (Art. 11, I LGPD) e obrigação legal fiscal (Art. 7º, II)',
    dados: 'Nome, CPF, endereço, histórico de contribuições voluntárias',
    guarda: '5 anos (cumprimento de obrigações fiscais/tributárias)',
    seguranca: 'Dados bancários tokenizados, logs sem PII, acesso restrito à tesouraria',
  },
  {
    processo: 'Catequese e Pastoral da Infância / Juventude',
    finalidade: 'Formação cristã e preparação para a iniciação sacramental',
    baseLegal: 'Consentimento específico dos pais / responsáveis (Art. 14, § 1º LGPD)',
    dados: 'Nome da criança/adolescente, data de nascimento, nome e CPF do responsável legal',
    guarda: 'Até a conclusão do ciclo sacramental (Crisma)',
    seguranca: 'Campos do responsável legal validados, termo de consentimento arquivado',
  },
  {
    processo: 'Comunicação Pastoral e Transmissões Litúrgicas',
    finalidade: 'Evangelização, transmissão de celebrações e comunicação comunitária',
    baseLegal: 'Consentimento livre e revogável do titular (Art. 7º, I e 11, I LGPD)',
    dados: 'Imagem, voz, data de aniversário, telefone e e-mail de contato',
    guarda: 'Até a revogação expressa pelo titular no portal',
    seguranca: 'Switches independentes por finalidade, revogação em 1 clique via OTP',
  },
  {
    processo: 'Atendimento e Aconselhamento Pastoral',
    finalidade: 'Acompanhamento espiritual e direção pastoral pelo clero',
    baseLegal:
      'Sigilo pastoral eclesiástico e exercício de direitos (Art. 11, II, "d" LGPD / Cân. 983 CIC)',
    dados: 'Informações de foro íntimo partilhadas confidencialmente com o sacerdote',
    guarda: 'Dados não digitalizados / Sigilo sacramental absoluto e inviolável',
    seguranca: 'Proibição absoluta de digitalização no sistema de gestão paroquial',
  },
];

/** Inventário das operações de tratamento de dados (ROPA - Art. 37 LGPD) com exportação JSON. */
export const DpoRopaSection: React.FC = () => {
  const { showSuccess } = useNotification();

  const handleExportarRopa = () => {
    const jsonStr = JSON.stringify(OPERACOES_ROPA, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ROPA-Paroquia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess('Inventário de Operações (ROPA) exportado com sucesso.');
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <MenuBookIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Registro das Operações de Tratamento (ROPA - Art. 37 LGPD)
            </Typography>
          </Box>
          <ActionButton
            title="Exportar ROPA Oficial"
            label="Exportar ROPA (JSON)"
            icon={<DownloadIcon />}
            onClick={handleExportarRopa}
            variant="outlined"
            size="small"
          />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Inventário das operações e bases legais aplicáveis para apresentação facilitada à ANPD ou à
          Diocese.
        </Typography>

        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ backgroundColor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Processo Canônico / Pastoral</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Base Legal (LGPD / CDC)</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Prazo de Guarda</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Medidas de Segurança</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {OPERACOES_ROPA.map((op) => (
                <TableRow key={op.processo} hover>
                  <TableCell sx={{ fontWeight: 600, maxWidth: 220 }}>
                    <Typography variant="subtitle2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {op.processo}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {op.finalidade}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{op.baseLegal}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{op.guarda}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{op.seguranca}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};
