import { useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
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
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import AssessmentIcon from '@mui/icons-material/Assessment';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import GavelIcon from '@mui/icons-material/Gavel';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ActionButton from '@/shared/presentation/components/ActionButton';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import {
  useRelatorioGerencialCatequese,
  useRelatorioSinteticoCatequese,
} from '@/contextos/catequese/presentation/hooks/useCatequese';
import {
  exportarRelatorioGerencialCatequese,
  exportarRelatorioSinteticoCatequese,
} from '@/contextos/catequese/presentation/utils/catequeseExport';
import {
  MODALIDADE_LABELS,
  TIPO_CELEBRACAO_LABELS,
} from '@/shared/utils/statusMeta/catequeseStatus';
import type { ModalidadeCatequese, TipoCelebracaoCatequese } from '@/contextos/catequese/domain/catequese';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface RelatoriosCatequeseTabProps {
  unidades: UnidadeOpcao[];
  canViewGerencial: boolean;
}

/**
 * Relatórios do módulo Catequese:
 * - Sintético Pastoral: indicadores agregados e anônimos (LGPD / CNBB Doc. 107);
 * - Gerencial & Acompanhamento: restrito a Pároco, Bispo, Coordenação e Secretaria.
 */
export const RelatoriosCatequeseTab = ({ unidades, canViewGerencial }: RelatoriosCatequeseTabProps) => {
  const anoAtual = new Date().getFullYear();
  const [subAba, setSubAba] = useState<'SINTETICO' | 'GERENCIAL'>('SINTETICO');
  const [ano, setAno] = useState<number>(anoAtual);
  const [unidadeId, setUnidadeId] = useState('');

  const [pageComunidade, setPageComunidade] = useState(0);
  const [rowsComunidade, setRowsComunidade] = useState(5);
  const [pageTurmas, setPageTurmas] = useState(0);
  const [rowsTurmas, setRowsTurmas] = useState(10);
  const [pageAtencao, setPageAtencao] = useState(0);
  const [rowsAtencao, setRowsAtencao] = useState(5);
  const [pageDisc, setPageDisc] = useState(0);
  const [rowsDisc, setRowsDisc] = useState(5);
  const [pageCel, setPageCel] = useState(0);
  const [rowsCel, setRowsCel] = useState(5);

  const { data: sint, isLoading: loadingSint } = useRelatorioSinteticoCatequese(ano, unidadeId || undefined);
  const { data: ger, isLoading: loadingGer } = useRelatorioGerencialCatequese(
    ano,
    unidadeId || undefined,
    canViewGerencial && subAba === 'GERENCIAL',
  );

  const anosDisponiveis = [anoAtual + 1, anoAtual, anoAtual - 1, anoAtual - 2];

  const comunidadesList = sint?.porComunidade ?? [];
  const comunidadesPag = comunidadesList.slice(pageComunidade * rowsComunidade, pageComunidade * rowsComunidade + rowsComunidade);

  const turmasList = ger?.turmas ?? [];
  const turmasPag = turmasList.slice(pageTurmas * rowsTurmas, pageTurmas * rowsTurmas + rowsTurmas);

  const atencaoList = ger?.atencaoPastoral ?? [];
  const atencaoPag = atencaoList.slice(pageAtencao * rowsAtencao, pageAtencao * rowsAtencao + rowsAtencao);

  const discList = ger?.discernimentosPendentes ?? [];
  const discPag = discList.slice(pageDisc * rowsDisc, pageDisc * rowsDisc + rowsDisc);

  const celList = ger?.celebracoesSacramentais ?? [];
  const celPag = celList.slice(pageCel * rowsCel, pageCel * rowsCel + rowsCel);

  return (
    <Stack spacing={3}>
      {canViewGerencial && (
        <Tabs value={subAba} onChange={(_, v: 'SINTETICO' | 'GERENCIAL') => setSubAba(v)}>
          <Tab value="SINTETICO" label="Sintético Pastoral" />
          <Tab value="GERENCIAL" label="Gerencial & Acompanhamento" />
        </Tabs>
      )}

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
            <SearchableSelect
              label="Comunidade"
              value={unidadeId}
              onChange={(e) => {
                setUnidadeId(e.target.value);
                setPageComunidade(0);
                setPageTurmas(0);
                setPageAtencao(0);
                setPageDisc(0);
                setPageCel(0);
              }}
            >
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
                  title={`Exportar relatório ${fmt.toUpperCase()}`}
                  label={fmt.toUpperCase()}
                  icon={<DownloadIcon />}
                  variant="outlined"
                  size="small"
                  disabled={subAba === 'SINTETICO' ? !sint : !ger}
                  onClick={() => {
                    if (subAba === 'SINTETICO' && sint) void exportarRelatorioSinteticoCatequese(fmt, sint);
                    if (subAba === 'GERENCIAL' && ger) void exportarRelatorioGerencialCatequese(fmt, ger);
                  }}
                />
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {subAba === 'SINTETICO' && (
        <Stack spacing={3}>
          <Alert severity="info">
            Relatório pastoral agregado e anônimo (LGPD / Diretório Nacional de Catequese — CNBB Doc. 107). Nenhum dado pessoal individual é exposto.
          </Alert>

          {loadingSint ? (
            <Skeleton variant="rounded" height={160} />
          ) : !sint ? (
            <Paper sx={{ p: 3 }}>
              <EmptyState icon={<AssessmentIcon />} title="Sem dados sintéticos para o período" />
            </Paper>
          ) : (
            <Stack spacing={3}>
              <Grid container spacing={2}>
                {[
                  { label: 'Turmas', value: sint.totalTurmas, color: 'primary.main' },
                  { label: 'Em andamento', value: sint.turmasEmAndamento, color: 'success.main' },
                  { label: 'Sem itinerário', value: sint.turmasSemItinerario, color: sint.turmasSemItinerario > 0 ? 'warning.main' : 'text.primary' },
                  { label: 'Inscritos ativos', value: sint.totalInscritosAtivos, color: 'info.main' },
                  { label: 'Catequistas alocados', value: sint.totalCatequistasAlocados, color: 'secondary.main' },
                  { label: 'Celebrações', value: sint.totalCelebracoes, color: 'primary.main' },
                ].map((kpi) => (
                  <Grid key={kpi.label} size={{ xs: 6, sm: 4, md: 2 }}>
                    <Card variant="outlined" sx={{ borderRadius: 2, height: '100%' }}>
                      <CardContent>
                        <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: kpi.color, mt: 0.5 }}>{kpi.value}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mb: 2 }}>
                        Inscritos ativos por modalidade
                      </Typography>
                      {sint.inscritosPorModalidade.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">Nenhum inscrito no período.</Typography>
                      ) : (
                        <Box sx={{ width: '100%', height: 240 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sint.inscritosPorModalidade}>
                              <XAxis dataKey="rotulo" tick={{ fontSize: 11 }} />
                              <YAxis allowDecimals={false} />
                              <Tooltip />
                              <Bar dataKey="total" name="Inscritos" fill="#1a237e" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mb: 2 }}>
                        Turmas por modelo de itinerário
                      </Typography>
                      {sint.turmasPorModelo.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">Nenhuma turma no período.</Typography>
                      ) : (
                        <Box sx={{ width: '100%', height: 240 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sint.turmasPorModelo}>
                              <XAxis dataKey="rotulo" tick={{ fontSize: 11 }} />
                              <YAxis allowDecimals={false} />
                              <Tooltip />
                              <Bar dataKey="total" name="Turmas" fill="#00695c" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Resumo por comunidade
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Comunidade</TableCell>
                      <TableCell align="right">Turmas</TableCell>
                      <TableCell align="right">Sem itinerário</TableCell>
                      <TableCell align="right">Inscritos ativos</TableCell>
                      <TableCell align="right">Celebrações</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {comunidadesPag.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <EmptyState icon={<AssessmentIcon />} title="Sem comunidades registradas no período" />
                        </TableCell>
                      </TableRow>
                    ) : (
                      comunidadesPag.map((c) => (
                        <TableRow key={c.unidadeTerritorialId}>
                          <TableCell>{c.unidadeTerritorialNome}</TableCell>
                          <TableCell align="right">{c.totalTurmas}</TableCell>
                          <TableCell align="right">
                            {c.turmasSemItinerario > 0 ? (
                              <Chip size="small" color="warning" label={c.turmasSemItinerario} />
                            ) : (
                              0
                            )}
                          </TableCell>
                          <TableCell align="right">{c.totalInscritosAtivos}</TableCell>
                          <TableCell align="right">{c.totalCelebracoes}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <SearchableTablePagination
                    colSpan={5}
                    count={comunidadesList.length}
                    page={pageComunidade}
                    rowsPerPage={rowsComunidade}
                    onPageChange={(_, p) => setPageComunidade(p)}
                    onRowsPerPageChange={(e) => {
                      setRowsComunidade(Number(e.target.value));
                      setPageComunidade(0);
                    }}
                  />
                </Table>
              </TableContainer>

              {sint.celebracoesPorTipo.length > 0 && (
                <>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Celebrações e ritos por tipo
                  </Typography>
                  <TableContainer component={Paper}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                          <TableCell>Tipo de celebração / rito</TableCell>
                          <TableCell align="right">Quantidade</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {sint.celebracoesPorTipo.map((item) => (
                          <TableRow key={item.chave}>
                            <TableCell>{item.rotulo}</TableCell>
                            <TableCell align="right">{item.total}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}
            </Stack>
          )}
        </Stack>
      )}

      {subAba === 'GERENCIAL' && canViewGerencial && (
        <Stack spacing={3}>
          <Alert severity="warning">
            USO INTERNO RESTRITO — Pároco, Bispo Diocesano, Coordenação da Catequese e Secretaria (LGPD / CIC 1983).
          </Alert>

          {loadingGer ? (
            <Skeleton variant="rounded" height={180} />
          ) : !ger ? (
            <Paper sx={{ p: 3 }}>
              <EmptyState icon={<AssessmentIcon />} title="Sem dados gerenciais para o período" />
            </Paper>
          ) : (
            <Stack spacing={3}>
              <Grid container spacing={2}>
                {[
                  { label: 'Turmas sem itinerário', value: ger.totalTurmasSemItinerario, color: ger.totalTurmasSemItinerario > 0 ? 'warning.main' : 'text.primary' },
                  { label: 'Discernimentos pendentes', value: ger.totalDiscernimentosPendentes, color: ger.totalDiscernimentosPendentes > 0 ? 'warning.main' : 'text.primary' },
                  { label: 'Atenção pastoral', value: ger.totalAtencaoPastoral, color: ger.totalAtencaoPastoral > 0 ? 'error.main' : 'text.primary' },
                  { label: 'Rascunhos sacramentais pendentes', value: ger.totalRascunhosPendentes, color: ger.totalRascunhosPendentes > 0 ? 'info.main' : 'text.primary' },
                ].map((kpi) => (
                  <Grid key={kpi.label} size={{ xs: 6, md: 3 }}>
                    <Card variant="outlined" sx={{ borderRadius: 2, height: '100%' }}>
                      <CardContent>
                        <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: kpi.color, mt: 0.5 }}>{kpi.value}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Cobertura de itinerário, agenda e diário por turma
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Código</TableCell>
                      <TableCell>Turma</TableCell>
                      <TableCell>Modalidade</TableCell>
                      <TableCell>Comunidade</TableCell>
                      <TableCell>Itinerário</TableCell>
                      <TableCell align="right">Inscritos / Vagas</TableCell>
                      <TableCell align="right">Encontros</TableCell>
                      <TableCell align="right">Diário</TableCell>
                      <TableCell align="right">Conteúdos</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {turmasPag.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9}>
                          <EmptyState icon={<MenuBookIcon />} title="Nenhuma turma encontrada no período" />
                        </TableCell>
                      </TableRow>
                    ) : (
                      turmasPag.map((t) => (
                        <TableRow key={t.turmaId}>
                          <TableCell>{t.codigo}</TableCell>
                          <TableCell>{t.nome}</TableCell>
                          <TableCell>{MODALIDADE_LABELS[t.modalidade as ModalidadeCatequese] ?? t.modalidade}</TableCell>
                          <TableCell>{t.unidadeTerritorialNome}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              color={t.semItinerarioVinculado ? 'warning' : 'success'}
                              label={t.semItinerarioVinculado ? 'Sem itinerário' : 'Vinculado'}
                            />
                          </TableCell>
                          <TableCell align="right">{t.inscritosAtivos}/{t.capacidadeVagas}</TableCell>
                          <TableCell align="right">{t.encontrosAgendados}</TableCell>
                          <TableCell align="right">{t.registrosDiario}</TableCell>
                          <TableCell align="right">{t.conteudosTrabalhados}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <SearchableTablePagination
                    colSpan={9}
                    count={turmasList.length}
                    page={pageTurmas}
                    rowsPerPage={rowsTurmas}
                    onPageChange={(_, p) => setPageTurmas(p)}
                    onRowsPerPageChange={(e) => {
                      setRowsTurmas(Number(e.target.value));
                      setPageTurmas(0);
                    }}
                  />
                </Table>
              </TableContainer>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Catequizandos em atenção pastoral
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Catequizando</TableCell>
                      <TableCell>Turma</TableCell>
                      <TableCell>Comunidade</TableCell>
                      <TableCell align="right">Encontros</TableCell>
                      <TableCell align="right">Faltas consec.</TableCell>
                      <TableCell align="right">Participação</TableCell>
                      <TableCell>Motivo</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {atencaoPag.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <EmptyState icon={<WarningAmberIcon />} title="Nenhum catequizando em atenção pastoral" />
                        </TableCell>
                      </TableRow>
                    ) : (
                      atencaoPag.map((a) => (
                        <TableRow key={a.inscricaoId}>
                          <TableCell>{a.catequizandoNome}</TableCell>
                          <TableCell>{a.turmaNome}</TableCell>
                          <TableCell>{a.unidadeTerritorialNome}</TableCell>
                          <TableCell align="right">{a.totalEncontros}</TableCell>
                          <TableCell align="right">{a.faltasConsecutivasAtuais}</TableCell>
                          <TableCell align="right">{Number(a.percentualParticipacao).toFixed(1)}%</TableCell>
                          <TableCell>{a.motivoAtencao}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <SearchableTablePagination
                    colSpan={7}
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

              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Discernimentos de admissão tardia pendentes
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Catequizando</TableCell>
                      <TableCell>Turma</TableCell>
                      <TableCell>Comunidade</TableCell>
                      <TableCell>Data inscrição</TableCell>
                      <TableCell>Motivo apresentado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {discPag.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <EmptyState icon={<GavelIcon />} title="Nenhum discernimento pendente" />
                        </TableCell>
                      </TableRow>
                    ) : (
                      discPag.map((d) => (
                        <TableRow key={d.inscricaoId}>
                          <TableCell>{d.catequizandoNome}</TableCell>
                          <TableCell>{d.turmaNome}</TableCell>
                          <TableCell>{d.unidadeTerritorialNome}</TableCell>
                          <TableCell>{d.dataInscricao ? new Date(`${d.dataInscricao}T12:00:00`).toLocaleDateString('pt-BR') : '—'}</TableCell>
                          <TableCell>{d.motivoAdmissaoTardia}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <SearchableTablePagination
                    colSpan={5}
                    count={discList.length}
                    page={pageDisc}
                    rowsPerPage={rowsDisc}
                    onPageChange={(_, p) => setPageDisc(p)}
                    onRowsPerPageChange={(e) => {
                      setRowsDisc(Number(e.target.value));
                      setPageDisc(0);
                    }}
                  />
                </Table>
              </TableContainer>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Celebrações sacramentais e rascunhos de assento
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Celebração</TableCell>
                      <TableCell>Tipo</TableCell>
                      <TableCell>Turma</TableCell>
                      <TableCell>Data</TableCell>
                      <TableCell align="right">Participantes</TableCell>
                      <TableCell align="right">Rascunhos gerados</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {celPag.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <EmptyState icon={<AssessmentIcon />} title="Nenhuma celebração sacramental no período" />
                        </TableCell>
                      </TableRow>
                    ) : (
                      celPag.map((c) => (
                        <TableRow key={c.celebracaoId}>
                          <TableCell>{c.titulo}</TableCell>
                          <TableCell>{TIPO_CELEBRACAO_LABELS[c.tipoCelebracao as TipoCelebracaoCatequese] ?? c.tipoCelebracao}</TableCell>
                          <TableCell>{c.turmaNome}</TableCell>
                          <TableCell>{c.dataCelebracao ? new Date(c.dataCelebracao).toLocaleDateString('pt-BR') : '—'}</TableCell>
                          <TableCell align="right">{c.totalParticipantes}</TableCell>
                          <TableCell align="right">{c.rascunhosGerados}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <SearchableTablePagination
                    colSpan={6}
                    count={celList.length}
                    page={pageCel}
                    rowsPerPage={rowsCel}
                    onPageChange={(_, p) => setPageCel(p)}
                    onRowsPerPageChange={(e) => {
                      setRowsCel(Number(e.target.value));
                      setPageCel(0);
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
