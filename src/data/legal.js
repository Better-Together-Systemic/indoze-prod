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
  emailEncarregado: '[E-MAIL DO ENCARREGADO]',
  foro: '[CIDADE/UF]',
  atualizadoEm: '15 de novembro de 2026',
}

const E = EMPRESA

/*
 * Formato: cada documento é uma lista de seções { titulo, blocos }.
 * Um bloco é um parágrafo (texto) ou uma lista ({ lista: [...] }).
 */

export const TERMOS = {
  id: 'termos',
  titulo: 'Termos de Uso',
  secoes: [
    {
      titulo: '1. Quem somos',
      blocos: [
        //`O ${E.marca} é uma plataforma digital de desenvolvimento humano criada e mantida por ${E.razaoSocial} (Better Together Systemic), inscrita no CNPJ ${E.cnpj}, com sede em ${E.endereco}. Nestes Termos, "nós" se refere à Better Together Systemic, e "você" à pessoa que usa a plataforma.`,
       `O ${E.marca} é uma plataforma digital de desenvolvimento humano criada e mantida por Better Together Systemic. Nestes Termos, "nós" se refere à Better Together Systemic, e "você" à pessoa que usa a plataforma.`,
      ],
    },
    {
      titulo: '2. Aceite',
      blocos: [
        'Ao criar uma conta ou usar a plataforma, você declara que leu e concorda com estes Termos de Uso e com a Política de Privacidade. Se não concordar, não utilize a plataforma.',
      ],
    },
    {
      titulo: '3. O que é o INDOZE — e o que não é',
      blocos: [
        'O INDOZE oferece uma metodologia de 12 dias de reflexão, organização de pensamentos e pequenas ações práticas, com o apoio do Espelho da Mente (uma ferramenta de inteligência artificial) e encontros em grupo.',
        'O INDOZE é um processo educacional e de autoconhecimento. Ele não é psicoterapia, tratamento médico, psicológico ou psiquiátrico, nem serviço de emergência, e não substitui o acompanhamento de profissionais de saúde.',
        ///'Se você estiver em sofrimento intenso, com pensamentos de tirar a própria vida ou em situação de risco, procure ajuda imediata:',
        //{ lista: [
        //  'CVV — Centro de Valorização da Vida: ligue 188 (gratuito, 24 horas) ou acesse cvv.org.br;',
        //  'SAMU: 192;',
        //  'Polícia: 190;',
        //  'Central de Atendimento à Mulher: 180.',
        //] },
      ],
    },
    {
      titulo: '4. Conta e cadastro',
      blocos: [
        { lista: [
          'A plataforma é destinada a pessoas com 18 anos ou mais.',
          'Você se compromete a informar dados verdadeiros e a mantê-los atualizados.',
          'A conta é pessoal e intransferível. Você é responsável por manter sua senha em sigilo e por tudo o que for feito com o seu acesso.',
          'Se perceber uso indevido da sua conta, avise-nos imediatamente pelo e-mail de contato.',
        ] },
      ],
    },
    {
      titulo: '5. Acesso e pagamento',
      blocos: [
        'O acesso à metodologia é liberado após a confirmação do pagamento, processado pela InfinitePay. Nós não recebemos nem armazenamos os dados do seu cartão.',
        'O acesso é individual e não pode ser compartilhado, revendido ou cedido.',
        'Nas compras feitas pela internet, você pode desistir em até 7 (sete) dias contados da compra, conforme o artigo 49 do Código de Defesa do Consumidor. Para isso, escreva para o e-mail de contato.',
      ],
    },
    {
      titulo: '6. Como a metodologia funciona',
      blocos: [
        { lista: [
          'Os 12 dias são liberados em sequência: cada dia fica disponível após a conclusão do anterior.',
          'Depois de registrada, a reflexão de cada dia passa a fazer parte do seu histórico e não pode ser editada pela plataforma.',
          'O Espelho da Mente gera respostas automaticamente, por inteligência artificial, a partir do que você escreve. As respostas podem conter imprecisões e não constituem diagnóstico, prescrição nem orientação profissional. Use o seu discernimento.',
          'Ao concluir os 12 dias, você pode registrar a sua história e gerar SUA REALIDADE INDOZE DIAS, um PDF com o seu percurso.',
        ] },
      ],
    },
    {
      titulo: '7. O conteúdo que você escreve',
      blocos: [
        'O que você escreve na plataforma (reflexões, conversas e respostas) continua sendo seu. Você nos autoriza a armazenar e processar esse conteúdo apenas para operar a plataforma: gerar as devolutivas do Espelho da Mente, montar o seu histórico e o seu PDF.',
        'A história gerada no encerramento do Dia 12 é publicada na página "Histórias" e fica visível para as demais pessoas logadas na plataforma, assinada com o seu primeiro nome e a inicial do sobrenome. Você pode removê-la a qualquer momento no próprio Dia 12.',
        'Evite registrar nomes completos, dados de saúde ou informações que identifiquem outras pessoas.',
      ],
    },
    {
      titulo: '8. Condutas não permitidas',
      blocos: [
        { lista: [
          'Usar a plataforma para fins ilegais ou para ofender, ameaçar ou expor outras pessoas;',
          'Publicar conteúdo discriminatório, violento, difamatório ou que viole direitos de terceiros;',
          'Tentar acessar contas, dados ou áreas que não sejam suas, ou interferir no funcionamento da plataforma;',
          'Copiar, reproduzir ou distribuir os conteúdos da metodologia sem autorização.',
        ] },
      ],
    },
    {
      titulo: '9. Propriedade intelectual',
      blocos: [
        `A marca ${E.marca}, a metodologia dos 12 dias, os textos, o Espelho da Mente, o layout e os demais conteúdos da plataforma pertencem à Better Together Systemic ou são usados com autorização, e são protegidos pela legislação de direitos autorais e de propriedade industrial. O seu acesso é uma licença pessoal, limitada e não exclusiva, apenas para uso próprio.`,
        'As obras citadas na metodologia pertencem aos seus respectivos autores e são mencionadas como referência.',
      ],
    },
    {
      titulo: '10. Responsabilidades',
      blocos: [
        'Trabalhamos para manter a plataforma disponível e segura, mas ela pode passar por interrupções, manutenções ou falhas de serviços de terceiros. As decisões que você tomar a partir da metodologia são de sua responsabilidade. Nada nestes Termos limita os direitos que você tem como consumidor.',
      ],
    },
    {
      titulo: '11. Suspensão e encerramento',
      blocos: [
        'Você pode encerrar sua conta a qualquer momento, pedindo pelo e-mail de contato. Podemos suspender ou encerrar contas que descumpram estes Termos, com aviso prévio sempre que possível.',
      ],
    },
    {
      titulo: '12. Alterações',
      blocos: [
        'Estes Termos podem ser atualizados. Quando houver mudança relevante, avisaremos na plataforma. A data da última atualização fica no topo deste documento.',
      ],
    },
    {
      titulo: '13. Lei aplicável e foro',
      blocos: [
       // `Estes Termos são regidos pelas leis brasileiras. Fica eleito o foro do domicílio do consumidor, conforme o Código de Defesa do Consumidor, ou, na sua ausência, o foro de ${E.foro}.`,
       `Estes Termos são regidos pelas leis brasileiras. Fica eleito o foro da comarca de São Paulo.`,
      ],
    },
    //{
     // titulo: '14. Contato',
     // blocos: [`Dúvidas sobre estes Termos: ${E.email}.`],
    //},
  ],
}

