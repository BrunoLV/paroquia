import { useState } from 'react';
import {
  Alert,
  Card,
  CardContent,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SavingsIcon from '@mui/icons-material/Savings';
import EmptyState from '@/shared/presentation/components/EmptyState';
import { InfoField } from '@/shared/presentation/components/InfoField';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { useMeuDizimo } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import type { DevolucaoDizimo } from '@/contextos/dizimo/domain/dizimo';
import { GradeAssiduidade12Meses } from './GradeAssiduidade12Meses';
import { ReciboDevolucaoModal } from './ReciboDevolucaoModal';
import {
  getSituacaoAssiduidadeMeta,
  getStatusDevolucaoMeta,
  getStatusDizimistaMeta,
  MEIO_DEVOLUCAO_LABELS,
  TIPO_DEVOLUCAO_LABELS,
} from '@/shared/utils/statusMeta/dizimoStatus';
import { formatarMoeda } from '@/contextos/dizimo/presentation/utils/dizimoExport';

/** Autoatendimento privado do fiel titular ("Meu Dízimo" — LGPD Art. 18 e Cân. 1287 §2). */
export const MeuDizimoView = () => {
  const { data, isLoading } = useMeuDizimo();
  const [recibo, setRecibo] = useState<DevolucaoDizimo | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={120} />
        <Skeleton variant="rounded" height={240} />
      </Stack>
    );
  }

  if (!data || !data.cadastrado || !data.dizimista) {
    return (
      <Paper sx={{ p: 3 }}>
        <EmptyState
          icon={<SavingsIcon />}
          title="Você ainda não possui cadastro como dizimista"
          description="Para aderir livremente ao dízimo paroquial, procure a Secretaria ou a Pastoral do Dízimo da sua comunidade."
        />
      </Paper>
    );
  }

  const dz = data.dizimista;
  const devolucoes = data.devolucoes;
  const paginadas = devolucoes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', flexGrow: 1 }}>
              {dz.codigoDizimista} — {dz.nomeExibicao}
            </Typography>
            <StatusIcon {...getStatusDizimistaMeta(dz.status)} />
            <StatusIcon {...getSituacaoAssiduidadeMeta(dz.situacaoAssiduidade)} />
          </Stack>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Comunidade" value={dz.unidadeNome} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Adesão" value={dz.dataAdesao} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Compromisso referencial" value={formatarMoeda(dz.valorCompromisso)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Paper sx={{ p: 2 }}>
        <GradeAssiduidade12Meses historico12Meses={data.historico12Meses} />
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell>Recibo</TableCell>
              <TableCell>Competência</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Meio</TableCell>
              <TableCell align="right">Valor</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginadas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState icon={<ReceiptLongIcon />} title="Nenhuma devolução registrada ainda" />
                </TableCell>
              </TableRow>
            ) : (
              paginadas.map((d) => (
                <TableRow
                  key={d.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => setRecibo(d)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setRecibo(d);
                    }
                  }}
                >
                  <TableCell>{d.numeroRecibo}</TableCell>
                  <TableCell>{d.competencia}</TableCell>
                  <TableCell>{TIPO_DEVOLUCAO_LABELS[d.tipoDevolucao]}</TableCell>
                  <TableCell>{MEIO_DEVOLUCAO_LABELS[d.meioPagamento]}</TableCell>
                  <TableCell align="right">{formatarMoeda(d.valor)}</TableCell>
                  <TableCell><StatusIcon {...getStatusDevolucaoMeta(d.status)} /></TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu
                      actions={[{ label: 'Comprovante', icon: <ReceiptLongIcon fontSize="small" color="primary" />, onClick: () => setRecibo(d) }]}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          <SearchableTablePagination
            colSpan={7}
            count={devolucoes.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={(_, p) => setPage(p)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
          />
        </Table>
      </TableContainer>

      <Alert severity="info">
        Prestação de contas paroquial ({data.resumoComunitario.ano}): {formatarMoeda(data.resumoComunitario.totalArrecadado)} arrecadados em {data.resumoComunitario.totalDevolucoesConfirmadas} devoluções anônimas (Cân. 1287 §2).
      </Alert>

      <ReciboDevolucaoModal devolucao={recibo} onClose={() => setRecibo(null)} />
    </Stack>
  );
};
