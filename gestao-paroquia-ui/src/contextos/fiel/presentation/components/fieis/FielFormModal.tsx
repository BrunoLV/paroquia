import React from 'react';
import { Controller } from 'react-hook-form';
import {
  Alert,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import ChurchIcon from '@mui/icons-material/Church';
import CloseIcon from '@mui/icons-material/Close';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import SaveIcon from '@mui/icons-material/Save';
import SecurityIcon from '@mui/icons-material/Security';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import {
  CreateFielPayload,
  Fiel,
  Organizacao,
  UpdateFielPayload,
} from '@/shared/domain/types/types';
import {
  RelacionamentoFamiliar,
  TipoRelacionamentoFamiliar,
} from '@/contextos/fiel/infrastructure/http/familiares';
import {
  formatCep,
  formatCpf,
  formatDocumentoEstrangeiro,
  formatPhone,
  formatRg,
} from '@/shared/utils/masks';
import { FielFormInput } from '@/contextos/fiel/presentation/schemas/fielSchema';
import { PAISES_ORIGEM } from './fielConstants';
import { FielFamiliaSection } from './FielFamiliaSection';
import { useFielForm } from './useFielForm';

interface FielFormModalProps {
  open: boolean;
  fiel?: Fiel | null;
  unidades: Organizacao[];
  familiares?: RelacionamentoFamiliar[];
  fieisDisponiveis?: Fiel[];
  isPending?: boolean;
  isVinculoPending?: boolean;
  onClose: () => void;
  onSave: (payload: CreateFielPayload | UpdateFielPayload) => void;
  onVincularFamiliar?: (destinoId: string, tipo: TipoRelacionamentoFamiliar) => void;
  onRemoverFamiliar?: (id: string) => void;
}

/**
 * Modal unificado de cadastro e edição cadastral do fiel paroquial.
 * Reaproveita validação Zod (`fielFormSchema`), dados civis, contato, endereço,
 * comunidade e consentimento LGPD (Art. 14). Em edição, inclui gestão de vínculos familiares.
 */
export const FielFormModal: React.FC<FielFormModalProps> = ({
  open,
  fiel = null,
  unidades,
  familiares = [],
  fieisDisponiveis = [],
  isPending,
  isVinculoPending,
  onClose,
  onSave,
  onVincularFamiliar,
  onRemoverFamiliar,
}) => {
  const isEdicao = Boolean(fiel);
  const {
    form: {
      control,
      register,
      handleSubmit,
      setValue,
      formState: { errors },
    },
    loadingCep,
    numeroInputRef,
    handleCepLookup,
    handleClose,
    tipoDocumentoEstrangeiro,
    estrangeiro,
    isMenor,
  } = useFielForm({ open, fiel, onClose });

  const onSubmit = (data: FielFormInput) => {
    onSave(data as CreateFielPayload | UpdateFielPayload);
  };

  const fielId = fiel?.fielId ?? fiel?.id;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>{isEdicao ? 'Editar fiel' : 'Novo fiel'}</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <BadgeIcon color="primary" fontSize="small" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      Dados civis
                    </Typography>
                  </Stack>
                  {fiel && (
                    <Chip
                      size="small"
                      label={(fiel.isAtivo ?? fiel.ativo) ? 'Ativo' : 'Inativo'}
                      color={(fiel.isAtivo ?? fiel.ativo) ? 'success' : 'default'}
                      variant="outlined"
                    />
                  )}
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      size="small"
                      label="Nome completo"
                      error={Boolean(errors.nome)}
                      helperText={errors.nome?.message}
                      {...register('nome')}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 3 }}>
                    <Controller
                      name="sexo"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect required fullWidth size="small" label="Sexo" {...field}>
                          <MenuItem value="MASCULINO">Masculino</MenuItem>
                          <MenuItem value="FEMININO">Feminino</MenuItem>
                          <MenuItem value="NAO_INFORMADO">Não informado</MenuItem>
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 3 }}>
                    <TextField
                      required
                      fullWidth
                      size="small"
                      type="date"
                      label="Nascimento"
                      slotProps={{ inputLabel: { shrink: true } }}
                      error={Boolean(errors.dataNascimento)}
                      helperText={errors.dataNascimento?.message}
                      {...register('dataNascimento')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller
                      name="paisOrigem"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          required
                          fullWidth
                          size="small"
                          label="País de origem"
                          {...field}
                          onChange={(e) => {
                            const novoPais = e.target.value;
                            field.onChange(novoPais);
                            if (novoPais === 'BRA') {
                              setValue('tipoDocumentoEstrangeiro', undefined);
                              setValue('numeroDocumentoEstrangeiro', '');
                            } else {
                              setValue('cpf', '');
                              setValue('rg', '');
                            }
                          }}
                        >
                          {PAISES_ORIGEM.map((pais) => (
                            <MenuItem key={pais.codigo} value={pais.codigo}>
                              {pais.nome}
                            </MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  {estrangeiro ? (
                    <>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="tipoDocumentoEstrangeiro"
                          control={control}
                          render={({ field }) => (
                            <SearchableSelect
                              required
                              fullWidth
                              size="small"
                              label="Documento estrangeiro"
                              error={Boolean(errors.tipoDocumentoEstrangeiro)}
                              helperText={errors.tipoDocumentoEstrangeiro?.message}
                              {...field}
                              value={field.value ?? ''}
                            >
                              <MenuItem value="RNE_RNM">RNE / RNM</MenuItem>
                              <MenuItem value="PASSAPORTE">Passaporte</MenuItem>
                            </SearchableSelect>
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="numeroDocumentoEstrangeiro"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              required
                              fullWidth
                              size="small"
                              label="Número do documento"
                              placeholder={
                                tipoDocumentoEstrangeiro === 'RNE_RNM'
                                  ? 'A000000-A'
                                  : 'Número do passaporte'
                              }
                              error={Boolean(errors.numeroDocumentoEstrangeiro)}
                              helperText={errors.numeroDocumentoEstrangeiro?.message}
                              {...field}
                              onChange={(e) =>
                                field.onChange(
                                  formatDocumentoEstrangeiro(
                                    tipoDocumentoEstrangeiro,
                                    e.target.value,
                                  ),
                                )
                              }
                            />
                          )}
                        />
                      </Grid>
                    </>
                  ) : (
                    <>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="cpf"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              required
                              fullWidth
                              size="small"
                              label="CPF"
                              placeholder="000.000.000-00"
                              helperText={
                                errors.cpf?.message ??
                                (isEdicao ? undefined : 'Informe os 11 dígitos.')
                              }
                              error={Boolean(errors.cpf)}
                              {...field}
                              onChange={(e) => field.onChange(formatCpf(e.target.value))}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="rg"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              fullWidth
                              size="small"
                              label="RG"
                              placeholder="00.000.000-0"
                              {...field}
                              onChange={(e) => field.onChange(formatRg(e.target.value))}
                            />
                          )}
                        />
                      </Grid>
                    </>
                  )}
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <ContactMailIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Contato e endereço
                  </Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      required
                      fullWidth
                      size="small"
                      type="email"
                      label="E-mail"
                      autoComplete="email"
                      error={Boolean(errors.email)}
                      helperText={errors.email?.message}
                      {...register('email')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller
                      name="celular"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          required
                          fullWidth
                          size="small"
                          label="Celular"
                          placeholder="(00) 00000-0000"
                          autoComplete="tel"
                          slotProps={{ htmlInput: { inputMode: 'tel' } }}
                          error={Boolean(errors.celular)}
                          helperText={errors.celular?.message}
                          {...field}
                          onChange={(e) => field.onChange(formatPhone(e.target.value))}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller
                      name="telefoneFixo"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          fullWidth
                          size="small"
                          label="Telefone fixo"
                          placeholder="(00) 0000-0000"
                          autoComplete="tel"
                          slotProps={{ htmlInput: { inputMode: 'tel' } }}
                          {...field}
                          onChange={(e) => field.onChange(formatPhone(e.target.value))}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name="isWhatsapp"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              size="small"
                              checked={field.value ?? true}
                              onChange={(e) => field.onChange(e.target.checked)}
                            />
                          }
                          label="Este celular possui WhatsApp"
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Divider sx={{ my: 0.5 }} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller
                      name="endereco.cep"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          label="CEP"
                          placeholder="00000-000"
                          autoComplete="postal-code"
                          fullWidth
                          size="small"
                          required
                          error={Boolean(errors.endereco?.cep)}
                          helperText={errors.endereco?.cep?.message}
                          onChange={(e) => {
                            const formatted = formatCep(e.target.value);
                            field.onChange(formatted);
                            handleCepLookup(formatted);
                          }}
                          slotProps={{
                            htmlInput: { inputMode: 'numeric' },
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                            input: {
                              endAdornment: loadingCep ? (
                                <InputAdornment position="end">
                                  <CircularProgress size={20} />
                                </InputAdornment>
                              ) : null,
                            },
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <Controller
                      name="endereco.logradouro"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          label="Logradouro"
                          placeholder="Rua, Avenida, Praça..."
                          autoComplete="street-address"
                          required
                          fullWidth
                          size="small"
                          error={Boolean(errors.endereco?.logradouro)}
                          helperText={errors.endereco?.logradouro?.message}
                          slotProps={{
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Controller
                      name="endereco.numero"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          inputRef={(element) => {
                            field.ref(element);
                            numeroInputRef.current = element;
                          }}
                          label="Número"
                          placeholder="123"
                          fullWidth
                          size="small"
                          error={Boolean(errors.endereco?.numero)}
                          helperText={errors.endereco?.numero?.message}
                          slotProps={{
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 9 }}>
                    <Controller
                      name="endereco.complemento"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          label="Complemento"
                          placeholder="Bloco, sala, fundos..."
                          fullWidth
                          size="small"
                          error={Boolean(errors.endereco?.complemento)}
                          helperText={errors.endereco?.complemento?.message}
                          slotProps={{
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <Controller
                      name="endereco.bairro"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          label="Bairro"
                          required
                          fullWidth
                          size="small"
                          error={Boolean(errors.endereco?.bairro)}
                          helperText={errors.endereco?.bairro?.message}
                          slotProps={{
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <Controller
                      name="endereco.cidade"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          label="Cidade"
                          required
                          fullWidth
                          size="small"
                          error={Boolean(errors.endereco?.cidade)}
                          helperText={errors.endereco?.cidade?.message}
                          slotProps={{
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }}>
                    <Controller
                      name="endereco.uf"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ''}
                          label="UF"
                          placeholder="SP"
                          required
                          fullWidth
                          size="small"
                          error={Boolean(errors.endereco?.uf || errors.endereco?.estado)}
                          helperText={
                            errors.endereco?.uf?.message || errors.endereco?.estado?.message
                          }
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            field.onChange(val);
                            setValue('endereco.estado', val);
                          }}
                          slotProps={{
                            inputLabel: { shrink: Boolean(field.value) || undefined },
                            htmlInput: { maxLength: 2 },
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <ChurchIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Comunidade e vínculos pastorais
                  </Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name="unidadeTerritorialId"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          required
                          fullWidth
                          size="small"
                          label="Igreja que frequenta"
                          error={Boolean(errors.unidadeTerritorialId)}
                          helperText={errors.unidadeTerritorialId?.message}
                          {...field}
                        >
                          {unidades
                            .filter((u) => u.tipo === 'MATRIZ' || u.tipo === 'COMUNIDADE')
                            .map((u) => (
                              <MenuItem key={u.id} value={u.id}>
                                {u.nome}
                              </MenuItem>
                            ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Controller
                        name="isDizimista"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={field.value ?? false}
                                onChange={(e) => field.onChange(e.target.checked)}
                              />
                            }
                            label="Dizimista"
                          />
                        )}
                      />
                      <Controller
                        name="permitirDivulgacaoAniversario"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={field.value ?? false}
                                onChange={(e) => field.onChange(e.target.checked)}
                              />
                            }
                            label="Autoriza divulgar somente dia e mês do aniversário"
                          />
                        )}
                      />
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <SecurityIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Privacidade e consentimento (LGPD)
                  </Typography>
                </Stack>
                <Stack spacing={1.5}>
                  {isMenor && (
                    <>
                      <Alert severity="info" sx={{ mb: 1 }}>
                        <strong>Salvaguarda de Menores (Art. 14, § 1º da LGPD)</strong>
                        <br />
                        O titular é menor de 18 anos. O consentimento deve ser outorgado por pelo
                        menos um dos pais ou pelo responsável legal.
                      </Alert>
                      <Grid container spacing={2} sx={{ mb: 1 }}>
                        <Grid size={{ xs: 12, sm: 7 }}>
                          <Controller
                            name="responsavelMenorNome"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                value={field.value ?? ''}
                                required
                                fullWidth
                                size="small"
                                label="Nome do responsável legal"
                                placeholder="Nome completo do pai, mãe ou tutor"
                                error={Boolean(errors.responsavelMenorNome)}
                                helperText={errors.responsavelMenorNome?.message}
                              />
                            )}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 5 }}>
                          <Controller
                            name="responsavelMenorCpf"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                value={field.value ?? ''}
                                required
                                fullWidth
                                size="small"
                                label="CPF do responsável legal"
                                placeholder="000.000.000-00"
                                onChange={(e) => field.onChange(formatCpf(e.target.value))}
                                error={Boolean(errors.responsavelMenorCpf)}
                                helperText={errors.responsavelMenorCpf?.message}
                              />
                            )}
                          />
                        </Grid>
                      </Grid>
                    </>
                  )}
                  <Controller
                    name="termoConsentimentoAceito"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={Boolean(field.value)}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                        }
                        label={
                          isMenor
                            ? 'Na qualidade de responsável legal, declaro ciência e autorizo o tratamento de dados pessoais do menor conforme o Termo Geral de Privacidade da Paróquia'
                            : 'Declaro ciência e concordância com o Termo Geral de Privacidade e Tratamento de Dados da Paróquia'
                        }
                      />
                    )}
                  />
                  <Controller
                    name="usoImagemAutorizado"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={Boolean(field.value)}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                        }
                        label="Autorizo o uso de imagem e voz em registros fotográficos e transmissões de atividades pastorais"
                      />
                    )}
                  />
                </Stack>
              </CardContent>
            </Card>

            {isEdicao && fielId && onVincularFamiliar && onRemoverFamiliar && (
              <FielFamiliaSection
                fielId={fielId}
                familiares={familiares}
                fieisDisponiveis={fieisDisponiveis}
                isVinculoPending={isVinculoPending}
                onVincularFamiliar={onVincularFamiliar}
                onRemoverFamiliar={onRemoverFamiliar}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            onClick={handleClose}
            color="secondary"
          />
          <ActionButton
            type="submit"
            title={isEdicao ? 'Salvar alterações' : 'Salvar'}
            icon={<SaveIcon />}
            color="primary"
            disabled={isPending}
          />
        </DialogActions>
      </form>
    </Dialog>
  );
};
