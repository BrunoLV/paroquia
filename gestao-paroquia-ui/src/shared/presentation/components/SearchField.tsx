import React, { useEffect, useRef, useState } from 'react';
import { Box, InputAdornment, TextField, type SxProps, type Theme } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import IconActionButton from './IconActionButton';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  sx?: SxProps<Theme>;
  /** Atraso do debounce antes de propagar onChange, em ms. Default: 300. */
  debounceMs?: number;
}

/**
 * Campo de busca canônico do sistema (DESIGN_SYSTEM.md §2).
 * Envolto em landmark `<search>`, usa `type="search"`, debounça `onChange` e oferece
 * limpeza imediata quando preenchido.
 */
const SearchField: React.FC<SearchFieldProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  sx,
  debounceMs = 300,
}) => {
  const [draft, setDraft] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (draft === valueRef.current) return;
    const timer = setTimeout(() => onChangeRef.current(draft), debounceMs);
    return () => clearTimeout(timer);
  }, [draft, debounceMs]);

  const handleClear = () => {
    setDraft('');
    onChangeRef.current('');
  };

  return (
    <Box role="search" sx={{ maxWidth: 400, ...sx }}>
      <TextField
        fullWidth
        size="small"
        type="search"
        placeholder={placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        slotProps={{
          htmlInput: {
            'aria-label': ariaLabel ?? placeholder ?? 'Pesquisar',
            autoComplete: 'off',
          },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            endAdornment: draft ? (
              <InputAdornment position="end">
                <IconActionButton
                  title="Limpar pesquisa"
                  ariaLabel="Limpar pesquisa"
                  icon={<ClearIcon fontSize="small" />}
                  size="small"
                  color="inherit"
                  onClick={handleClear}
                  sx={{ border: 0, p: 0.25 }}
                />
              </InputAdornment>
            ) : null,
          },
        }}
      />
    </Box>
  );
};

export default SearchField;
