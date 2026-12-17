// SUPABASE: substituir este arquivo por chamadas autenticadas para students, courses, materials e access.
// SUPABASE: manter o formato de resposta abaixo para evitar refatoracao estrutural do frontend.
const MOCK = {
  aluno: {
    id: "stu_demo",
    nome: "Aluno FlowCore",
    email: "aluno@exemplo.com"
  },
  // SUPABASE: espelha futura consulta em library_collections + library_items por plano/acesso do aluno.
  biblioteca: {
    capa: "../biblioteca.png",
    descricao: "Acervo técnico FlowCore para consulta recorrente em medição, operação e metrologia aplicada.",
    itens: [
      {
        id: "lib_001",
        tipo: "pdf",
        titulo: "Nunca foi certo medir",
        descricao: "Livro técnico FlowCore para leitura e consulta.",
        url: "../nunca-foi-certo-medir.pdf",
        status: "Disponível"
      },
      {
        id: "lib_profissional_excelencia",
        tipo: "livro",
        titulo: "Profissional de Excelência",
        descricao: "Livro FlowCore para desenvolvimento profissional, postura de campo e evoluÃ§Ã£o na carreira tÃ©cnica.",
        url: "https://pay.kiwify.com.br/9TPrEiP",
        status: "Comprar",
        cta: "Comprar agora"
      },
      {
        id: "lib_002",
        tipo: "pdf",
        titulo: "Ementa FlowCore, Medidores de Vazão",
        descricao: "Referência rápida da trilha de medidores de vazão.",
        url: "../Ementa_FlowCore_Medidores_Vazao.pdf",
        status: "Disponível"
      },
      {
        id: "lib_003",
        tipo: "guia",
        titulo: "Guias rápidos de campo",
        descricao: "Checklists e materiais de apoio que serão liberados por perfil de acesso.",
        url: "#",
        status: "Em curadoria"
      }
    ]
  },
  // SUPABASE: espelha futura consulta em access + orders/payments filtrada por student_id.
  financeiro: {
    lancamentos: [
      {
        id: "fin_001",
        curso_id: "medidores-vazao",
        descricao: "Medidores de Vazão para Operadores de Produção",
        valor: 550,
        status: "Pago",
        pago_em: "2026-06-04",
        validade_inicio: "2026-06-04",
        validade_ate: "2027-06-04",
        validacao: "manual",
        comprovante_url: "#"
      },
      {
        id: "fin_002",
        curso_id: "provadores-compactos",
        descricao: "Provadores Compactos & Simulação",
        valor: 600,
        status: "Pago",
        pago_em: "2026-06-18",
        validade_inicio: "2026-06-18",
        validade_ate: "2027-06-18",
        validacao: "manual",
        comprovante_url: "#"
      }
    ]
  },
  // SUPABASE: catalogo publico vem de courses; preco/oferta vem de products/prices ou gateway de pagamento.
  catalogoCursos: [
    {
      id: "medidores-vazao",
      titulo: "Medidores de Vazão",
      capa: "assets/capa-medidores-v2.jpg",
      descricao: "Fundamentos, operação e leitura crítica de medidores de vazão para rotina industrial.",
      valor: 550,
      status: "Disponível",
      cta: "Comprar",
      url: "https://wa.me/5524998788760"
    },
    {
      id: "medidores-vazao-basico",
      titulo: "Medidores de Vazão Básico",
      capa: "assets/capa-medidores-v2.jpg",
      descricao: "Curso introdutório sobre conceitos gerais e tecnologias de medição de vazão.",
      valor: null,
      status: "Em breve",
      cta: "Em breve",
      url: "#"
    },
    {
      id: "provadores-compactos",
      titulo: "Provadores Compacto",
      capa: "assets/capa-provadores-v3.jpg",
      descricao: "Conceitos e prática aplicada para operação, prova e interpretação de resultados com provadores compactos.",
      valor: 600,
      status: "Disponível",
      cta: "Comprar",
      url: "https://wa.me/5524998788760"
    },
    {
      id: "ia-dominio-tecnico",
      titulo: "IA para Domínio Técnico",
      capa: "assets/capa-ia-dominio-v2.jpg",
      descricao: "Uso prático de IA para acelerar estudo, consulta técnica e domínio de documentação industrial.",
      valor: 97,
      status: "Disponível",
      cta: "Comprar",
      url: "https://wa.me/5524998788760"
    },
    {
      id: "placa-orificio",
      titulo: "Curso de Medidores por Placa de Orifício",
      capa: "assets/spoiler-breve.png",
      descricao: "Curso dedicado à medição por placa de orifício. Produto em preparação.",
      valor: null,
      status: "Em breve",
      cta: "Em breve",
      url: "#"
    },
    {
      id: "computadores-vazao",
      titulo: "Curso de Computadores de Vazão",
      capa: "assets/capa-computadores-vazao-v2.jpg",
      descricao: "Aplicação prática de computadores de vazão, configuração, operação e interpretação de dados.",
      valor: 650,
      status: "Disponível",
      cta: "Comprar",
      url: "https://wa.me/5524998788760"
    }
  ],
  // SUPABASE: esta lista deve vir da policy de access filtrada por auth.users.
  cursos: [
    {
      id: "provadores-compactos",
      titulo: "Provadores Compactos & Simulação",
      capa: "assets/capa-provadores-v3.jpg",
      descricao: "Calibração de medidores com provadores compactos e simulação operacional.",
      liberado_em: "2026-06-18",
      progresso: 42,
      materiais: [
        { id: "provadores-aula-1", tipo: "video", titulo: "Aula 1", descricao: "Fundamentos de provadores compactos, operacao e aplicacoes na rotina de calibracao.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=dbfbfca0-1862-461e-a34d-c473f6788be2", duracao: "Video liberado" },
        { id: "provadores-aula-2", tipo: "video", titulo: "Aula 2", descricao: "Procedimentos operacionais, corridas de prova e interpretacao dos resultados.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=beb46b43-ea55-42af-b1c0-63a27a49d88b", duracao: "Video liberado" },
        { id: "provadores-aula-3", tipo: "video", titulo: "Aula 3", descricao: "Fechamento do treinamento com revisao aplicada e consolidacao dos pontos operacionais.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=010c78b3-90ee-4375-89f3-c725ea72add5", duracao: "Video liberado" },
        { id: "provadores-aula-4", tipo: "video", titulo: "Aula 4 - Simulador e Certificação", descricao: "Aplicação prática no simulador e orientações para a etapa de certificação do curso.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=d35c5c0e-6e66-42d0-a2f5-34cd9ac55d9a", duracao: "Vídeo liberado" },
        { id: "provadores-exercicios-calculo", tipo: "documento", formato: "pdf", titulo: "Exercícios de Cálculo", url: "https://drive.google.com/file/d/11t6bbrvsbaCLO1oElwBClw8sXBLXX8BX/view?usp=drive_link" },
        { id: "provadores-apostila-completa", tipo: "documento", formato: "pdf", titulo: "Apostila Completa do Curso", url: "https://drive.google.com/file/d/1izmaQo9z7dDgkzzz5ROxaBMB7_n4ZZO2/view?usp=drive_link" },
        { id: "m2", tipo: "documento", formato: "pdf", titulo: "Ementa do curso", url: "#" },
        { id: "m3", tipo: "documento", formato: "xlsx", titulo: "Planilha de cálculo, fator do medidor", url: "#" },
        { id: "m4", tipo: "video", titulo: "Módulo 1, Fundamentos do provador", url: "#", duracao: "18:42" },
        { id: "m5", tipo: "video", titulo: "Módulo 2, Corridas e erro máximo admissível", url: "#", duracao: "22:10" },
        { id: "provadores-ihm-metering", tipo: "simulador", formato: "web", titulo: "IHM Metering", descricao: "Interface de simulação para a prática do curso de Provadores Compacto.", url: "#app/ihm-metering" },
        { id: "m7", tipo: "certificado", formato: "pdf", titulo: "Certificado de conclusão", url: "#", emitido: false }
      ]
    },
    {
      id: "medidores-vazao-basico",
      titulo: "Medidores de Vazão Básico",
      capa: "assets/capa-medidores-v2.jpg",
      descricao: "Curso introdutório sobre conceitos gerais e tecnologias de medição de vazão.",
      liberado_em: "",
      progresso: 0,
      materiais: [
        { id: "medidores-basico-aula-1", tipo: "video", titulo: "Aula 1 - Conceitos Gerais", descricao: "Introdução aos conceitos fundamentais da medição de vazão.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=608aa763-53e2-4ca5-8ae0-0b7867b5a3de", duracao: "Vídeo liberado" },
        { id: "medidores-basico-aula-2-parte-1", tipo: "video", titulo: "Aula 2 - Parte 1 - Tecnologias de Medição", descricao: "Apresentação das principais tecnologias utilizadas na medição de vazão.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=944958cc-fbaf-46a8-9e4a-73d6254442a5", duracao: "Vídeo liberado" },
        { id: "medidores-basico-aula-2-parte-2", tipo: "video", titulo: "Aula 2 - Parte 2 - Tecnologias de Medição", descricao: "Continuação do estudo das tecnologias e de suas aplicações práticas.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=31c7efcd-057c-4a94-aad0-97fe472c0201", duracao: "Vídeo liberado" }
      ]
    },
    {
      id: "medidores-vazao",
      titulo: "Medidores de Vazão para Operadores de Produção",
      capa: "assets/capa-medidores-v2.jpg",
      descricao: "Princípios e operação de medidores de vazão em produção.",
      liberado_em: "2026-06-04",
      progresso: 100,
      materiais: [
        { id: "m8", tipo: "documento", formato: "pdf", titulo: "Apostila completa, 5 módulos", url: "#" },
        { id: "m9", tipo: "documento", formato: "pdf", titulo: "Ementa do curso", url: "#" },
        { id: "medidores-aula-1", tipo: "video", titulo: "Aula 1", descricao: "Fundamentos dos medidores de vazão, princípios de medição e aplicações na rotina operacional.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=54c5db39-f085-4621-abdb-9ec4aff1bae5", duracao: "Vídeo liberado" },
        { id: "medidores-aula-2-parte-1", tipo: "video", titulo: "Aula 2", descricao: "Continuação do curso de medidores de vazão com foco em manutenção e operação.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=2025c745-9e3f-47dd-a710-076c1d0583de", duracao: "Vídeo liberado" },
        { id: "medidores-aula-3", tipo: "video", titulo: "Aula 3", descricao: "Aplicações práticas de medidores de vazão em manutenção e operação.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=597f3e44-c8a6-44f9-a3b8-064704be6687", duracao: "Vídeo liberado" },
        { id: "medidores-aula-4", tipo: "video", titulo: "Aula 4", descricao: "Aplicações práticas de medidores de vazão com ênfase em manutenção e operação.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=79c22cb6-96e9-4ab8-85f5-27818a8ae5a2", duracao: "Vídeo liberado" },
        { id: "m11", tipo: "certificado", formato: "pdf", titulo: "Certificado de conclusão", url: "../relatorio-certificacao-exemplo.html", emitido: true }
      ]
    },
    {
      id: "ia-dominio-tecnico",
      titulo: "IA para Domínio Técnico",
      capa: "assets/capa-ia-dominio-v2.jpg",
      descricao: "Uso prático do NotebookLM para transformar fontes técnicas em conhecimento confiável, rastreável e aplicável.",
      liberado_em: "",
      progresso: 0,
      materiais: [
        { id: "ia-dominio-aula-01", tipo: "video", titulo: "Aula 1 - O que é uma LLM", descricao: "Entenda o conceito de Large Language Model e como esse tipo de IA processa e gera linguagem.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=9dc24d40-32f1-49af-a6a7-95771127c297", duracao: "Vídeo liberado" },
        { id: "ia-dominio-aula-02", tipo: "video", titulo: "Aula 2 - Diferença entre uma LLM tradicional e o NotebookLM", descricao: "Compare uma LLM de uso geral com a abordagem orientada por fontes do NotebookLM.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=79f8116d-adc6-434c-9c1d-7f02972b762c", duracao: "Vídeo liberado" },
        { id: "ia-dominio-aula-03", tipo: "video", titulo: "Aula 3 - O que é Grounding e por que as fontes importam", descricao: "Veja como o grounding conecta respostas às fontes e reduz informações sem sustentação.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=c5cc7419-3466-4b5c-a727-ae70e8b23abf", duracao: "Vídeo liberado" },
        { id: "ia-dominio-aula-04", tipo: "video", titulo: "Aula 4 - Familiarização com o Gemini Notebook", descricao: "Conheça a interface e os principais recursos do Gemini Notebook para iniciar o trabalho com fontes e conteúdos técnicos.", url: "https://player-vz-b9ef5310-065.tv.pandavideo.com.br/embed/?v=992d5a23-b3c3-4543-b094-6b7c1a2ca0fa", duracao: "Vídeo liberado" },
        { id: "ia-dominio-aula-05", tipo: "video", titulo: "Aula 5 - Aprendendo Gemini Notebook", descricao: "Aprendendo a usar o Gemini Notebook.", url: "#", duracao: "Em breve" },
        { id: "ia-dominio-aula-06", tipo: "video", titulo: "Aula 6 - AI News Core - novidades sobre AI", descricao: "Em breve nova aula com novidades.", url: "#", duracao: "Em breve" },
      ]
    }
  ]
};
