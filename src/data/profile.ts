export const PROFILE = {
  name: 'Felipe Madison',
  shortName: 'Felipe Madison',
  location: 'Brasília, DF',
  education: 'Sistemas para Internet — IFB',
  focus: 'Full-Stack & IA Aplicada',
  email: 'felipemadson190@gmail.com',
  linkedin: 'https://www.linkedin.com/in/felipe-madison/',
  github: 'https://github.com/FelipeMadson',
} as const

export const NAV_ITEMS = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'stack', label: 'Stack' },
  { id: 'contato', label: 'Contato' },
] as const

export interface PortfolioProjectImage {
  src: string
  alt: string
  width?: number
  height?: number
}

export interface PortfolioProjectLinks {
  repo?: string
  live?: string
  caseStudy?: string
}

export interface PortfolioProject {
  id: string
  title: string
  status: 'em-desenvolvimento' | 'publicado'
  summary: string
  outcome?: string
  stack: readonly string[]
  image?: PortfolioProjectImage
  links?: PortfolioProjectLinks
}

export interface ProjectCategory {
  id: string
  index: string
  title: string
  summary: string
  stack: readonly string[]
  projects: readonly PortfolioProject[]
}

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  {
    id: 'sistema-fullstack-api',
    index: '01',
    title: 'Sistema Full-Stack & API',
    summary:
      'Sistemas ponta a ponta com modelagem relacional, API REST documentada e testes automatizados.',
    stack: ['Python', 'SQL', 'API REST'],
    projects: [
      {
        id: 'chamados-sla',
        title: 'Chamados SLA',
        status: 'publicado',
        summary:
          'Central de suporte interno que organiza chamados por prazo e sugere respostas com base na documentação da equipe, sempre com revisão do atendente.',
        outcome:
          'API com 52 testes automatizados (95,99% de cobertura), 43 testes de interface, fluxo ponta a ponta com Playwright e CI no GitHub Actions.',
        stack: ['FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Docker'],
        image: {
          src: '/projects/chamados-sla-fila.png',
          alt: 'Fila de atendimento do Chamados SLA com chamados marcados como estourado, em risco e no prazo',
          width: 1440,
          height: 900,
        },
        links: {
          repo: 'https://github.com/FelipeMadson/chamados-sla',
          live: 'https://felipemadson.github.io/chamados-sla/',
        },
      },
      {
        id: 'logitrans-sqli',
        title: 'LogiTrans — SQL Injection',
        status: 'publicado',
        summary:
          'Estudo de caso de segurança de aplicações (IFB, trabalho em grupo): portal fictício de rastreio de cargas com uma rota vulnerável a SQL Injection e uma rota corrigida com validação do identificador no servidor e consulta parametrizada.',
        outcome:
          'Quatro testes automatizados (pytest) comparam as duas rotas: UNION SELECT e injeção por atraso funcionam na vulnerável e são barrados com erro 400 na segura. Projeto educacional, para execução local.',
        stack: ['Python', 'Flask', 'SQLite', 'pytest'],
        links: {
          repo: 'https://github.com/FelipeMadson/logitrans-sqli-estudo-caso-01',
        },
      },
      {
        id: 'compras-ifb',
        title: 'Lista de Compras IFB',
        status: 'publicado',
        summary:
          'Aplicativo móvel de lista de compras (disciplina de Desenvolvimento para Dispositivos Móveis, IFB) com arquitetura em camadas, persistência em SQLite, estado com Riverpod, rotas com GoRouter e sincronização offline-first com recuo exponencial.',
        outcome:
          'Testes automatizados em quatro frentes (regras de domínio, retentativa, SQLite em memória e fluxo de interface), executáveis sem emulador. APK disponível nas releases do repositório.',
        stack: ['Flutter', 'Dart', 'SQLite', 'Riverpod', 'Kotlin'],
        links: {
          repo: 'https://github.com/FelipeMadson/compras-ifb',
        },
      },
      {
        id: 'campus-event-planner',
        title: 'Planejador de Eventos do Campus',
        status: 'publicado',
        summary:
          'Aplicação de console em Python para gerenciar eventos do IFConecta (IFB): adicionar eventos, ver os próximos, filtrar por categoria ou data, marcar participação e gerar relatórios simples. Desenvolvido em dupla com Anne Sá.',
        stack: ['Python'],
        links: {
          repo: 'https://github.com/FelipeMadson/campus-event-planner-anne-karoline-felipe-madson',
        },
      },
    ],
  },
  {
    id: 'interface-web-ts-react',
    index: '02',
    title: 'Interface Web em TypeScript/React',
    summary:
      'Aplicações web com arquitetura de componentes tipados, acessibilidade por teclado e consumo real de dados.',
    stack: ['TypeScript', 'React', 'CSS'],
    projects: [
      {
        id: 'pg-explain-lens',
        title: 'PG Explain Lens',
        status: 'publicado',
        summary:
          'Explorador visual client-side de planos EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) do PostgreSQL com árvore de tempo exclusivo vs. total, detector determinístico de gargalos, comparação antes/depois e navegação completa por teclado.',
        outcome:
          'Validação de entrada com Zod e limites anti-DoS (2 MB, 64 níveis, 2.000 nós), 5 cenários medidos em PostgreSQL 16.14, 21 testes automatizados (Vitest) e build estático no GitHub Pages.',
        stack: ['TypeScript', 'React', 'Vite', 'Zod', 'Vitest'],
        image: {
          src: '/projects/pg-explain-lens-explorar.png',
          alt: 'Interface do PG Explain Lens exibindo a árvore de execução Nested Loop de Itens de pedidos com inspetor de cardinalidade e distribuição de tempo',
          width: 1440,
          height: 900,
        },
        links: {
          repo: 'https://github.com/FelipeMadson/pg-explain-lens',
          live: 'https://felipemadson.github.io/pg-explain-lens/',
        },
      },
    ],
  },
  {
    id: 'automacao-ia-llm',
    index: '03',
    title: 'IA Aplicada & Automação',
    summary:
      'Busca fundamentada em documentos, modelos de linguagem e automações integradas a fluxos reais de produto.',
    stack: ['TypeScript', 'PostgreSQL', 'pgvector', 'LLM'],
    projects: [
      {
        id: 'doc-citavel-rag',
        title: 'Doc Citável RAG',
        status: 'publicado',
        summary:
          'Consulta em linguagem natural a PDFs de normas e regulamentos com busca híbrida (texto completo + vetorial RRF), abertura direta do artigo citado na página oficial e recusa fundamentada quando não há evidência.',
        outcome:
          '94,4% recall@5 e 72,2% de acerto no artigo exato na avaliação aberta, 100% de recusa sem evidência, 0/10 vazamentos no controle IFCE e 121 testes automatizados (Vitest).',
        stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'pgvector', 'Vitest'],
        image: {
          src: '/projects/doc-citavel-inicio.png',
          alt: 'Tela inicial do Doc Citável RAG com catálogo de regulamentos indexados, envio de PDF privado e exemplos de consulta',
          width: 1440,
          height: 900,
        },
        links: {
          repo: 'https://github.com/FelipeMadson/doc-citavel-rag',
          live: 'https://doc-citavel-rag.vercel.app/',
        },
      },
    ],
  },
] as const

