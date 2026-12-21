import { Alert, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import { useMinhaCatequese } from '@/contextos/catequese/presentation/hooks/useCatequese';
import { MODALIDADE_LABELS, STATUS_INSCRICAO_META, TIPO_CELEBRACAO_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';

/** Área pessoal do fiel com suas inscrições, próximos encontros e celebrações agendadas. */
export const MinhaCatequeseView = () => {
  const { data, isLoading } = useMinhaCatequese();

  if (isLoading) {
    return <Typography color="text.secondary">Carregando sua caminhada catequética…</Typography>;
  }
  if (!data || (data.inscricoes.length === 0 && data.proximosEncontros.length === 0)) {
    return <Alert severity="info">Você ainda não possui inscrições ativas na catequese paroquial.</Alert>;
  }

  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Minhas Inscrições</Typography>
          <Stack spacing={1.5}>
            {data.inscricoes.map((i) => {
              const meta = STATUS_INSCRICAO_META[i.status];
              return (
                <Card key={i.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 1 }}>
                    <Stack>
                      <Typography sx={{ fontWeight: 600 }}>{MODALIDADE_LABELS[i.modalidade]} — {i.turmaNome ?? 'Fila de espera'}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {i.unidadeTerritorialNome} · Participação: {i.frequencia.percentualParticipacao}%
                      </Typography>
                    </Stack>
                    <Chip size="small" icon={meta.icon} label={meta.label} color={meta.color} />
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
            <EventAvailableIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Próximos Encontros</Typography>
          </Stack>
          <Stack spacing={1}>
            {data.proximosEncontros.slice(0, 10).map((e) => (
              <Typography key={e.id} variant="body2">
                {new Date(e.dataHoraInicioUtc).toLocaleString('pt-BR')} — {e.titulo}
              </Typography>
            ))}
            {data.proximosEncontros.length === 0 && <Typography variant="body2" color="text.secondary">Nenhum encontro agendado.</Typography>}
          </Stack>
        </CardContent>
      </Card>

      {data.celebracoes.length > 0 && (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
              <AutoStoriesIcon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Celebrações e Ritos</Typography>
            </Stack>
            <Stack spacing={1}>
              {data.celebracoes.map((c) => (
                <Typography key={c.id} variant="body2">
                  {new Date(c.dataHoraInicioUtc).toLocaleString('pt-BR')} — {TIPO_CELEBRACAO_LABELS[c.tipoCelebracao]}: {c.titulo}
                </Typography>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
};
