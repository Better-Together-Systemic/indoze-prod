// Termos de Uso e Política de Privacidade do INDOZE.
//
// ATENÇÃO: preencha os dados da empresa abaixo antes de publicar.
// Tudo o que estiver entre [colchetes] aparece assim na tela até ser preenchido.
// Este texto é uma base redigida para a plataforma; vale uma revisão jurídica.

export const EMPRESA = {
  marca: 'INDOZE',
  razaoSocial: '[RAZÃO SOCIAL DA BETTER TOGETHER SYSTEMIC]',
  cnpj: '[CNPJ]',
  endereco: '[ENDEREÇO COMPLETO]',
  email: '[E-MAIL DE CONTATO]',
  encarregado: '[NOME DO ENCARREGADO DE DADOS (DPO)]',
  emailEncarregado: 'dpo@bettertogethersystemic.com',
  foro: '[CIDADE/UF]',
  atualizadoEm: '15 de novembro de 2026',
}


/*
 * Formato: cada documento tem { titulo, subtitulo?, data?, secoes: [{ titulo, blocos }] }.
 * Um bloco é um parágrafo (texto), uma lista ({ lista: [...], numerada?: true }),
 * um subtítulo interno ({ subtitulo }) ou uma tabela ({ tabela: { cabecalho, linhas } }).
 * Um item de lista é um texto ou { texto, sub: [...] } (subitens).
 * Nos textos, **assim** vira negrito e *assim* vira itálico.
 */

