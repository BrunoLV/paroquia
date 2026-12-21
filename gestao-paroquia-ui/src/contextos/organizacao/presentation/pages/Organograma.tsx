import React, { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Container,
  Grid,
  Skeleton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ChurchIcon from '@mui/icons-material/Church';
import GridViewIcon from '@mui/icons-material/GridView';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CruzPastoralIcon from '@/shared/presentation/components/icons/CruzPastoralIcon';
import OrganizationChart from '@dabeng/react-orgchart';
import '@dabeng/react-orgchart/dist/ChartContainer.css';
import { getOrganograma } from '@/contextos/organizacao/infrastructure/http/organizacoes';
import type { OrganogramaNode } from '@/shared/domain/types/types';
import { ExportFormat, useOrganogramaExport } from '@/contextos/organizacao/presentation/hooks/useOrganogramaExport';
import { OrganogramaExportButton } from '@/contextos/organizacao/presentation/components/organograma/OrganogramaExportButton';
import { OrganogramaNodeCard } from '@/contextos/organizacao/presentation/components/organograma/OrganogramaNodeCard';
import {
  collectNodesBySubtypes,
  resolveOrganizationChartComponent,
  transformToOrgchartData,
} from '@/contextos/organizacao/presentation/components/organograma/organogramaHelpers';
import PageHeader from '@/shared/presentation/components/PageHeader';
import ActionButton from '@/shared/presentation/components/ActionButton';
import IconActionButton from '@/shared/presentation/components/IconActionButton';

const OrgChartComponent = resolveOrganizationChartComponent(OrganizationChart);

const Organograma: React.FC = () => {
  const { data: organograma, isLoading, isError } = useQuery({
    queryKey: ['organograma'],
    queryFn: getOrganograma,
  });

  const [viewMode, setViewMode] = useState<'tree' | 'grid'>('tree');
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState<number>(1.0);

  const chartRef = useRef<HTMLDivElement>(null);
  const { isExporting, exportOrganograma, generateFilename } = useOrganogramaExport();

  const handleExport = async (format: ExportFormat) => {
    const filename = generateFilename(organograma?.label || 'paroquia', format);
    await exportOrganograma(chartRef, format, filename);
  };

  const toggleExpand = (id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const OrgchartNodeTemplate = ({ nodeData }: { nodeData: OrganogramaNode }) => (
    <OrganogramaNodeCard
      org={nodeData}
      isInsideTree
      isExpanded={expandedMap[nodeData.id] ?? false}
      onToggleExpand={toggleExpand}
    />
  );

  if (isLoading) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Skeleton variant="rectangular" height={100} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 4 }}><Skeleton variant="rectangular" height={300} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><Skeleton variant="rectangular" height={300} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><Skeleton variant="rectangular" height={300} /></Grid>
          </Grid>
        </Box>
      </Container>
    );
  }

  if (isError || !organograma) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">
          Erro ao carregar a estrutura do organograma. Por favor, tente novamente mais tarde.
        </Alert>
      </Container>
    );
  }

  const cleroOrgs = collectNodesBySubtypes(organograma, ['CLERO']);
  const matrizesOrgs = collectNodesBySubtypes(organograma, ['MATRIZ', 'COMUNIDADE']);
  const conselhoOrgs = collectNodesBySubtypes(organograma, ['CONSELHO', 'CONSELHO_ECONOMICO']);
  const pastoralOrgs = collectNodesBySubtypes(organograma, [
    'PASTORAL', 'MOVIMENTO', 'SERVICO_PAROQUIAL', 'MINISTERIO', 'LAICATO', 'OUTRO',
  ]);
  const cleroRootNode = organograma.subtype !== 'CLERO' && cleroOrgs.length > 0 ? cleroOrgs[0] : organograma;

  const gridSections = [
    { title: 'Clero Paroquial', icon: <CruzPastoralIcon />, nodes: cleroOrgs, mb: 6 },
    { title: 'Matriz e Comunidades', icon: <ChurchIcon />, nodes: matrizesOrgs, mb: 6 },
    { title: 'Conselhos Paroquiais', icon: <HistoryEduIcon />, nodes: conselhoOrgs, mb: 6 },
    { title: 'Pastorais e Movimentos', icon: <VolunteerActivismIcon />, nodes: pastoralOrgs, mb: 0 },
  ];

  return (
    <Box sx={{ mt: 3, mb: 4, px: { xs: 2, md: 4 } }}>
      <PageHeader
        icon={<AccountTreeIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
        title="Estrutura Organizacional"
        subtitle="Visualização completa da hierarquia e lideranças da paróquia."
        actions={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            {viewMode === 'tree' && (
              <OrganogramaExportButton onExport={handleExport} isExporting={isExporting} />
            )}
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, nextValue) => nextValue && setViewMode(nextValue)}
              size="small"
              sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}
            >
              <ToggleButton value="tree" aria-label="Visualização em Árvore">
                <AccountTreeIcon sx={{ mr: 1, fontSize: 18 }} />
                Árvore
              </ToggleButton>
              <ToggleButton value="grid" aria-label="Visualização em Grade">
                <GridViewIcon sx={{ mr: 1, fontSize: 18 }} />
                Grade
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        }
      />

      <Box sx={{ p: 1 }}>
        {viewMode === 'tree' ? (
          <Box>
            <Box className="no-export" sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  alignItems: 'center',
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  p: 0.5,
                }}
              >
                <IconActionButton
                  title="Diminuir Zoom"
                  icon={<ZoomOutIcon fontSize="small" />}
                  onClick={() => setZoom((prev) => Math.max(prev - 0.1, 0.5))}
                  disabled={zoom <= 0.5}
                  size="small"
                />
                <ActionButton
                  title="Resetar Zoom"
                  icon={<></>}
                  label={`${Math.round(zoom * 100)}%`}
                  variant="text"
                  onClick={() => setZoom(1.0)}
                  sx={{ color: 'primary.main', fontWeight: 700, fontSize: '0.75rem', px: 1, minWidth: 52 }}
                />
                <IconActionButton
                  title="Aumentar Zoom"
                  icon={<ZoomInIcon fontSize="small" />}
                  onClick={() => setZoom((prev) => Math.min(prev + 0.1, 1.5))}
                  disabled={zoom >= 1.5}
                  size="small"
                />
              </Stack>
            </Box>

            <Box sx={{ overflowX: 'auto', width: '100%', pb: 4 }}>
              <Box ref={chartRef} sx={{ width: 'max-content', minWidth: '100%', zoom, bgcolor: 'background.paper', p: 2 }}>
                <OrgChartComponent
                  datasource={transformToOrgchartData(cleroRootNode)}
                  NodeTemplate={OrgchartNodeTemplate}
                  pan={true}
                  zoom={false}
                  chartClass="paroquia-orgchart"
                />
              </Box>
            </Box>
          </Box>
        ) : (
          <>
            {gridSections
              .filter((section) => section.nodes.length > 0)
              .map((section) => (
                <Box key={section.title} sx={{ mb: section.mb }}>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, color: 'primary.main', mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    {section.icon} {section.title}
                  </Typography>
                  <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
                    {section.nodes.map((org) => (
                      <Grid key={org.id} size={{ xs: 12, sm: 6, md: 4 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                        <OrganogramaNodeCard
                          org={org}
                          isExpanded={expandedMap[org.id] ?? false}
                          onToggleExpand={toggleExpand}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ))}
          </>
        )}
      </Box>
    </Box>
  );
};

export default Organograma;
