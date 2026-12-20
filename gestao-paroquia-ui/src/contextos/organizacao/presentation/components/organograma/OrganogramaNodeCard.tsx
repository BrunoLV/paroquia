import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Avatar, Box, Card, CardContent, Collapse, Typography, useTheme } from '@mui/material';
import ActionButton from '@/shared/presentation/components/ActionButton';
import type { OrganogramaNode } from '@/shared/domain/types/types';
import {
  equalsIgnoreCase,
  getOrgHeaderStyle,
  getRoleBadgeColor,
  getSubtypeLabel,
} from './organogramaHelpers';

interface OrganogramaNodeCardProps {
  org: OrganogramaNode;
  isInsideTree?: boolean;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
}

/** Cartão de nó organizacional (com membros expansíveis) usado nas visões Árvore e Grade. */
export const OrganogramaNodeCard = ({
  org,
  isInsideTree = false,
  isExpanded,
  onToggleExpand,
}: OrganogramaNodeCardProps) => {
  const theme = useTheme();
  const membros = org.orgChildren || org.children || [];
  const coord = org.responsavelNome;
  const vice = org.viceResponsavelNome;
  const membrosOrdinarios = membros.filter(
    (m) =>
      m &&
      m.type === 'MEMBRO' &&
      !equalsIgnoreCase(m.label, coord) &&
      !equalsIgnoreCase(m.label, vice),
  );
  const headerStyle = getOrgHeaderStyle(theme, org.subtype);
  const HeaderIcon = headerStyle.icon;

  return (
    <Card
      sx={{
        height: '100%',
        minHeight: isInsideTree ? 190 : undefined,
        width: isInsideTree ? 260 : '100%',
        maxWidth: isInsideTree ? 260 : 550,
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          p: 1.5,
          bgcolor: headerStyle.bgcolor,
          borderBottom: `1px solid ${headerStyle.borderColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ textAlign: 'left' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: headerStyle.textColor }}>
            {org.label}
          </Typography>
          {getSubtypeLabel(org.subtype) !== org.label && (
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
              {getSubtypeLabel(org.subtype)}
            </Typography>
          )}
        </Box>
        <HeaderIcon sx={{ color: headerStyle.iconColor, opacity: 0.8, fontSize: 20 }} />
      </Box>

      <CardContent sx={{ flexGrow: 1, p: 1.5, display: 'flex', flexDirection: 'column', gap: 1, textAlign: 'left' }}>
        {coord && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}>
              {org.subtype === 'CLERO' ? 'Pároco' : 'Coordenador(a)'}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8rem' }}>
              {coord}
            </Typography>
          </Box>
        )}

        {vice && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}>
              {org.subtype === 'CLERO' ? 'Vigário / Padres' : 'Vice-Coordenador(a)'}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.8rem' }}>
              {vice}
            </Typography>
          </Box>
        )}

        {membrosOrdinarios.length > 0 && (
          <Box sx={{ mt: 'auto', pt: 0.5 }}>
            <ActionButton
              title={isExpanded ? 'Ocultar Membros' : 'Ver Membros'}
              icon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              size="small"
              variant="text"
              onClick={() => onToggleExpand(org.id)}
              sx={{ color: headerStyle.textColor }}
            />
            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
              <Box sx={{ mt: 1, pt: 1, borderTop: '1px dashed', borderColor: 'divider', display: 'flex', flexDirection: 'column' }}>
                {membrosOrdinarios.map((member) => {
                  const roleColor =
                    org.subtype === 'CONSELHO_ECONOMICO'
                      ? theme.palette.success.main
                      : getRoleBadgeColor(theme, member.subtype);
                  const initials = member.label
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase();
                  return (
                    <Card
                      key={member.id}
                      sx={{ mb: 1, width: '100%', maxWidth: 240, mx: 'auto', borderLeft: `4px solid ${roleColor}` }}
                    >
                      <CardContent sx={{ display: 'flex', alignItems: 'center', p: '8px 12px !important', gap: 1 }}>
                        <Avatar sx={{ width: 28, height: 28, bgcolor: roleColor, fontSize: '0.75rem', fontWeight: 'bold' }}>
                          {initials}
                        </Avatar>
                        <Box sx={{ minWidth: 0, textAlign: 'left' }}>
                          <Typography variant="body2" noWrap sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                            {member.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textTransform: 'capitalize', fontSize: '0.7rem' }}>
                            {member.subtype?.toLowerCase().replace('-', ' ')}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </Collapse>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