export const PRIVACIDADE = {
  id: 'privacidade',
  titulo: 'Política de Privacidade',
  secoes: [
    {
      titulo: '1. Quem cuida dos seus dados',
      blocos: [
       // `A controladora dos seus dados pessoais é ${E.razaoSocial} (Better Together Systemic), CNPJ ${E.cnpj}, com sede em ${E.endereco}. Esta Política explica, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD), quais dados tratamos, por que, com quem compartilhamos e quais são os seus direitos.`,
       `A controladora dos seus dados pessoais é Better Together Systemic. Esta Política explica, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD), quais dados tratamos, por que, com quem compartilhamos e quais são os seus direitos.`,
      ],
    },
    {
      titulo: '2. Dados que coletamos',
      blocos: [
        { lista: [
          'Cadastro: nome, e-mail, WhatsApp, Instagram (opcional), a forma de tratamento que você escolheu (masculino, feminino ou neutro) e a sua senha, que é guardada de forma criptografada pelo nosso provedor de autenticação. Nós não temos acesso à sua senha.',
          'Login com Google (se você escolher): nome e e-mail informados pelo Google.',
          'Conteúdo da jornada: as reflexões de cada dia, as devolutivas do Espelho da Mente, as ações que você escolhe para as 24 horas, as conversas com o Espelho da Mente, as respostas do encerramento do Dia 12 e a história gerada a partir delas.',
          'Pagamento: a confirmação de que o pagamento foi feito. Os dados do cartão são tratados diretamente pela InfinitePay; nós não os recebemos.',
          'Dados técnicos: registros de acesso à aplicação (data, hora e endereço IP), mantidos por exigência do Marco Civil da Internet, e os dados da sua sessão de login, guardados no seu navegador.',
        ] },
      ],
    },
    {
      titulo: '3. Dados sensíveis',
      blocos: [
        'Pela natureza da metodologia, o que você escreve pode conter dados sensíveis, como informações sobre saúde, vida emocional, família ou convicções religiosas. Você decide o que escreve. Esses dados são tratados com base no seu consentimento, dado ao aceitar esta Política, e usados apenas para as finalidades descritas aqui. Você pode revogar o consentimento a qualquer momento, pedindo a exclusão da sua conta.',
      ],
    },
    {
      titulo: '4. Para que usamos os seus dados',
      blocos: [
        { lista: [
          'Criar e manter a sua conta e liberar o seu acesso (execução do contrato);',
          'Gerar as devolutivas do Espelho da Mente, o seu histórico, a sua história e SUA REALIDADE INDOZE DIAS (execução do contrato e consentimento);',
          'Confirmar o seu pagamento (execução do contrato);',
          'Falar com você sobre a jornada, inclusive pelo WhatsApp (execução do contrato);',
          'Manter a plataforma segura e prevenir fraudes (legítimo interesse);',
          'Cumprir obrigações legais, como a guarda de registros de acesso e de dados fiscais (obrigação legal).',
        ] },
        'Não vendemos os seus dados e não os usamos para publicidade.',
      ],
    },
    {
      titulo: '5. Inteligência artificial',
      blocos: [
        'Para gerar as respostas do Espelho da Mente e a sua história, o texto que você escreve é enviado ao provedor de inteligência artificial Anthropic (modelo Claude), por meio de um servidor intermediário nosso. De acordo com os termos comerciais do provedor, o conteúdo enviado dessa forma não é usado para treinar os modelos de IA. As respostas são geradas automaticamente e não passam por revisão humana antes de aparecer para você.',
      ],
    },
    {
      titulo: '6. Com quem compartilhamos',
      blocos: [
        'Compartilhamos dados apenas com os fornecedores necessários para a plataforma funcionar, que os tratam em nosso nome:',
        { lista: [
          'Supabase — banco de dados e autenticação;',
          'Vercel — hospedagem do site;',
          'Anthropic — inteligência artificial do Espelho da Mente;',
          'InfinitePay — processamento do pagamento (recebe o seu nome e e-mail);',
          'Google — apenas se você escolher entrar com a sua conta Google.',
        ] },
        'A história que você registra no Dia 12 fica visível para as outras pessoas logadas, com o seu primeiro nome e a inicial do sobrenome. As suas reflexões, devolutivas e conversas não são visíveis para outras pessoas.',
        'Também podemos compartilhar dados quando houver obrigação legal ou ordem de autoridade competente.',
      ],
    },
    {
      titulo: '7. Transferência internacional',
      blocos: [
        'Alguns desses fornecedores processam dados em servidores fora do Brasil, especialmente nos Estados Unidos. Essas transferências seguem as hipóteses do artigo 33 da LGPD, com fornecedores que adotam medidas de proteção compatíveis com a lei brasileira.',
      ],
    },
    {
      titulo: '8. Segurança',
      blocos: [
        'Os dados trafegam de forma criptografada. No banco de dados, cada pessoa só tem acesso ao próprio conteúdo. As chaves de acesso aos serviços de inteligência artificial e de pagamento ficam apenas no servidor, nunca no navegador. Nenhum sistema é totalmente imune a incidentes; se algum ocorrer e puder causar risco a você, avisaremos e comunicaremos a autoridade competente, conforme a LGPD.',
      ],
    },
    {
      titulo: '9. Por quanto tempo guardamos',
      blocos: [
        'Mantemos os seus dados enquanto a sua conta estiver ativa. Se você pedir a exclusão, apagamos os seus dados, exceto os que precisamos guardar por lei: registros de acesso, por 6 meses (Marco Civil da Internet), e dados de pagamento e fiscais, pelo prazo exigido pela legislação.',
      ],
    },
    {
      titulo: '10. Os seus direitos',
      blocos: [
        'Você pode, a qualquer momento e sem custo:',
        { lista: [
          'Confirmar se tratamos os seus dados e acessá-los;',
          'Corrigir dados incompletos, inexatos ou desatualizados;',
          'Pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários ou tratados em desconformidade com a lei;',
          'Pedir a portabilidade dos seus dados;',
          'Pedir a eliminação dos dados tratados com base no seu consentimento e revogar esse consentimento;',
          'Saber com quem compartilhamos os seus dados;',
          'Apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).',
        ] },
        `Para exercer esses direitos, escreva para ${E.emailEncarregado}. Responderemos em até 15 dias.`,
      ],
    },
    {
      titulo: '11. Cookies e armazenamento no navegador',
      blocos: [
        'Usamos apenas o armazenamento essencial do navegador para manter a sua sessão de login. Não usamos cookies de publicidade nem ferramentas de rastreamento.',
      ],
    },
    {
      titulo: '12. Menores de idade',
      blocos: [
        'A plataforma é destinada a pessoas com 18 anos ou mais. Não coletamos intencionalmente dados de menores de idade.',
      ],
    },
    {
      titulo: '13. Alterações',
      blocos: [
        'Esta Política pode ser atualizada. Quando houver mudança relevante, avisaremos na plataforma. A data da última atualização fica no topo deste documento.',
      ],
    },
    //{
    //  titulo: '14. Encarregado de dados (DPO) e contato',
     // blocos: [
      //  `Encarregado pelo tratamento de dados pessoais: ${E.encarregado} — ${E.emailEncarregado}.`,
      //  `Outras dúvidas: ${E.email}.`,
     // ],
    //},
  ],
}

export const DOCUMENTOS_LEGAIS = { termos: TERMOS, privacidade: PRIVACIDADE }