export const STACK_AREAS = [
  {
    index: '01',
    area: 'Backend & Dados',
    tools: 'Python, Node.js, SQL, APIs REST, modelagem relacional',
    focus: 'Serviços previsíveis, contratos limpos e consultas pensadas desde o esquema.',
  },
  {
    index: '02',
    area: 'Frontend & Interface',
    tools: 'TypeScript, React, HTML semântico, CSS moderno',
    focus: 'Interfaces responsivas, acessíveis por teclado e com estados reais bem cuidados.',
  },
  {
    index: '03',
    area: 'IA Aplicada & Fluxo',
    tools: 'RAG com pgvector, integração com LLMs, automação e revisão de código',
    focus: 'Uso prático de modelos de linguagem com verificação por fonte onde reduzem atrito real.',
  },
] as const

export const WORK_PRINCIPLES = [
  {
    numeral: 'I',
    title: 'Clareza antes de complexidade',
    body: 'Prefiro arquitetura direta, tipos explícitos e dependências enxutas a abstrações prematuras.',
  },
  {
    numeral: 'II',
    title: 'Do banco de dados à interface',
    body: 'Acompanho o fluxo ponta a ponta — esquema SQL, resposta de API, acessibilidade e detalhe visual.',
  },
  {
    numeral: 'III',
    title: 'Entrega verificável',
    body: 'Só considero uma tarefa pronta após build limpo, verificação real no navegador e revisão do código.',
  },
] as const