export const TERMOS = {
  id: 'termos',
  titulo: 'Termos de Uso e Condições Gerais de Serviço',
  subtitulo: 'Plataforma INDOZE · Better Together Systemic',
  data: 'Data de vigência e última atualização: 15 de novembro de 2026',
  secoes: [
    {
      titulo: '1. IDENTIFICAÇÃO INSTITUCIONAL E ESCOPO',
      blocos: [
        'O ecossistema digital **INDOZE** é desenvolvido, gerido e de titularidade exclusiva da **Better Together Systemic** (doravante denominada "Better Together Systemic", "Empresa" ou "nós"). O presente instrumento estabelece os Termos de Uso e Condições Gerais aplicáveis a qualquer indivíduo ("Usuário" ou "você") que acesse, cadastre-se ou utilize as ferramentas, programas e ambientes digitais da plataforma.',
      ],
    },
    {
      titulo: '2. CONSENTIMENTO VINCULANTE E CAPACIDADE JURÍDICA',
      blocos: [
        'O acesso, navegação ou criação de conta na plataforma implica em **anuência expressa, irrevogável e plena** a estes Termos de Uso e à Política de Privacidade integrada.',
        { lista: [
          '**Capacidade Legal:** A plataforma é destinada e autorizada exclusivamente a pessoas naturais civilmente capazes, com idade igual ou superior a 18 (dezoito) anos completos.',
          'Caso discorde de qualquer disposição deste instrumento, o Usuário deverá cessar imediatamente o acesso e abster-se de utilizar qualquer funcionalidade do INDOZE.',
        ] },
      ],
    },
    {
      titulo: '3. NATUREZA DO SERVIÇO E NÃO SUBSTITUIÇÃO DE ATENDIMENTO DE SAÚDE (DISCLAIMER LEGAL)',
      blocos: [
        'O INDOZE constitui uma **plataforma digital voltada à facilitação da autoinvestigação, organização mental e desenvolvimento pessoal autônomo**, estruturada em um ciclo sequencial de 12 (doze) dias com suporte de ferramentas de software, incluindo a funcionalidade "Espelho da Mente" (tecnologia assistida por inteligência artificial) e eventuais espaços de alinhamento em grupo.',
        '**CLÁUSULA DE DELIMITAÇÃO E ISENÇÃO ABSOLUTA DE SAÚDE:**',
        { numerada: true, lista: [
          { texto: '**Não Substituição Médica ou Psicológica:** A metodologia, os conteúdos, as interações geradas por inteligência artificial e os memoriais da plataforma possuem caráter estritamente educacional, pedagógico e reflexivo. O INDOZE e a Better Together Systemic **NÃO REALIZAM e NÃO SUBSTITUEM**, sob hipótese alguma:', sub: [
            '**Ato médico, consulta psiquiátrica, acompanhamento psicoterapêutico ou serviços privativos de psicologia clínica;**',
            '**Diagnósticos, prognósticos, prescrições medicamentosas ou tratamentos de transtornos mentais, patologias ou desordens emocionais;**',
            '**Serviços de emergência, suporte a crises existenciais agudas, ideação suicida ou intervenções clínicas imediatas.**',
          ] },
          '**Dever de Assistência Especializada:** Em qualquer situação de sofrimento psíquico severo, diagnóstico de saúde mental prévio ou emergência, **o Usuário é o único responsável por buscar atendimento médico ou suporte profissional habilitado pelos respectivos conselhos de classe**. A Better Together Systemic isenta-se expressamente de qualquer responsabilidade pelo uso indevido da plataforma como sucedâneo ou substituto de tratamento de saúde.',
          '**Escopo da Tecnologia (Espelho da Mente):** A ferramenta atua exclusivamente como um sistema de processamento de linguagem natural e reflexão sistêmica para organização de pensamentos inseridos pelo próprio Usuário, não emitindo laudos, decisões automatizadas vinculantes ou pareceres clínicos de qualquer espécie.',
        ] },
      ],
    },
    {
      titulo: '4. CADASTRO, SEGURANÇA E RESPONSABILIDADE DA CONTA',
      blocos: [
        { numerada: true, lista: [
          '**Veracidade e Atualização:** O Usuário declara e garante que todas as informações cadastrais prestadas são completas, verídicas e atualizadas, assumindo responsabilidade exclusiva pela exatidão dos dados fornecidos.',
          '**Personalidade e Inalienabilidade:** A credencial de acesso (login e senha) é de natureza pessoal e intransferível. É expressamente vedado o compartilhamento, sublicenciamento, cessão, locação, rateio ou venda da conta a terceiros.',
          '**Guarda e Sigilo:** O Usuário é o único e integral responsável pela confidencialidade de sua senha e por quaisquer operações realizadas sob sua credencial de acesso.',
          '**Comunicação de Violação:** O Usuário compromete-se a notificar formal e imediatamente a Better Together Systemic a respeito de qualquer suspeita de invasão, quebra de segurança ou uso não autorizado de sua conta.',
        ] },
      ],
    },
    {
      titulo: '5. CONDIÇÕES COMERCIAIS, TRANSAÇÕES E DIREITO DE ARREPENDIMENTO',
      blocos: [
        { numerada: true, lista: [
          '**Processamento Seguro de Transações:** A aquisição do acesso à metodologia INDOZE é realizada via gateway parceiro homologado (InfinitePay). A Better Together Systemic não recebe, armazena ou processa dados sensíveis de cartões de crédito ou instrumentos bancários em seus servidores.',
          '**Liberação e Caráter Personalíssimo:** A disponibilização do ciclo de 12 dias ocorre de forma digital após a devida compensação e validação financeira pela instituição adquirente. A licença outorgada é estritamente individual e intransferível.',
          { texto: '**Direito Legal de Arrependimento:** Em conformidade com o artigo 49 da Lei Federal nº 8.078/1990 (Código de Defesa do Consumidor), o Usuário poderá manifestar a desistência do serviço no prazo improrrogável de até 7 (sete) dias corridos a contar da data de confirmação da contratação.', sub: [
            'O requerimento deve ser formalizado pelo canal oficial de suporte eletrônico.',
            'Exercido o arrependimento regular, o acesso à plataforma será revogado de forma automática e integral, sendo o estorno solicitado à operadora financeira nos prazos de liquidação vigentes.',
          ] },
        ] },
      ],
    },
    {
      titulo: '6. DINÂMICA DA METODOLOGIA, REGISTROS E LIMITAÇÃO TÉCNICA DE IA',
      blocos: [
        { numerada: true, lista: [
          '**Progressão Sequencial:** A metodologia INDOZE é estruturada em blocos pedagógicos cumulativos de 12 (doze) dias. A liberação de cada módulo é condicionada à conclusão efetiva da etapa imediatamente anterior, resguardando a integridade do processo de reflexão.',
          '**Inalterabilidade do Histórico:** Os registros textuais submetidos pelo Usuário consolidam-se como memorial histórico reflexivo, tornando-se imutáveis dentro da plataforma após o envio para assegurar a fidelidade da trajetória percorrida.',
          { texto: '**Operação e Limites da Ferramenta "Espelho da Mente":**', sub: [
            'A ferramenta utiliza tecnologia de modelos de inteligência artificial generativa para sintetizar e refletir as expressões fornecidas pelo próprio Usuário.',
            'O Usuário reconhece e aceita que sistemas de inteligência artificial operam sob lógica probabilística, podendo eventualmente produzir interpretações imprecisas ou inconsistentes.',
            'As devoluções geradas pelo Espelho da Mente não constituem aconselhamento psicológico, orientação profissional especializada, diretriz vinculante ou parecer técnico. O Usuário é o único responsável pelo exercício de discernimento sobre tais reflexões.',
          ] },
          '**Geração do Documento Final:** Concluídos os 12 dias, o Usuário poderá exportar "SUA REALIDADE INDOZE DIAS", documento compilado em PDF contendo seu percurso autoral e as interações realizadas ao longo do ciclo.',
        ] },
      ],
    },
    {
      titulo: '7. TITULARIDADE DE CONTEÚDO, PRIVACIDADE E HISTÓRIAS COMPARTILHADAS',
      blocos: [
        { numerada: true, lista: [
          '**Titularidade do Usuário:** O Usuário mantém todos os direitos autorais e morais sobre os relatos, sentimentos e textos de sua autoria inseridos na plataforma.',
          '**Licença Operacional:** Ao registrar suas reflexões, o Usuário outorga à Better Together Systemic uma licença restrita, gratuita e necessária exclusivamente para armazenar, processar e estruturar tais conteúdos com a finalidade estrita de operar a plataforma, acionar as rotas da IA (Espelho da Mente) e gerar o arquivo compilado final.',
          { texto: '**Publicação Comunitária ("Histórias"):**', sub: [
            'O relato de encerramento gerado no Dia 12 será disponibilizado na seção interna "Histórias", com visibilidade restrita aos membros devidamente cadastrados na plataforma, identificado unicamente pelo primeiro nome e pela inicial do sobrenome do Usuário.',
            '**Direito de Remoção (Opt-Out):** O Usuário pode solicitar ou realizar a exclusão de sua publicação da área comunitária a qualquer momento por meio das configurações do Dia 12 ou canal de suporte.',
          ] },
          '**Proteção de Dados Sensíveis e de Terceiros:** É terminantemente vedado o registro de informações sensíveis de terceiros (como nomes completos, diagnósticos clínicos de familiares, documentos civis ou dados bancários) nas caixas abertas de reflexão.',
        ] },
      ],
    },
    {
      titulo: '8. DIRETRIZES DE CONDUTA E SEGURANÇA OPERACIONAL',
      blocos: [
        'O Usuário compromete-se a utilizar o INDOZE com estrita observância da legislação vigente, da ética e da boa-fé objetiva, sendo expressamente proibido:',
        { numerada: true, lista: [
          'Submeter conteúdo ilícito, difamatório, calunioso, abusivo, discriminatório, incitador de violência, assédio ou que viole direitos de terceiros;',
          'Burlar mecanismos de autenticação, violar criptografias, realizar engenharia reversa, varreduras automatizadas (*scraping*) ou introduzir códigos maliciosos na infraestrutura da plataforma;',
          'Reproduzir, comercializar, clonar ou piratear a metodologia, layout, estrutura de prompts ou fluxos operacionais do ecossistema INDOZE;',
          'Utilizar a plataforma para captação de clientes, autopromoção não autorizada ou práticas de concorrência desleal.',
        ] },
        '*A violação de qualquer dessas disposições implicará no cancelamento imediato da conta, sem direito a reembolso, além das sanções cíveis e criminais cabíveis.*',
      ],
    },
    {
      titulo: '9. PROPRIEDADE INTELECTUAL E ATIVOS DE MARCA',
      blocos: [
        { numerada: true, lista: [
          '**Ativos Exclusivos:** A marca nominativa e mista INDOZE, a metodologia dos 12 dias, os textos institucionais, a arquitetura do "Espelho da Mente", os códigos-fonte, algoritmos de diagramação, interfaces visuais e demais ativos do ecossistema são de titularidade única e exclusiva da Better Together Systemic ou licenciados formalmente em favor desta, estando tutelados pelas Leis Federais nº 9.609/1998 (Software), nº 9.610/1998 (Direitos Autorais) e nº 9.279/1996 (Propriedade Industrial).',
          '**Escopo da Licença:** O acesso do Usuário limita-se a uma licença de software pessoal, revogável, não transferível e não exclusiva, concedida unicamente para fruição individual e intransferível do programa educacional.',
          '**Citações de Referência:** As eventuais menções a autores, estudos, escolas de pensamento ou obras de terceiros inseridas na metodologia têm propósito estritamente pedagógico e de fundamentação teórica, permanecendo os respectivos direitos resguardados a seus titulares originais.',
        ] },
      ],
    },
    {
      titulo: '10. LIMITAÇÃO DE RESPONSABILIDADE (O QUE NÃO É DE RESPONSABILIDADE DA EMPRESA)',
      blocos: [
        'A Better Together Systemic declara e o Usuário expressamente concorda que **NÃO É DE RESPONSABILIDADE DA EMPRESA**:',
        { numerada: true, lista: [
          '**Decisões Pessoais, Profissionais e Resultados Práticos:** A Empresa fornece unicamente ferramentas de reflexão, autoinvestigação e organização de pensamentos. Todas as condutas, escolhas de vida, iniciativas profissionais, investimentos financeiros, decisões familiares ou relacionais adotadas pelo Usuário a partir de sua participação no INDOZE são de sua exclusiva, autônoma e integral responsabilidade pessoal. A Empresa não garante desfechos fáticos, materiais ou financeiros específicos.',
          '**Devolutivas e Interpretações da Inteligência Artificial:** Por operar com modelos de linguagem probabilísticos, a Empresa não se responsabiliza por eventuais imprecisões, respostas literais ou percepções subjetivas geradas automaticamente pelo "Espelho da Mente", competindo unicamente ao Usuário avaliar com discernimento crítico os textos produzidos.',
          '**Saúde Clínica e Psiquiátrica:** A Empresa não se responsabiliza por qualquer dano, crise emocional ou agravamento de quadro clínico resultante da omissão do Usuário em procurar auxílio médico ou psicoterapêutico qualificado.',
          { texto: '**Instabilidades de Conexão e Fatores de Terceiros:** A Empresa emprega esforços alinhados às melhores práticas de segurança da informação, mas isenta-se de responsabilidade por perdas e danos decorrentes de:', sub: [
            'Falhas de conexão à internet, problemas técnicos nos aparelhos ou navegadores do Usuário;',
            'Quedas temporárias de servidores de hospedagem, manutenções programadas de sistema ou instabilidades em gateways de pagamento de terceiros.',
          ] },
          '**Preservação Legal:** Nenhuma disposição destes Termos limita ou exclui direitos inderrogáveis conferidos ao consumidor pelo ordenamento jurídico brasileiro.',
        ] },
      ],
    },
    {
      titulo: '11. SUSPENSÃO, RESCISÃO E ENCERRAMENTO DE CONTA',
      blocos: [
        { numerada: true, lista: [
          '**Rescisão a Pedido do Usuário:** O Usuário pode solicitar o encerramento voluntário de sua conta a qualquer momento por meio de requisição formal endereçada aos canais de suporte oficiais.',
          { texto: '**Rescisão por Descumprimento Contratual:** A Better Together Systemic reserva-se o direito de advertir, suspender temporariamente ou encerrar definitivamente a conta de qualquer Usuário que:', sub: [
            'Viole qualquer das cláusulas constantes deste instrumento ou da Política de Privacidade;',
            'Pratique condutas nocivas à comunidade, fraudes cadastrais ou tentativas de invasão técnica.',
          ] },
          'O encerramento motivado da conta em razão de infrações contratuais não ensejará devolução de valores pagos e não prejudicará a apuração de eventuais perdas e danos perante as instâncias judiciais competentes.',
        ] },
      ],
    },
    {
      titulo: '12. GESTÃO DE MUDANÇAS E ATUALIZAÇÕES DOS TERMOS',
      blocos: [
        { numerada: true, lista: [
          '**Direito de Revisão:** A Better Together Systemic poderá atualizar, aperfeiçoar ou modificar estes Termos de Uso a qualquer tempo, visando refletir melhorias no produto, adequações regulatórias ou novas exigências legais.',
          '**Publicidade e Notificação:** Modificações substanciais serão comunicadas mediante aviso destacado na própria plataforma ou envio de correspondência eletrônica cadastrada. A continuidade do uso do INDOZE após a vigência das alterações configurará aceitação tácita e integral dos novos termos.',
        ] },
      ],
    },
    {
      titulo: '13. LEGISLAÇÃO APLICÁVEL, RESOLUÇÃO DE CONTROVÉRSIAS E FORO',
      blocos: [
        { numerada: true, lista: [
          '**Regência Legal:** Este instrumento é integralmente interpretado e regido pelas leis vigentes na República Federativa do Brasil, em especial pelo Código Civil (Lei nº 10.406/2002), Marco Civil da Internet (Lei nº 12.965/2014), Lei Geral de Proteção de Dados Pessoais - LGPD (Lei nº 13.709/2018) e Código de Defesa do Consumidor (Lei nº 8.078/1990).',
          '**Foro de Eleição:** Para dirimir quaisquer litígios, conflitos ou controvérsias decorrentes destes Termos de Uso ou da utilização da plataforma, fica expressamente eleito o Foro da Comarca de São Paulo, Estado de São Paulo, com renúncia expressa a qualquer outro, por mais privilegiado que seja, ressalvadas as prerrogativas de foro legalmente conferidas a consumidores em território nacional.',
        ] },
      ],
    },
  ],
}

