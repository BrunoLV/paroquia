import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fiel } from '@/shared/domain/types/types';
import { fetchAddressByCep } from '@/shared/infrastructure/external/viaCep';
import { confirmDiscard } from '@/shared/utils/confirmDiscard';
import {
  calcularIdade,
  fielFormSchema,
  FielFormInput,
} from '@/contextos/fiel/presentation/schemas/fielSchema';
import { cadastroVazio, paraCadastro } from './fielConstants';

const formInputVazio = (): FielFormInput => {
  const cadastro = cadastroVazio();
  return { ...cadastro, endereco: {} } as FielFormInput;
};

const paraFormInput = (fiel: Fiel): FielFormInput => {
  const cadastro = paraCadastro(fiel);
  const endereco =
    typeof cadastro.endereco === 'object' && cadastro.endereco ? cadastro.endereco : {};
  return { ...cadastro, endereco } as FielFormInput;
};

interface UseFielFormOptions {
  open: boolean;
  fiel: Fiel | null;
  onClose: () => void;
}

/**
 * Centraliza estado, validação Zod, lookup de CEP e detecção de menoridade (Art. 14 LGPD)
 * para criação e edição cadastral do fiel.
 */
export function useFielForm({ open, fiel, onClose }: UseFielFormOptions) {
  const form = useForm<FielFormInput>({
    resolver: zodResolver(fielFormSchema),
    defaultValues: formInputVazio(),
  });

  const {
    reset,
    setValue,
    watch,
    formState: { isDirty },
  } = form;

  const [loadingCep, setLoadingCep] = useState(false);
  const numeroInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      reset(fiel ? paraFormInput(fiel) : formInputVazio());
    }
  }, [fiel, open, reset]);

  const handleCepLookup = async (rawCep: string) => {
    const cleanDigits = rawCep.replace(/\D/g, '');
    if (cleanDigits.length !== 8) return;

    setLoadingCep(true);
    try {
      const address = await fetchAddressByCep(cleanDigits);
      if (address) {
        const opts = { shouldValidate: true, shouldDirty: true, shouldTouch: true };
        setValue('endereco.logradouro', address.logradouro, opts);
        setValue('endereco.bairro', address.bairro, opts);
        setValue('endereco.cidade', address.cidade, opts);
        setValue('endereco.uf', address.uf, opts);
        setValue('endereco.estado', address.uf, opts);
        numeroInputRef.current?.focus();
      }
    } finally {
      setLoadingCep(false);
    }
  };

  const handleClose = () => confirmDiscard(isDirty, onClose);

  const paisOrigem = watch('paisOrigem');
  const tipoDocumentoEstrangeiro = watch('tipoDocumentoEstrangeiro');
  const dataNascimento = watch('dataNascimento');
  const estrangeiro = paisOrigem !== 'BRA';
  const idade = calcularIdade(dataNascimento);
  const isMenor = idade !== null && idade < 18;

  return {
    form,
    loadingCep,
    numeroInputRef,
    handleCepLookup,
    handleClose,
    tipoDocumentoEstrangeiro,
    estrangeiro,
    isMenor,
  };
}
