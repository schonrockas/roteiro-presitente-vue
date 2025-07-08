const currentYear = new Date().getFullYear();

export const proposicaoPlaceholders = [
  {
    placeholder: '${codProposicao}',
    description:
      'Será substituído pelo ID (código) da proposição no sistema, que poderá ser usado para criar links.',
    examples: '2213223 \n 2213224 \n 2213225',
  },
  {
    placeholder: '${numeroProposicao}',
    description: 'Será substituído pelo Número da proposição',
    examples: '123 \n 456 \n 789',
  },
  {
    placeholder: '${anoProposicao}',
    description: 'Será substituído pelo Ano da proposição',
    examples: `${currentYear}\n ${currentYear - 1}\n ${currentYear - 2}`,
  },
  {
    placeholder: '${turno}',
    description: 'Será substituído pelo Turno da proposição',
    examples: `TURNO ÚNICO \n1º TURNO\n 2º TURNO`,
  },
  {
    placeholder: '${fase}',
    description: 'Será substituído pelo Fase da subsessão',
    examples: 'DISCUSSÃO \n ',
  },
  {
    placeholder: '${regimeTramitacao}',
    description: 'Será substituído pelo Regime da Tramitação da sessão',
    examples: `TURNO ÚNICO \nURGÊNCIA (ART. 155, RICD) \n URGÊNCIA (ART. 151, I "J", RICD)`,
  },
  {
    placeholder: '${ementa}',
    description: 'Será substituído pela Ementa da proposição',
    examples: `REQUERIMENTO DE URGÊNCIA ART. 155 - PL 1/${currentYear} \n\n INSTITUI O DIA NACIONAL DAS DEFENSORAS E DEFENSORES DE DIREITOS HUMANOS. \n\n TIPIFICA O CRIME TENTADO DE INVASÃO DE DOMICÍLIO COM FINS DE SUBTRAÇÃO NA MODALIDADE DE TENTATIVA DE ROUBO.`,
  },
  {
    placeholder: '${nomeProposicaoResumido}',
    description: 'Será substituído pelo nome resumido da proposição',
    examples: `MPV 1/${currentYear} \n REQ 2/${currentYear - 1} \n PL 3/${currentYear - 1}`,
  },
  {
    placeholder: '${nomeProposicaoExtenso}',
    description: 'Será substituído pelo nome por extenso da proposição',
    examples: `REQUERIMENTO DE URGÊNCIA (ART. 155 DO RICD) Nº 1/${currentYear} \n\n PROJETO DE LEI Nº 2/${currentYear - 1} \n\n PROJETO DE LEI COMPLEMENTAR Nº 3/${currentYear - 2}`,
  },
  {
    placeholder: '${tipoProposicao}',
    description: 'Será substituído pelo tipo da proposição',
    examples:
      'PROJETO DE LEI \n\n REQUERIMENTO DE URGÊNCIA \n\n  PROJETO DE DECRETO LEGISLATIVO DE ACORDOS',
  },
  {
    placeholder: '${nomeAutor}',
    description: 'Será substituído pelo Nome do autor',
    examples: 'FULANO DE TAL \n CICLANO DE TAL \n BELTRANO DE TAL',
  },
  {
    placeholder: '${prefixoAutor}',
    description: 'Será substituído pelo Prefixo do autor',
    examples: 'DO SR. \n DA SRA. \n DE',
  },
  {
    placeholder: '${relator}',
    description: 'Será substituído pelo nome - partido do Relator.',
    examples: 'AUTOR (UNIÃO - SP) \n AUTOR (PT - CE ) \n AUTOR (PP - MA )',
  },
  {
    placeholder: '${prefixoRelator}',
    description: 'Será substituído pelo prefixo do Relator.',
    examples: 'DO SR \n DA SRA',
  },
  {
    placeholder: '${despachoInicial}',
    description: 'Será substituído pelo despacho inicial da proposição.',
    examples:
      'Ao Plenário, para leitura do ofício de encaminhamento. Publique-se.',
  },
  {
    placeholder: '${resultadosReuniao}',
    description: 'Será substituído pelo histórico de tramitação da proposição.',
    examples: 'Aprovado o Requerimento. \n Lido o Parecer pelo Relator',
  },
  {
    placeholder: '${ordemItem}',
    description: 'Será substituído pela ordem do item na pauta.',
    examples: 'ITEM 1 \n ITEM 2 \n ITEM 3',
  },
  {
    placeholder: '${parecerRelator}',
    description: 'Será substituído pelo resultado do parecer do relator.',
    examples: 'pela rejeição. \n pela aprovação, na forma do Substitutivo adotado pela CPD. \n pela aprovação deste, da Emenda Adotada pela CPD, com emenda.',
  },

];