export const PRIVACIDADE = {
  id: 'privacidade',
  titulo: 'Política de Privacidade e Proteção de Dados Pessoais',
  subtitulo: 'Plataforma INDOZE · Better Together Systemic',
  data: 'Data de vigência e última atualização: 15 de novembro de 2026',
  secoes: [
    {
      titulo: '1. CONTROLADORA DOS DADOS E ESCOPO REGULATÓRIO',
      blocos: [
        'A **Better Together Systemic** figura como **Controladora** no tratamento dos seus dados pessoais no âmbito da plataforma digital **INDOZE**.',
        'O presente instrumento foi estruturado em estrita conformidade com a **Lei Geral de Proteção de Dados Pessoais (Lei Federal nº 13.709/2018 — LGPD)**, com o **Marco Civil da Internet (Lei Federal nº 12.965/2014)** e com as diretrizes da **Autoridade Nacional de Proteção de Dados (ANPD)**.',
        'Esta Política descreve, com transparência e rigor técnico:',
        { numerada: true, lista: [
          'Quais categorias de dados pessoais são coletadas;',
          'As respectivas finalidades e bases legais de tratamento;',
          'As medidas de segurança e subprocessadores envolvidos;',
          'Os mecanismos de exercício dos direitos do titular dos dados.',
        ] },
      ],
    },
    {
      titulo: '2. CATEGORIAS DE DADOS PESSOAIS COLETADOS',
      blocos: [
        { subtitulo: 'A. Dados Cadastrais e de Identificação Pessoal' },
        { lista: [
          '**Cadastro Direto:** Nome completo, endereço de correio eletrônico (e-mail), número de telefone/WhatsApp, perfil de rede social/Instagram (de fornecimento estritamente opcional) e forma de tratamento/pronome de preferência para personalização do atendimento.',
          '**Credenciais de Acesso e Senha:** As credenciais de acesso (senhas) são processadas por meio de algoritmos de dispersão criptográfica irreversível (*hashing* com *salt*) pelo nosso provedor especializado de autenticação. A Better Together Systemic e seus colaboradores **não possuem acesso, visualização ou custódia de senhas em texto puro**.',
          '**Autenticação Federada (Login Social Google):** Caso o Usuário opte pela integração com conta Google, coletamos unicamente o nome civil, endereço de e-mail e identificador único fornecidos pelo provedor terceiro, mediante autorização expressa do titular.',
        ] },
        { subtitulo: 'B. Dados do Ciclo Metodológico e Registros Reflexivos' },
        { lista: [
          '**Conteúdo Inserido pelo Usuário:** Registros textuais das investigações dos 12 dias, transcrições de autoinvestigação, escolhas de ações práticas de 24 horas, interações dialógicas com a inteligência artificial (Espelho da Mente), síntese final do Dia 12 e o documento compilado *"SUA REALIDADE INDOZE DIAS"*.',
          '**Tratamento de Dados de Saúde e Sensíveis (Autoavaliação e Autonomia):** O Usuário reconhece que eventuais menções a desconfortos físicos, estados anímicos ou vínculos sistêmicos decorrem de livre e voluntária inserção pessoal para fins exclusivos de autoconhecimento educacional. **Tais registros não configuram prontuário médico ou atendimento clínico**, sendo tratados sob estrita confidencialidade. É terminantemente vedada a utilização desses dados para criação de perfis comerciais, compartilhamento com planos de saúde ou comercialização com terceiros.',
        ] },
        { subtitulo: 'C. Dados Financeiros e de Transação' },
        { lista: [
          '**Gateway de Pagamento Homologado:** O processamento das transações é realizado de forma apartada e segura pela operadora financeira independente **InfinitePay**.',
          '**Isenção de Custódia:** A Better Together Systemic recebe exclusivamente o código de autorização e o status de liquidação do pagamento (aprovado/recusado). Não coletamos, não processamos e não armazenamos números de cartão de crédito, códigos de segurança (CVV) ou chaves bancárias.',
        ] },
        { subtitulo: 'D. Dados de Conexão, Dispositivo e Registros Obrigatórios (Logs)' },
        { lista: [
          '**Conformidade com o Marco Civil da Internet:** Em cumprimento à obrigação legal do Artigo 15 da Lei nº 12.965/2014, coletamos e armazenamos os registros de conexão à aplicação (endereço IP de origem, data, horário e fuso horário de acesso) em ambiente seguro e sob controle de acesso estrito.',
          '**Dados de Sessão e Armazenamento Local:** Identificadores temporários de sessão armazenados localmente no navegador do Usuário com a finalidade estrita de garantir autenticação contínua, prevenção a ataques de força bruta e estabilidade da interface gráfica.',
        ] },
      ],
    },
    {
      titulo: '3. TRATAMENTO DE DADOS PESSOAIS SENSÍVEIS (AUTONOMIA E FINALIDADE EXCLUSIVA)',
      blocos: [
        { numerada: true, lista: [
          '**Natureza Reflexiva e Livre Inserção:** Em virtude da metodologia de autoinvestigação e desenvolvimento pessoal do INDOZE, os relatos textuais livremente inseridos pelo Usuário podem, eventualmente, conter menções a dados de saúde física ou emocional, histórico relacional, convicções íntimas ou filosóficas.',
          '**Base Legal e Consentimento Específico:** Em estrita observância ao **Artigo 11, inciso I e inciso II, alínea "a", da Lei nº 13.709/2018 (LGPD)**, o tratamento de tais dados fundamenta-se no **consentimento específico, destacado e informado** manifestado pelo Usuário ao aceitar esta Política e submeter suas anotações no sistema.',
          { texto: '**Vedação de Destinação Secundária:** A Better Together Systemic compromete-se a utilizar tais registros com a **finalidade estrita e exclusiva** de viabilizar a experiência do ciclo de 12 dias, processar as devolutivas do Espelho da Mente e compilar "SUA REALIDADE INDOZE DIAS". É expressamente vedado:', sub: [
            'A comercialização, cessão ou compartilhamento desses dados com operadoras de planos de saúde, instituições financeiras, anunciantes ou terceiros;',
            'A utilização desse conteúdo para a criação de perfis comportamentais para direcionamento de anúncios (*profiling* comercial).',
          ] },
          '**Revogação do Consentimento:** O Usuário poderá, a qualquer momento e sem ônus, revogar seu consentimento por meio da solicitação de exclusão definitiva de sua conta nos canais oficiais de suporte, ressalvadas as hipóteses de guarda obrigatória previstas em lei.',
        ] },
      ],
    },
    {
      titulo: '4. FINALIDADES DO TRATAMENTO E MATRIZ DE BASES LEGAIS',
      blocos: [
        'A Better Together Systemic trata dados pessoais estritamente para propósitos legítimos e específicos, em conformidade com as bases legais previstas nos Artigos 7º e 11 da LGPD:',
        { tabela: {
          cabecalho: ['Categoria / Operação de Tratamento', 'Finalidade Específica', 'Base Legal Correspondente (LGPD)'],
          linhas: [
            ['**Gestão Cadastral e Acesso**', 'Criação, autenticação, suporte técnico e liberação dos módulos do ciclo de 12 dias.', 'Execução de Contrato (Art. 7º, V)'],
            ['**Processamento Reflexivo (IA)**', 'Geração das análises do Espelho da Mente, consolidação do histórico e exportação de *SUA REALIDADE INDOZE DIAS*.', 'Execução de Contrato (Art. 7º, V) c/c Consentimento Específico (Art. 11, I)'],
            ['**Liquidação Financeira**', 'Confirmação da transação e conciliação do status de pagamento junto ao gateway parceiro.', 'Execução de Contrato (Art. 7º, V)'],
            ['**Comunicação Operacional**', 'Envio de avisos de liberação de módulos, lembretes de ciclo e suporte direto via e-mail e WhatsApp.', 'Execução de Contrato (Art. 7º, V)'],
            ['**Segurança e Prevenção à Fraude**', 'Monitoramento de tentativas de invasão, integridade da rede e auditoria interna de logs.', 'Legítimo Interesse da Controladora (Art. 7º, IX)'],
            ['**Conformidade Regulatória**', 'Guarda de registros de conexão (Art. 15 do Marco Civil da Internet) e dados fiscais/tributários.', 'Cumprimento de Obrigação Legal (Art. 7º, II)'],
          ],
        } },
        '*Compromisso Institucional:* A Better Together Systemic não comercializa, não aluga e não compartilha dados de seus Usuários com redes de publicidade ou corretores de dados (*data brokers*).',
      ],
    },
    {
      titulo: '5. ARQUITETURA DE INTELIGÊNCIA ARTIFICIAL E SUBPROCESSAMENTO INTERNACIONAL',
      blocos: [
        { numerada: true, lista: [
          '**Infraestrutura e Modelo:** A funcionalidade "Espelho da Mente" opera por meio de integração via API corporativa segura com o provedor de tecnologia de inteligência artificial **Anthropic (família de modelos Claude)**, intermediada exclusivamente por servidores seguros sob custódia e controle da Better Together Systemic.',
          { texto: '**Garantia Contratual de Não Treinamento:** Em estrita observância aos termos comerciais e de governança corporativa firmados com o provedor tecnológico (*Enterprise/Commercial Terms*), os textos, reflexões e comandos submetidos pela plataforma:', sub: [
            '**NÃO são utilizados para treinar, retreinar ou aprimorar os modelos fundacionais de inteligência artificial de terceiros;**',
            'Trafegam por canais seguros e criptografados (protocolo TLS 1.3 de ponta a ponta), sendo processados sob regime de descarte e retenção temporária estrita apenas para entrega da resposta à API.',
          ] },
          '**Automatização e Sigilo (Sem Curadoria Humana):** As reflexões do Espelho da Mente são processadas de forma inteiramente automatizada por modelos algorítmicos. O conteúdo submetido **não passa por leitura, revisão ou curadoria humana prévia**, preservando a intimidade e a confidencialidade do percurso do Usuário.',
        ] },
      ],
    },
    {
      titulo: '6. COMPARTILHAMENTO DE DADOS E SUBPROCESSADORES ESSENCIAIS',
      blocos: [
        'A Better Together Systemic não comercializa, não cede e não compartilha dados pessoais para fins econômicos ou de publicidade direcionada. O compartilhamento de dados ocorre estritamente com **Subprocessadores e Provedores de Infraestrutura Homologados**, vinculados por obrigações contratuais de estrita confidencialidade e segurança da informação:',
        { numerada: true, lista: [
          { texto: '**Provedores de Infraestrutura Tecnológica:**', sub: [
            '**Supabase Inc.:** Infraestrutura de banco de dados relacional, criptografia de dados em repouso e gestão segura de autenticação de usuários;',
            '**Vercel Inc.:** Hospedagem em nuvem de alto desempenho, entrega de conteúdo (CDN) e execução das camadas de aplicação do site;',
            '**Anthropic PBC:** Processamento via API corporativa do modelo Claude para funcionamento do "Espelho da Mente", com cláusula expressa de não retenção para treinamento;',
            '**Cloud9 Capital Soluções Financeiras S.A. (InfinitePay):** Processamento financeiro e liquidação de pagamentos, recebendo unicamente os dados estritamente necessários para cobrança e emissão do comprovante (nome civil e e-mail);',
            '**Google LLC:** Autenticação federada e identificação cadastral básica, acionada unicamente se o Usuário optar voluntariamente pela funcionalidade "Entrar com Google".',
          ] },
          { texto: '**Visibilidade Comunitária Interna ("Histórias"):**', sub: [
            'Apenas a síntese reflexiva do Dia 12 ("A Sua História") será exibida na seção comunitária interna da plataforma, identificada publicamente de forma pseudonimizada (primeiro nome e inicial do sobrenome).',
            '**Segregação Estrita de Registros:** Os textos de autoinvestigação dos 12 dias, transcrições íntimas, respostas do Espelho da Mente e conversas privadas são mantidos sob sigilo absoluto e nunca são expostos a outros membros ou terceiros.',
          ] },
          { texto: '**Determinações Legais e Ordens Judiciais:**', sub: [
            'A Better Together Systemic poderá compartilhar registros de conexão ou dados cadastrais caso seja formalmente intimada por autoridade policial, judiciária ou regulatória competente, estritamente nos limites e termos da legislação aplicável (Marco Civil da Internet e Código de Processo Civil).',
          ] },
        ] },
      ],
    },
    {
      titulo: '7. TRANSFERÊNCIA INTERNACIONAL DE DADOS',
      blocos: [
        { numerada: true, lista: [
          '**Fundamento Legal:** Tendo em vista que determinados provedores de nuvem, banco de dados e inteligência artificial (tais como Vercel, Supabase e Anthropic) mantêm servidores e centros de dados situados prioritariamente nos Estados Unidos da América, o tratamento de dados pela plataforma INDOZE envolve a **transferência internacional de dados pessoais**.',
          '**Garantias de Salvaguarda:** Essa transferência é realizada com fundamento no **Artigo 33, incisos I, II e VIII, da Lei Federal nº 13.709/2018 (LGPD)**, com base em acordos de subprocessamento de dados (*Data Processing Agreements — DPAs*) que incorporam salvaguardas técnicas, criptografia de ponta a ponta e padrões internacionais de proteção equivalentes aos exigidos pela legislação brasileira.',
        ] },
      ],
    },
    {
      titulo: '8. PADRÕES DE SEGURANÇA DA INFORMAÇÃO E MITIGAÇÃO DE INCIDENTES',
      blocos: [
        'A Better Together Systemic emprega padrões técnicos de nível corporativo e medidas de segurança cibernética proporcionais à natureza das informações tratadas:',
        { numerada: true, lista: [
          '**Criptografia em Trânsito e em Repouso:** Todo o tráfego de dados entre o navegador do Usuário e os servidores da plataforma é protegido por criptografia de última geração via protocolo **TLS 1.3**. Os dados armazenados em banco de dados encontram-se protegidos por algoritmos de criptografia de padrão corporativo (AES-256).',
          { texto: '**Isolamento Lógico e Restrição de Acesso (Row Level Security - RLS):**', sub: [
            'A arquitetura de banco de dados implementa políticas rigorosas de segurança em nível de linha (*Row Level Security*), garantindo que cada Usuário autenticado consiga consultar e interagir unicamente com seus próprios registros e histórico.',
            'Credenciais privilegiadas, segredos de sistema e chaves de API da inteligência artificial e de processamento de pagamento residem estritamente em ambiente de servidor protegido (*server-side*), sendo totalmente inacessíveis pelo navegador (*front-end*).',
          ] },
          { texto: '**Plano de Resposta a Incidentes (Notificação à ANPD e Titulares):**', sub: [
            'Em conformidade com o **Artigo 48 da LGPD**, caso ocorra qualquer incidente de segurança cibernética que possa acarretar risco ou dano relevante aos direitos e liberdades individuais dos Usuários, a Better Together Systemic comunicará o fato de forma transparente e célere à Autoridade Nacional de Proteção de Dados (ANPD) e aos titulares impactados, prestando esclarecimentos e adotando as medidas cabíveis de mitigação.',
          ] },
        ] },
      ],
    },
    {
      titulo: '9. RETENÇÃO, ARMAZENAMENTO E DESCARTE SEGURO DE DADOS',
      blocos: [
        { numerada: true, lista: [
          '**Período Geral de Retenção:** Os dados cadastrais, as investigações dos 12 dias e os históricos de interação com o "Espelho da Mente" são conservados em ambiente criptografado e seguro enquanto o Usuário mantiver sua conta ativa no INDOZE.',
          '**Exclusão a Pedido do Titular:** Mediante requisição formal de encerramento de conta, a Better Together Systemic efetuará a exclusão lógica e definitiva de todos os registros íntimos, transcrições e do arquivo compilado do Usuário de seus bancos operacionais ativos.',
          { texto: '**Guarda Obrigatória por Dever Legal (Artigo 16 da LGPD):** Determinadas categorias de dados serão preservadas exclusivamente para atendimento a determinações legais ou regulatórias, sob estrito isolamento de acesso:', sub: [
            '**Registros de Conexão à Aplicação (IP, data e hora):** Pelo período legal de 6 (seis) meses, em estrito cumprimento ao Artigo 15 da Lei Federal nº 12.965/2014 (Marco Civil da Internet);',
            '**Dados de Transação Financeira e Comprovação Fiscal:** Pelo período decadencial e prescricional de 5 (cinco) anos, para fins de conformidade tributária, contábil e defesa em eventuais litígios cíveis (Artigo 174 do Código Tributário Nacional e Artigo 206 do Código Civil).',
          ] },
          '**Descarte Técnico e Anonimização:** Transcorridos os prazos legais de guarda obrigatória, todos os dados remanescentes serão eliminados de forma segura mediante métodos de exclusão lógica irreversível ou submetidos a processo de anonimização definitiva.',
        ] },
      ],
    },
    {
      titulo: '10. DIREITOS DOS TITULARES DE DADOS E CANAL DO ENCARREGADO (DPO)',
      blocos: [
        'Em conformidade com o **Artigo 18 da Lei Geral de Proteção de Dados (LGPD)**, o Usuário, na qualidade de titular dos dados pessoais, pode exercer, a qualquer momento e mediante requisição gratuita, os seguintes direitos perante a Better Together Systemic:',
        { numerada: true, lista: [
          '**Confirmação e Acesso:** Obter a confirmação da existência de tratamento e acessar os dados pessoais sob custódia da Empresa;',
          '**Retificação:** Solicitar a correção imediata de dados cadastrais incompletos, inexatos ou desatualizados;',
          '**Anonimização, Bloqueio ou Eliminação:** Requerer a intervenção sobre dados manifestamente desnecessários, excessivos ou tratados em desconformidade com as diretrizes da LGPD;',
          '**Portabilidade:** Solicitar a portabilidade dos seus dados a outro provedor de serviço, mediante requisição expressa e observados os segredos comerciais e de propriedade intelectual da metodologia;',
          '**Eliminação de Dados Consentidos e Revogação:** Requerer a exclusão dos dados pessoais cujo tratamento tenha sido amparado exclusivamente no consentimento, bem como revogar tal consentimento para operações futuras;',
          '**Informação sobre Compartilhamento:** Receber informações pormenorizadas a respeito das entidades públicas ou privadas com as quais a Controladora compartilhou seus dados;',
          '**Peticionamento Regulatório:** Apresentar requerimentos ou petições perante a Autoridade Nacional de Proteção de Dados (ANPD) ou órgãos competentes de defesa do consumidor.',
        ] },
        '**CANAL DE ATENDIMENTO E ENCARREGADO DE PROTEÇÃO DE DADOS (DPO):**',
        { lista: [
          'As requisições formais referentes a dados pessoais devem ser encaminhadas diretamente ao Encarregado pelo Tratamento de Dados Pessoais (DPO) por meio do canal exclusivo: **dpo@bettertogethersystemic.com**.',
          'A Better Together Systemic responderá a todas as solicitações legítimas de forma conclusiva no prazo de até **15 (quinze) dias úteis**, em conformidade com o Artigo 19, inciso II, da LGPD.',
        ] },
      ],
    },
    {
      titulo: '11. COOKIES E ARMAZENAMENTO NO NAVEGADOR (LOCAL STORAGE)',
      blocos: [
        { numerada: true, lista: [
          { texto: '**Uso Exclusivo de Armazenamento Estritamente Operacional:** A plataforma INDOZE utiliza unicamente mecanismos essenciais de armazenamento local do navegador (*Local Storage* e identificadores de sessão técnica) com a finalidade única de:', sub: [
            'Autenticar o Usuário e manter a sessão de navegação ativa e segura;',
            'Evitar requisições concorrentes indevidas e garantir a estabilidade das rotas de comunicação com a API.',
          ] },
          { texto: '**Ausência de Tecnologias Invasivas ou Publicitárias:** A Better Together Systemic **não emprega**:', sub: [
            '*Cookies* de publicidade comportamental, retargeting ou rastreamento entre sites terceiros (*third-party tracking*);',
            '*Pixels* espiões ou tecnologias de perfilamento de consumo para venda de anúncios.',
          ] },
        ] },
      ],
    },
    {
      titulo: '12. PROTEÇÃO DE MENORES DE IDADE',
      blocos: [
        { numerada: true, lista: [
          '**Restrição Etária Rigorosa:** O ecossistema INDOZE é direcionado de forma restrita e exclusiva a pessoas adultas, com idade igual ou superior a 18 (dezoito) anos completos.',
          '**Vedação de Tratamento:** A Better Together Systemic não coleta, não processa e não solicita intencionalmente dados pessoais de crianças ou adolescentes.',
          '**Protocolo de Purgação Involuntária:** Caso se verifique que qualquer cadastro foi realizado inadvertidamente por pessoa menor de 18 anos, as credenciais e todo o histórico associado serão imediatamente excluídos e bloqueados dos sistemas da plataforma.',
        ] },
      ],
    },
    {
      titulo: '13. POLÍTICA DE ATUALIZAÇÕES E GOVERNANÇA REGULATÓRIA',
      blocos: [
        { numerada: true, lista: [
          '**Revisões Periódicas:** Esta Política de Privacidade poderá ser alterada a qualquer momento para refletir atualizações normativas emitidas pela ANPD, evolução dos padrões técnicos de segurança da informação ou melhorias estruturais da plataforma.',
          '**Comunicação e Publicidade:** Em caso de alterações materiais que afetem substancialmente o tratamento dos seus dados ou os direitos aqui assegurados, a Better Together Systemic emitirá aviso destacado na interface da plataforma ou enviará comunicação direta ao e-mail cadastrado.',
          'A data de vigência e última revisão constará permanentemente no cabeçalho deste instrumento.',
        ] },
      ],
    },
  ],
}

export const DOCUMENTOS_LEGAIS = { termos: TERMOS, privacidade: PRIVACIDADE }
