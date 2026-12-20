import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import BlockIcon from '@mui/icons-material/Block';
import Diversity3Icon from '@mui/icons-material/Diversity3';
import FamilyRestroomIcon from '@mui/icons-material/FamilyRestroom';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { Fiel } from '@/shared/domain/types/types';
import {
  RelacionamentoFamiliar,
  TipoRelacionamentoFamiliar,
} from '@/contextos/fiel/infrastructure/http/familiares';
import { TIPO_RELACAO_LABELS } from './fielConstants';

interface FielFamiliaSectionProps {
  fielId: string;
  familiares: RelacionamentoFamiliar[];
  fieisDisponiveis: Fiel[];
  isVinculoPending?: boolean;
  onVincularFamiliar: (destinoId: string, tipo: TipoRelacionamentoFamiliar) => void;
  onRemoverFamiliar: (id: string) => void;
}

/** Card independente de gestão de vínculos familiares exibido no modo de edição do fiel. */
export const FielFamiliaSection: React.FC<FielFamiliaSectionProps> = ({
  fielId,
  familiares,
  fieisDisponiveis,
  isVinculoPending,
  onVincularFamiliar,
  onRemoverFamiliar,
}) => {
  const [destino, setDestino] = useState('');
  const [tipo, setTipo] = useState<TipoRelacionamentoFamiliar>('CONJUGE');

  const handleVincular = () => {
    if (!destino) return;
    onVincularFamiliar(destino, tipo);
    setDestino('');
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
          <FamilyRestroomIcon color="primary" fontSize="small" />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Família
          </Typography>
        </Stack>

        {familiares.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Nenhum vínculo familiar registrado.
          </Typography>
        ) : (
          <Grid container spacing={2} sx={{ mb: 2 }}>
            {familiares.map((r) => (
              <Grid size={{ xs: 12, sm: 6 }} key={r.id}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Diversity3Icon fontSize="small" color="action" />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {r.nome}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Chip
                      size="small"
                      label={TIPO_RELACAO_LABELS[r.relacao] ?? r.relacao}
                      variant="outlined"
                    />
                    <ActionButton
                      size="small"
                      color="error"
                      title="Inativar vínculo"
                      icon={<BlockIcon />}
                      onClick={() => onRemoverFamiliar(r.id)}
                    />
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}

        <Divider sx={{ my: 1.5 }} />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mb: 1, display: 'block', fontWeight: 600 }}
        >
          Adicionar vínculo familiar
        </Typography>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 5 }}>
            <SearchableSelect
              fullWidth
              size="small"
              label="Fiel relacionado"
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
            >
              {fieisDisponiveis
                .filter((f) => (f.fielId ?? f.id) !== fielId)
                .map((f) => (
                  <MenuItem key={f.fielId ?? f.id} value={f.fielId ?? f.id}>
                    {f.nome}
                  </MenuItem>
                ))}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchableSelect
              fullWidth
              size="small"
              label="Relação"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoRelacionamentoFamiliar)}
            >
              <MenuItem value="CONJUGE">Cônjuge</MenuItem>
              <MenuItem value="GENITOR">Genitor(a)</MenuItem>
              <MenuItem value="FILHO">Filho(a)</MenuItem>
              <MenuItem value="IRMAO">Irmão(ã)</MenuItem>
              <MenuItem value="OUTRO">Outro</MenuItem>
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <ActionButton
              fullWidth
              color="primary"
              title="Vincular"
              icon={<AddIcon />}
              disabled={!destino || isVinculoPending}
              onClick={handleVincular}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
