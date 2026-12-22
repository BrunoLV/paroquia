import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import CakeIcon from '@mui/icons-material/Cake';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ActionButton from '@/shared/presentation/components/ActionButton';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import {
  useAniversariantes,
  useDizimoMutations,
  usePreviaSorteio,
  useSorteios,
} from '@/contextos/dizimo/presentation/hooks/useDizimo';
import { sorteioFormSchema, type SorteioFormValues } from '@/contextos/dizimo/presentation/schemas/dizimoSchemas';
import type { CriterioElegibilidadeSorteio, SorteioDizimo } from '@/contextos/dizimo/domain/dizimo';
import { getStatusEntregaMeta } from '@/shared/utils/statusMeta/dizimoStatus';
import { exportarAniversariantes } from '@/contextos/dizimo/presentation/utils/dizimoExport';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface AniversariantesSorteiosTabProps {
  competencia: string;
  unidades: UnidadeOpcao[];
  canExecuteSorteio: boolean;
}

const MESES = [
  { value: 1, label: 'Janeiro' }, { value: 2, label: 'Fevereiro' }, { value: 3, label: 'Março' },
  { value: 4, label: 'Abril' }, { value: 5, label: 'Maio' }, { value: 6, label: 'Junho' },
  { value: 7, label: 'Julho' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Setembro' },
  { value: 10, label: 'Outubro' }, { value: 11, label: 'Novembro' }, { value: 12, label: 'Dezembro' },
];

/**
 * Aba pastoral de oração pelos aniversariantes do mês (double opt-in LGPD, sem ano/idade/valores)
 * e execução auditável de sorteio mensal de lembranças comunitárias (SecureRandom).
 */
export const AniversariantesSorteiosTab = ({
  competencia,
  unidades,
  canExecuteSorteio,
}: AniversariantesSorteiosTabProps) => {
  const { showSuccess, showError } = useNotification();
  const [mes, setMes] = useState<number>(new Date().getMonth() + 1);
  const [unidadeAniv, setUnidadeAniv] = useState('');
  const [pageAniv, setPageAniv] = useState(0);
  const [rowsAniv, setRowsAniv] = useState(10);
  const [pageSort, setPageSort] = useState(0);
  const [rowsSort, setRowsSort] = useState(5);
  const [entregaAlvo, setEntregaAlvo] = useState<SorteioDizimo | null>(null);
  const [obsEntrega, setObsEntrega] = useState('');

  const { data: aniversariantes = [], isLoading: loadingAniv } = useAniversariantes(mes, unidadeAniv || undefined);
  const { data: sorteios = [], isLoading: loadingSort } = useSorteios();
  const { executarSorteio, confirmarEntrega } = useDizimoMutations();

  const {
    control,
    register,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SorteioFormValues>({
    resolver: zodResolver(sorteioFormSchema),
    defaultValues: {
      competencia,
      unidadeTerritorialId: '',
      descricaoPresente: '',
      criterioElegibilidade: 'COM_DEVOLUCAO_NA_COMPETENCIA',
      excluirGanhadoresMeses: '12',
    },
  });

  const compForm = watch('competencia');
  const unidForm = watch('unidadeTerritorialId');
  const criterioForm = watch('criterioElegibilidade') as CriterioElegibilidadeSorteio;
  const excluirForm = Number(watch('excluirGanhadoresMeses') || '12');

  const { data: previa } = usePreviaSorteio(
    {
      competencia: compForm,
      unidadeId: unidForm || undefined,
      criterio: criterioForm,
      excluirGanhadoresMeses: Number.isInteger(excluirForm) ? excluirForm : 12,
    },
    Boolean(compForm) && /^\d{4}-(0[1-9]|1[0-2])$/.test(compForm),
  );

  const mesLabel = MESES.find((m) => m.value === mes)?.label ?? String(mes);
  const anivPag = aniversariantes.slice(pageAniv * rowsAniv, pageAniv * rowsAniv + rowsAniv);
  const sortPag = sorteios.slice(pageSort * rowsSort, pageSort * rowsSort + rowsSort);

  const onSortear = async (values: SorteioFormValues) => {
    try {
      const novo = await executarSorteio.mutateAsync({
        competencia: values.competencia,
        unidadeTerritorialId: values.unidadeTerritorialId || null,
        descricaoPresente: values.descricaoPresente,
        criterioElegibilidade: values.criterioElegibilidade,
        excluirGanhadoresMeses: Number(values.excluirGanhadoresMeses),
      });
      showSuccess(`Sorteio realizado! Ganhador(a): ${novo.nomeGanhadorExibicao}`);
      reset({ ...values, descricaoPresente: '' });
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Não foi possível realizar o sorteio.'));
    }
  };

  const onConfirmarEntrega = async () => {
    if (!entregaAlvo) return;
    try {
      await confirmarEntrega.mutateAsync({ id: entregaAlvo.id, observacao: obsEntrega.trim() || undefined });
      showSuccess('Entrega da lembrança confirmada.');
      setEntregaAlvo(null);
      setObsEntrega('');
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao confirmar entrega.'));
    }
  };

  const acoesSorteio = (s: SorteioDizimo): TableAction[] => {
    if (canExecuteSorteio && s.statusEntrega === 'PENDENTE_ENTREGA') {
      return [{
        label: 'Confirmar entrega',
        icon: <CheckCircleIcon fontSize="small" color="success" />,
        onClick: () => {
          setObsEntrega('');
          setEntregaAlvo(s);
        },
      }];
    }
    return [{
      label: 'Entregue',
      icon: <CheckCircleIcon fontSize="small" color="primary" />,
      disabled: true,
      onClick: () => {},
    }];
  };

  return (
    <Stack spacing={4}>
      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Aniversariantes do mês (Intenções da Missa)
        </Typography>
        <Paper sx={{ p: 2 }}>
          <Grid container spacing={2} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, sm: 3 }}>
              <SearchableSelect
                label="Mês"
                value={mes}
                onChange={(e) => {
                  setMes(Number(e.target.value));
                  setPageAniv(0);
                }}
              >
                {MESES.map((m) => (
                  <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                ))}
              </SearchableSelect>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <SearchableSelect
                label="Comunidade"
                value={unidadeAniv}
                onChange={(e) => {
                  setUnidadeAniv(e.target.value);
                  setPageAniv(0);
                }}
              >
                <MenuItem value="">Todas as comunidades</MenuItem>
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
                    title={`Exportar ${fmt.toUpperCase()}`}
                    label={fmt.toUpperCase()}
                    icon={<DownloadIcon />}
                    variant="outlined"
                    size="small"
                    color="primary"
                    disabled={aniversariantes.length === 0}
                    onClick={() => void exportarAniversariantes(fmt, mesLabel, aniversariantes)}
                  />
                ))}
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>Dia</TableCell>
                <TableCell>Nome para intenção</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Comunidade</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingAniv ? (
                <TableRow><TableCell colSpan={4}><Skeleton variant="text" height={28} /></TableCell></TableRow>
              ) : anivPag.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <EmptyState
                      icon={<CakeIcon />}
                      title="Nenhum aniversariante autorizado neste mês"
                      description="Somente dizimistas com duplo consentimento LGPD aparecem na lista litúrgica."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                anivPag.map((a, idx) => (
                  <TableRow key={`${a.dizimistaId}-${a.tipoAniversario}-${idx}`}>
                    <TableCell>{String(a.dia).padStart(2, '0')}/{String(a.mes).padStart(2, '0')}</TableCell>
                    <TableCell>{a.nomeExibicao}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        icon={a.tipoAniversario === 'MATRIMONIO' ? <FavoriteIcon /> : <CakeIcon />}
                        color={a.tipoAniversario === 'MATRIMONIO' ? 'secondary' : 'primary'}
                        label={a.tipoAniversario === 'MATRIMONIO' ? 'Matrimônio' : 'Natalício'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{a.unidadeNome}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <SearchableTablePagination
              colSpan={4}
              count={aniversariantes.length}
              page={pageAniv}
              rowsPerPage={rowsAniv}
              onPageChange={(_, p) => setPageAniv(p)}
              onRowsPerPageChange={(e) => {
                setRowsAniv(Number(e.target.value));
                setPageAniv(0);
              }}
            />
          </Table>
        </TableContainer>
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Sorteio mensal de lembranças
        </Typography>

        {canExecuteSorteio && (
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <form onSubmit={handleSubmit(onSortear)} noValidate>
                <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="month"
                      label="Competência"
                      slotProps={{ inputLabel: { shrink: true } }}
                      error={Boolean(errors.competencia)}
                      helperText={errors.competencia?.message}
                      {...register('competencia')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Controller
                      name="unidadeTerritorialId"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Abrangência"
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <MenuItem value="">Toda a Paróquia</MenuItem>
                          {unidades.map((u) => (
                            <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller
                      name="criterioElegibilidade"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Critério"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <MenuItem value="COM_DEVOLUCAO_NA_COMPETENCIA">Com devolução no mês</MenuItem>
                          <MenuItem value="TODOS_ATIVOS_AUTORIZADOS">Todos ativos autorizados</MenuItem>
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Rodízio (meses)"
                      inputMode="numeric"
                      error={Boolean(errors.excluirGanhadoresMeses)}
                      helperText={errors.excluirGanhadoresMeses?.message}
                      {...register('excluirGanhadoresMeses')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Lembrança / Presente"
                      placeholder="Ex.: Bíblia de Estudo, Imagem de N. Sra. de Fátima"
                      error={Boolean(errors.descricaoPresente)}
                      helperText={errors.descricaoPresente?.message}
                      {...register('descricaoPresente')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Alert severity={previa && previa.totalElegiveis > 0 ? 'info' : 'warning'} sx={{ py: 0.25 }}>
                      Elegíveis na urna: <strong>{previa?.totalElegiveis ?? 0}</strong> dizimistas opt-in.
                    </Alert>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
                    <ActionButton
                      title="Realizar sorteio"
                      label="Sortear"
                      icon={<CardGiftcardIcon />}
                      color="primary"
                      type="submit"
                      disabled={executarSorteio.isPending || !previa || previa.totalElegiveis === 0}
                    />
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        )}

        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>Competência</TableCell>
                <TableCell>Lembrança</TableCell>
                <TableCell>Ganhador(a)</TableCell>
                <TableCell>Abrangência</TableCell>
                <TableCell>Elegíveis</TableCell>
                <TableCell>Entrega</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingSort ? (
                <TableRow><TableCell colSpan={7}><Skeleton variant="text" height={28} /></TableCell></TableRow>
              ) : sortPag.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <EmptyState
                      icon={<CardGiftcardIcon />}
                      title="Nenhum sorteio realizado ainda"
                      description="Os sorteios utilizam SecureRandom e registram auditoria completa."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                sortPag.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.competencia}</TableCell>
                    <TableCell>{s.descricaoPresente}</TableCell>
                    <TableCell>{s.nomeGanhadorExibicao}</TableCell>
                    <TableCell>{s.unidadeNome}</TableCell>
                    <TableCell>{s.totalElegiveis}</TableCell>
                    <TableCell><StatusIcon {...getStatusEntregaMeta(s.statusEntrega)} /></TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <TableActionMenu actions={acoesSorteio(s)} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <SearchableTablePagination
              colSpan={7}
              count={sorteios.length}
              page={pageSort}
              rowsPerPage={rowsSort}
              onPageChange={(_, p) => setPageSort(p)}
              onRowsPerPageChange={(e) => {
                setRowsSort(Number(e.target.value));
                setPageSort(0);
              }}
            />
          </Table>
        </TableContainer>
      </Stack>

      <Dialog open={Boolean(entregaAlvo)} onClose={() => setEntregaAlvo(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirmar entrega de lembrança</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack spacing={2}>
                  <Typography variant="body2">
                    Confirmar entrega de <strong>{entregaAlvo?.descricaoPresente}</strong> para <strong>{entregaAlvo?.nomeGanhadorExibicao}</strong>?
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    label="Observação da entrega (opcional)"
                    value={obsEntrega}
                    onChange={(e) => setObsEntrega(e.target.value)}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={() => setEntregaAlvo(null)} />
          <ActionButton
            title="Confirmar entrega"
            icon={<CheckCircleIcon />}
            color="success"
            disabled={confirmarEntrega.isPending}
            onClick={() => void onConfirmarEntrega()}
          />
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
