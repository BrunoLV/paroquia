import React from 'react';
import {
  Alert,
  Box,
  Container,
  Paper,
  Typography,
  Divider,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { useConfiguracaoParoquia } from '@/contextos/governanca/presentation/hooks/useConfiguracaoParoquia';

const PoliticaPrivacidadePage: React.FC = () => {
  const navigate = useNavigate();
  const { configuracao } = useConfiguracaoParoquia();

  const paroquiaNome = configuracao?.nome || 'Paróquia Nossa Senhora de Fátima';
  const dioceseNome = configuracao?.diocese || 'Diocese de Presidente Prudente';
  const dpoNome = configuracao?.dpoNome || 'Pe. Administrador / DPO Paroquial';
  const dpoEmail = configuracao?.dpoEmail || 'privacidade@nsfatima.org.br';
  const dpoTelefone = configuracao?.dpoTelefone || '(18) 3221-0000';

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <ShieldIcon color="primary" sx={{ fontSize: 40, mr: 2 }} />
          <Box>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 'bold' }}>
              Política de Privacidade e Proteção de Dados
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {paroquiaNome} • {dioceseNome} • Versão 1.1 (Atualizada em Dezembro/2026)
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* 1. Apresentação e Encarregado */}
        <Card variant="outlined" sx={{ mb: 3, borderRadius: 2, bgcolor: 'action.hover' }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }} gutterBottom>
              1. Identificação do Controlador e do Encarregado (DPO - Art. 41)
            </Typography>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              A <strong>{paroquiaNome}</strong>, parte integrante da <strong>{dioceseNome}</strong>, no papel de
              Controladora de dados pessoais, reafirma seu compromisso com a privacidade, a dignidade da pessoa humana e
              o cumprimento estrito da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 - LGPD), harmonizada
              com a disciplina interna do Código de Direito Canônico (Cân. 535).
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 1 }}>
              <Chip label={`Encarregado: ${dpoNome}`} variant="outlined" color="primary" size="small" />
              <Chip label={`E-mail: ${dpoEmail}`} variant="outlined" color="primary" size="small" />
              <Chip label={`Telefone: ${dpoTelefone}`} variant="outlined" color="primary" size="small" />
            </Box>
          </CardContent>
        </Card>

        {/* 2. Finalidades e Bases Legais */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
          2. Finalidades do Tratamento e Bases Legais (Arts. 5º II, 7º, 11 e 14)
        </Typography>
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          Os dados pessoais coletados pela Paróquia — que podem revelar convicção religiosa e filiação eclesial
          (dados pessoais sensíveis conforme o Art. 5º, II da LGPD) — são tratados com base em hipóteses legais
          compatíveis com sua natureza sensível:
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3, mb: 2 }}>
          <li>
            <strong>Assentos e Administração Sacramental (Batismo, Crisma, Matrimônio, Ordem):</strong> Consentimento
            específico do titular ou responsável legal (Art. 11, I e Art. 14, § 1º da LGPD), garantia constitucional de
            liberdade religiosa e de organização eclesial (CF, Art. 5º, VI) e conservação histórico-documental (Art. 16,
            I da LGPD e Cân. 535 do CIC).
          </li>
          <li>
            <strong>Pastoral do Dízimo e Doações Comunitárias:</strong> Consentimento específico e destacado do titular
            (Art. 11, I da LGPD) para adesão pastoral e obrigação legal/fiscal contábil para preservação dos registros de
            comprovação financeira (Art. 7º, II e Art. 16, I da LGPD). O legítimo interesse (Art. 7º, IX) não é
            utilizado como base legal para dados religiosos sensíveis.
          </li>
          <li>
            <strong>Catequese e Formação Cristã da Infância e Juventude:</strong> Consentimento específico e em
            destaque outorgado por pelo menos um dos pais ou responsável legal (Art. 14, § 1º da LGPD).
          </li>
          <li>
            <strong>Comunicação Pastoral, Imagem, Voz e Aniversários:</strong> Consentimento livre, granular e
            revogável do titular (Art. 7º, I e Art. 11, I da LGPD).
          </li>
        </Typography>

        {/* 3. Vedação Comercial e Uso Compartilhado */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
          3. Uso Compartilhado Eclesial e Vedação Comercial (Arts. 6º, 11, I e 18, VII)
        </Typography>
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          A Paróquia compartilha dados apenas quando estritamente necessário no âmbito eclesial e administrativo
          institucional, observando finalidade, adequação e necessidade (Art. 6º, I a III):
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3, mb: 2 }}>
          <li><strong>Mitra Diocesana e Cúria Diocesana:</strong> Para arquivos históricos, processos de habilitação matrimonial e registros de clérigos.</li>
          <li><strong>Tribunal Eclesiástico Diocesano:</strong> Para instrução de causas e processos canônicos específicos.</li>
          <li><strong>Meios de Pagamento e Instituições Financeiras:</strong> Exclusivamente quando necessário para registro ou liquidação de devoluções e doações voluntárias autorizadas.</li>
        </Typography>
        <Alert severity="info" sx={{ my: 2 }}>
          <strong>Vedação Comercial Absoluta:</strong> Com fundamento nos princípios da finalidade e necessidade
          (Art. 6º, I e III), no consentimento destacado (Art. 11, I) e no sigilo pastoral e institucional, é proibida a
          comercialização, aluguel, cessão onerosa ou compartilhamento de dados pessoais paroquiais com terceiros para
          marketing ou exploração econômica.
        </Alert>

        {/* 4. Prazos de Retenção e Eliminação */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
          4. Prazos de Retenção e Eliminação de Dados (Art. 9º, II e Arts. 15–16)
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3, mb: 2 }}>
          <li>
            <strong>Cadastros civis inativos (fiéis e clérigos):</strong> Mantidos por até <strong>2 anos</strong> após
            a inativação e, após esse prazo, anonimizados automaticamente (ou imediatamente mediante solicitação deferida
            ao DPO).
          </li>
          <li>
            <strong>Registros financeiros e devoluções de dízimo:</strong> Preservados por <strong>5 anos</strong> para
            cumprimento de obrigações fiscais, contábeis e de prestação de contas (Art. 16, I da LGPD e Cân. 1287 § 2º).
          </li>
          <li>
            <strong>Trilha imutável de consentimentos:</strong> A prova técnica do ato (versão, data e status) é
            preservada; dados pessoais acessórios (IP e identificação do responsável legal) são anonimizados ao término
            do tratamento.
          </li>
          <li>
            <strong>Assentos sacramentais:</strong> Conservação histórica perpétua nos livros paroquiais (Art. 16, I da
            LGPD e Cân. 535 do CIC).
          </li>
        </Typography>

        {/* 5. Direitos dos Titulares e Revogação */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
          5. Direitos dos Titulares e Revogação Facilitada (Arts. 8º, 18 e 20)
        </Typography>
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          O titular dos dados (ou seu responsável legal) tem direito, gratuitamente e a qualquer momento, a:
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3, mb: 2 }}>
          <li>Confirmação da existência de tratamento (Art. 18, I) e acesso aos dados (Art. 18, II).</li>
          <li>Correção de dados incompletos, inexatos ou desatualizados (Art. 18, III).</li>
          <li>Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade (Art. 18, IV).</li>
          <li>Portabilidade dos dados em formato eletrônico interoperável JSON (Art. 18, V).</li>
          <li>Eliminação dos dados pessoais tratados com consentimento, ressalvadas as hipóteses do Art. 16 (Art. 18, VI).</li>
          <li>Informação sobre entidades públicas e privadas com as quais houve uso compartilhado (Art. 18, VII).</li>
          <li>
            <strong>Informação sobre a possibilidade de não fornecer consentimento e suas consequências (Art. 18, VIII):</strong>{' '}
            o não fornecimento impede apenas o cadastro administrativo, o registro nominal de dízimo ou a divulgação
            comunitária opcional, sem qualquer restrição à participação livre nas celebrações e atos litúrgicos abertos.
          </li>
          <li>
            <strong>Revogação do consentimento (Art. 18, IX e Art. 8º, § 5º):</strong> exercível diretamente no Portal
            de Autoatendimento ou no painel Meu Perfil / Meu Dízimo, sem necessidade de justificativa.
          </li>
          <li>
            <strong>Direito de petição (Art. 18, § 2º):</strong> o titular pode peticionar perante a Autoridade Nacional
            de Proteção de Dados (ANPD) em relação aos seus dados.
          </li>
          <li>
            <strong>Decisões automatizadas (Art. 20):</strong> a Paróquia não realiza decisões exclusivamente
            automatizadas que produzam efeitos jurídicos ou canônicos sobre os titulares.
          </li>
        </Typography>
        <Typography variant="body2" sx={{ mb: 1.5, fontStyle: 'italic', color: 'text.secondary' }}>
          *Nota Canônica: Conforme o Art. 16, I da LGPD, os assentos dos livros sacramentais paroquiais possuem fé pública
          eclesiástica e valor histórico perpétuo, não sendo eliminados em razão da revogação de consentimentos de
          comunicação.
        </Typography>

        {/* 6. Cookies e Armazenamento Local */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
          6. Cookies e Armazenamento Local
        </Typography>
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          O sistema utiliza exclusivamente armazenamento estritamente necessário ao funcionamento e à segurança da sessão:
          o cookie de sessão autenticada (<code>JSESSIONID</code>, configurado com <code>HttpOnly</code> e{' '}
          <code>SameSite=Lax</code>) e preferências locais de interface no navegador (tema claro/escuro e estado da barra
          lateral). Não utilizamos cookies de publicidade, rastreamento ou analytics de terceiros.
        </Typography>

        {/* 7. Medidas de Segurança */}
        <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
          7. Segurança da Informação (Arts. 46 e 48)
        </Typography>
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          Adotamos medidas técnicas e administrativas rigorosas: criptografia forte em repouso (AES-256-GCM) para dados
          civis e sensíveis, índice cego HMAC-SHA256 para busca de CPF, sanitização de logs (PII Zero), auditoria de
          acesso e leitura de dados pessoais, isolamento estrito de perfis (inclusive vedando ao administrador técnico
          acesso a cadastros pastorais) e plano de comunicação de incidentes à ANPD conforme o Art. 48 e a Resolução
          CD/ANPD nº 15/2024 (comunicação inicial em 3 dias úteis e complementar em até 20 dias úteis).
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <ActionButton
            title="Voltar"
            icon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            variant="outlined"
          />
          <ActionButton
            title="Acessar Portal de Consentimento"
            icon={<ShieldIcon />}
            onClick={() => navigate('/portal/consentimento')}
          />
        </Box>
      </Paper>
    </Container>
  );
};

export default PoliticaPrivacidadePage;
