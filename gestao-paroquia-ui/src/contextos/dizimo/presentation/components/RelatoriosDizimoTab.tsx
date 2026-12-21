import { useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ActionButton from '@/shared/presentation/components/ActionButton';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { useRelatorioGerencial, useRelatorioSintetico } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import {
  exportarRelatorioGerencial,
  exportarRelatorioSintetico,
  formatarMoeda,
} from '@/contextos/dizimo/presentation/utils/dizimoExport';
import { getSituacaoAssiduidadeMeta, MEIO_DEVOLUCAO_LABELS } from '@/shared/utils/statusMeta/dizimoStatus';
import type { MeioDevolucao } from '@/contextos/dizimo/domain/dizimo';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface RelatoriosDizimoTabProps {
  competencia: string;
  unidades: UnidadeOpcao[];
  canViewGerencial: boolean;
}

/**
 * Relatórios oficiais do Dízimo:
 * - Sintético: 100% agregado e anônimo (Prestação de Contas — Cân. 1287 §2);
 * - Gerencial: restrito ao Pároco, Bispo, Secretaria e CAEP (Cân. 537 / LGPD).
 */
export const RelatoriosDizimoTab = ({ competencia, unidades, canViewGerencial }: RelatoriosDizimoTabProps) => {
  const [subAba, setSubAba] = useState<'SINTETICO' | 'GERENCIAL'>('SINTETICO');
  const [ano, setAno] = useState<number>(Number(competencia.slice(0, 4)) || new Date().getFullYear());
  const [compGerencial, setCompGerencial] = useState(competencia);
  const [unidadeId, setUnidadeId] = useState('');
  const [pageAtencao, setPageAtencao] = useState(0);
  const [rowsAtencao, setRowsAtencao] = useState(5);

  const { data: sint, isLoading: loadingSint } = useRelatorioSintetico(ano, unidadeId || undefined);
  const { data: ger, isLoading: loadingGer } = useRelatorioGerencial(
    compGerencial,
    unidadeId || undefined,
    canViewGerencial && subAba === 'GERENCIAL',
  );

  const anosDisponiveis = [ano + 1, ano, ano - 1, ano - 2];
  const atencaoList = ger?.atencaoPastoral ?? [];
  const atencaoPag = atencaoList.slice(pageAtencao * rowsAtencao, pageAtencao * rowsAtencao + rowsAtencao);

  return (
    <Stack spacing={3}>
      {canViewGerencial && (
        <Tabs value={subAba} onChange={(_, v: 'SINTETICO' | 'GERENCIAL') => setSubAba(v)}>
          <Tab value="SINTETICO" label="Sintético (Prestação de Contas)" />
          <Tab value="GERENCIAL" label="Gerencial (Restrito CAEP / Pároco)" />
        </Tabs>
      )}

      {subAba === 'SINTETICO' && (
        <Stack spacing={3}>
          <Paper sx={{ p: 2 }}>
            <Grid container spacing={2} sx={{ alignItems: 'center' }}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <SearchableSelect label="Ano" value={ano} onChange={(e) => setAno(Number(e.target.value))}>
                  {anosDisponiveis.map((a) => (
                    <MenuItem key={a} value={a}>{a}</MenuItem>
                  ))}
                </SearchableSelect>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <SearchableSelect label="Comunidade" value={unidadeId} onChange={(e) => setUnidadeId(e.target.value)}>
                  <MenuItem value="">Toda a Paróquia</MenuItem>
                  {unidades.map((u) => (
                    <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
                  ))}
                </SearchableSelect>
              </Grid>
              <Grid size={{ xs: 12, sm: 5 }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: { xs: 'flex-start', sm: 'flex-end' }, flexWrap: 'wrap', gap: 1 }}>
                  {(['csv', 'pdf', 'docx'] as const).map((fmt) => (
                    <ActionButton
                      key={fmt}
                      title={`Exportar sintético ${fmt.toUpperCase()}`}
                      label={fmt.toUpperCase()}
                      icon={<DownloadIcon />}
                      variant="outlined"
                      size="small"
                      disabled={!sint}
                      onClick={() => sint && void exportarRelatorioSintetico(fmt, sint)}
                    />
                  ))}
                </Stack>
              </Grid>
            </Grid>
          </Paper>

          {loadingSint || !sint ? (
            <Skeleton variant="rounded" height={240} />
          ) : (
            <Stack spacing={3}>
              <Alert severity="info">
                Prestação de contas 100% agregada e anônima (Cân. 1287 §2). Nenhum dado individual é exposto.
              </Alert>
              <Grid container spacing={2}>
                {[
                  { label: 'Total arrecadado', value: formatarMoeda(sint.totalArrecadado) },
                  { label: 'Devoluções confirmadas', value: String(sint.totalDevolucoesConfirmadas) },
                  { label: 'Contribuintes únicos', value: String(sint.contribuintesUnicosNoAno) },
                  { label: 'Ticket médio', value: formatarMoeda(sint.ticketMedio) },
                ].map((kpi) => (
                  <Grid key={kpi.label} size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined" sx={{ borderRadius: 2 }}>
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main', mt: 0.5 }}>{kpi.value}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', mb: 2 }}>
                  Evolução mensal ({sint.ano})
                </Typography>
                <Box sx={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sint.evolucaoMensal.map((m) => ({ mes: m.competencia.slice(5), valor: m.valorConfirmado }))}>
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip formatter={(v) => formatarMoeda(Number(v))} />
                      <Bar dataKey="valor" fill="#1565c0" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>

              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Comunidade</TableCell>
                      <TableCell align="right">Quantidade</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sint.porComunidade.map((c) => (
                      <TableRow key={c.chave}>
                        <TableCell>{c.chave}</TableCell>
                        <TableCell align="right">{c.quantidade}</TableCell>
                        <TableCell align="right">{formatarMoeda(c.valorTotal)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}
        </Stack>
      )}

      {subAba === 'GERENCIAL' && canViewGerencial && (
        <Stack spacing={3}>
          <Paper sx={{ p: 2 }}>
            <Grid container spacing={2} sx={{ alignItems: 'center' }}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="month"
                  label="Competência"
                  value={compGerencial}
                  slotProps={{ inputLabel: { shrink: true } }}
                  onChange={(e) => {
                    setCompGerencial(e.target.value);
                    setPageAtencao(0);
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <SearchableSelect label="Comunidade" value={unidadeId} onChange={(e) => setUnidadeId(e.target.value)}>
                  <MenuItem value="">Toda a Paróquia</MenuItem>
                  {unidades.map((u) => (
                    <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
                  ))}
                </SearchableSelect>
              </Grid>
              <Grid size={{ xs: 12, sm: 5 }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: { xs: 'flex-start', sm: 'flex-end' }, flexWrap: 'wrap', gap: 1 }}>
                  {(['csv', 'pdf', 'docx'] as const).map((fmt) => (
                    <ActionButton
                      key={fmt}
                      title={`Exportar gerencial ${fmt.toUpperCase()}`}
                      label={fmt.toUpperCase()}
                      icon={<DownloadIcon />}
                      variant="outlined"
                      size="small"
                      disabled={!ger}
                      onClick={() => ger && void exportarRelatorioGerencial(fmt, ger)}
                    />
                  ))}
                </Stack>
              </Grid>
            </Grid>
          </Paper>

          {loadingGer || !ger ? (
            <Skeleton variant="rounded" height={240} />
          ) : (
            <Stack spacing={3}>
              <Alert severity="warning">
                USO INTERNO RESTRITO — LGPD / CAEP (Cân. 537). Toda consulta é registrada na trilha de auditoria.
              </Alert>
              <Grid container spacing={2}>
                {[
                  { label: 'Realizado no mês', value: formatarMoeda(ger.totalRealizado) },
                  { label: 'Compromisso estimado', value: formatarMoeda(ger.totalCompromissoEstimado) },
                  { label: 'Assiduidade', value: `${ger.taxaAssiduidadePercentual.toFixed(1)}%` },
                  { label: 'Ticket médio', value: formatarMoeda(ger.ticketMedio) },
                ].map((kpi) => (
                  <Grid key={kpi.label} size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined" sx={{ borderRadius: 2 }}>
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main', mt: 0.5 }}>{kpi.value}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Comunidade</TableCell>
                      <TableCell align="right">Ativos</TableCell>
                      <TableCell align="right">Com dev.</TableCell>
                      <TableCell align="right">Sem dev.</TableCell>
                      <TableCell align="right">Cobertura</TableCell>
                      <TableCell align="right">Realizado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ger.porComunidade.map((c) => (
                      <TableRow key={c.unidadeTerritorialId}>
                        <TableCell>{c.unidadeNome}</TableCell>
                        <TableCell align="right">{c.ativos}</TableCell>
                        <TableCell align="right">{c.comDevolucao}</TableCell>
                        <TableCell align="right">{c.semDevolucao}</TableCell>
                        <TableCell align="right">{c.percentualCobertura.toFixed(1)}%</TableCell>
                        <TableCell align="right">{formatarMoeda(c.valorRealizado)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Meio de pagamento</TableCell>
                      <TableCell align="right">Quantidade</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ger.porMeioPagamento.map((m) => (
                      <TableRow key={m.chave}>
                        <TableCell>{MEIO_DEVOLUCAO_LABELS[m.chave as MeioDevolucao] ?? m.chave}</TableCell>
                        <TableCell align="right">{m.quantidade}</TableCell>
                        <TableCell align="right">{formatarMoeda(m.valorTotal)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Atenção pastoral (3 ou mais meses sem devolução)
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Código</TableCell>
                      <TableCell>Dizimista</TableCell>
                      <TableCell>Comunidade</TableCell>
                      <TableCell align="right">Meses</TableCell>
                      <TableCell>Situação</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {atencaoPag.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <EmptyState icon={<WarningAmberIcon />} title="Nenhum dizimista em atenção pastoral" />
                        </TableCell>
                      </TableRow>
                    ) : (
                      atencaoPag.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell>{d.codigoDizimista}</TableCell>
                          <TableCell>{d.nomeExibicao}</TableCell>
                          <TableCell>{d.unidadeNome}</TableCell>
                          <TableCell align="right">{d.mesesConsecutivosSemDevolucao}</TableCell>
                          <TableCell><StatusIcon {...getSituacaoAssiduidadeMeta(d.situacaoAssiduidade)} /></TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <SearchableTablePagination
                    colSpan={5}
                    count={atencaoList.length}
                    page={pageAtencao}
                    rowsPerPage={rowsAtencao}
                    onPageChange={(_, p) => setPageAtencao(p)}
                    onRowsPerPageChange={(e) => {
                      setRowsAtencao(Number(e.target.value));
                      setPageAtencao(0);
                    }}
                  />
                </Table>
              </TableContainer>
            </Stack>
          )}
        </Stack>
      )}
    </Stack>
  );
};
