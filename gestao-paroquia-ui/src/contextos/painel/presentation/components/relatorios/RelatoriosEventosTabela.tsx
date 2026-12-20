import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';
import {
  Box,
  Card,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import type { WeeklyEvent } from '@/shared/domain/types/types';

interface RelatoriosEventosTabelaProps {
  eventos: WeeklyEvent[];
  isFiltered: boolean;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
}

/** Tabela paginada de atividades recentes e eventos do período em relatórios. */
export const RelatoriosEventosTabela = ({
  eventos,
  isFiltered,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}: RelatoriosEventosTabelaProps) => (
  <Card elevation={0} sx={{ mt: 4, p: 3, border: '1px solid', borderColor: 'divider' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <AssessmentIcon sx={{ color: 'primary.main' }} />
      <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
        Atividades Recentes & Eventos {isFiltered ? 'no Período' : 'da Semana'}
      </Typography>
    </Box>

    {eventos.length > 0 ? (
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <Table size="small">
          <TableHead sx={{ backgroundColor: 'action.hover' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Título do Evento</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Organização</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Local</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Data / Horário</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {eventos
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((ev, idx) => (
                <TableRow key={`${ev.titulo}-${idx}`} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{ev.titulo}</TableCell>
                  <TableCell>{ev.organizacaoNome || '-'}</TableCell>
                  <TableCell>{ev.localNome || '-'}</TableCell>
                  <TableCell>
                    {new Date(ev.inicio).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
          <SearchableTablePagination
            colSpan={4}
            rowsPerPageOptions={[5, 10, 25]}
            count={eventos.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => onPageChange(newPage)}
            onRowsPerPageChange={(e) => {
              onRowsPerPageChange(parseInt(e.target.value, 10));
              onPageChange(0);
            }}
            labelRowsPerPage="Linhas por página:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
            }
          />
        </Table>
      </TableContainer>
    ) : (
      <Box sx={{ py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
        <EventIcon sx={{ fontSize: 36, color: 'action.disabled' }} />
        <Typography variant="body2" color="text.secondary">
          Nenhum evento encontrado no período selecionado.
        </Typography>
      </Box>
    )}
  </Card>
);
