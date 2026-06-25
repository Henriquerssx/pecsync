import { FastifyInstance, FastifyPluginAsync, FastifyReply } from 'fastify';

type AdminLoginQuery = {
  perfil?: string;
};

type OperationalLoginQuery = {
  perfil?: string;
};

type DesktopRole = 'supervisor' | 'gerente';
type DesktopPage = 'dashboard' | 'tarefas' | 'registros' | 'relatorios' | 'chamados' | 'perfil' | 'ajuda';
type MobileRole = 'capataz' | 'infra';
type MobilePage = 'home' | 'manejo' | 'tarefas' | 'chamados' | 'perfil';

const desktopPages: Record<DesktopPage, { title: string; description: string }> = {
  dashboard: {
    title: 'Painel operacional',
    description: 'Visão executiva das rotinas do campo, tarefas, registros zootécnicos e chamados.',
  },
  tarefas: {
    title: 'Designar tarefas',
    description: 'Crie, acompanhe e priorize atividades atribuídas aos retiros.',
  },
  registros: {
    title: 'Histórico de registros',
    description: 'Consulte registros zootécnicos sincronizados pelas equipes de campo.',
  },
  relatorios: {
    title: 'Relatórios de eventos',
    description: 'Analise eventos operacionais por tipo, período e retiro.',
  },
  perfil: {
    title: 'Perfil',
    description: 'Gerencie sua identificação no painel administrativo.',
  },
  chamados: {
    title: 'Chamados de suporte',
    description: 'Abra e acompanhe chamados para o time de infraestrutura.',
  },
  ajuda: {
    title: 'Central de ajuda',
    description: 'Encontre respostas rápidas para as principais rotinas do PecSync.',
  },
};

const mobilePages: Record<MobilePage, { title: string }> = {
  home: { title: 'Início' },
  manejo: { title: 'Manejo' },
  tarefas: { title: 'Tarefas' },
  chamados: { title: 'Chamados' },
  perfil: { title: 'Perfil' },
};

const apiInfoSchema = {
  description:
    'Retorna informações gerais da API PecSync, incluindo o caminho da documentação Swagger e os principais grupos de endpoints disponíveis.',
  tags: ['Sistema'],
  response: {
    200: {
      description: 'Informações gerais da API',
      type: 'object',
      properties: {
        name: { type: 'string' },
        docs: { type: 'string' },
        endpoints: {
          type: 'object',
          properties: {
            login: { type: 'string' },
            refresh: { type: 'string' },
            cadastro: { type: 'string' },
            registros: { type: 'string' },
            exportacaoRegistros: { type: 'string' },
            tarefas: { type: 'string' },
            chamados: { type: 'string' },
            anexosUpload: { type: 'string' },
          },
        },
        frontend: {
          type: 'object',
          properties: {
            login: { type: 'string' },
            supervisor: { type: 'string' },
            gerente: { type: 'string' },
            capataz: { type: 'string' },
            infraestrutura: { type: 'string' },
          },
        },
      },
    },
  },
};

export const frontendRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const desktopInterfaces = {
    supervisor: {
      title: 'PecSync - Supervisor',
      userName: 'Supervisor',
      interfaceRole: 'supervisor',
    },
    gerente: {
      title: 'PecSync - Gerente',
      userName: 'Gerente',
      interfaceRole: 'gerente',
    },
  };

  function renderDesktop(reply: FastifyReply, role: DesktopRole, page: DesktopPage) {
    const interfaceConfig = desktopInterfaces[role];
    const pageConfig = desktopPages[page];

    return reply.view('desktop/dashboard.ejs', {
      ...interfaceConfig,
      title: `${interfaceConfig.title} - ${pageConfig.title}`,
      activePage: page,
      pageTitle: pageConfig.title,
      pageDescription: pageConfig.description,
    });
  }

  function renderMobile(reply: FastifyReply, role: MobileRole, page: MobilePage) {
    const isInfra = role === 'infra';
    const view = isInfra ? 'mobile/infra-home.ejs' : 'mobile/capataz-home.ejs';
    const roleLabel = isInfra ? 'Infraestrutura' : 'Capataz';

    return reply.view(view, {
      title: `PecSync - ${roleLabel} - ${mobilePages[page].title}`,
      activePage: page,
      userName: roleLabel,
      mobileRole: role,
    });
  }

  fastify.get('/', async (_request, reply) => {
    return reply.redirect('/login');
  });

  fastify.get('/api', { schema: apiInfoSchema }, async (_request, reply) => {
    return reply.send({
      name: 'PecSync API',
      docs: '/docs',
      endpoints: {
        login: 'POST /api/login',
        refresh: 'POST /api/refresh',
        cadastro: 'POST /api/cadastro',
        registros: '/api/registros',
        exportacaoRegistros: 'GET /api/registros/exportacao',
        tarefas: '/api/tarefas',
        chamados: '/api/chamados',
        anexosUpload: 'POST /api/anexos/upload',
      },
      frontend: {
        login: '/login',
        supervisor: '/app/desktop/supervisor',
        gerente: '/app/desktop/gerente',
        capataz: '/app/mobile/capataz',
        infraestrutura: '/app/mobile/infra',
      },
    });
  });

  fastify.get('/api/health', async (_request, reply) => {
    return reply.send({ ok: true });
  });

  fastify.get('/login', async (_request, reply) => {
    return reply.view('auth/login.ejs', {
      title: 'PecSync - Login',
    });
  });

  fastify.get<{ Querystring: AdminLoginQuery }>('/login/admin', async (request, reply) => {
    const selectedProfile = request.query.perfil === 'gerente' ? 'gerente' : 'supervisor';

    return reply.view('auth/login-admin.ejs', {
      title: 'PecSync - Acesso administrativo',
      selectedProfile,
    });
  });

  fastify.get<{ Querystring: OperationalLoginQuery }>('/login/capataz', async (request, reply) => {
    const selectedProfile = request.query.perfil === 'infraestrutura' ? 'infraestrutura' : 'capataz';

    return reply.view('auth/login-capataz.ejs', {
      title: 'PecSync - Acesso operacional',
      selectedProfile,
    });
  });

  fastify.get('/app/desktop/dashboard', async (_request, reply) => {
    return reply.redirect('/app/desktop/supervisor');
  });

  fastify.get('/app/desktop/supervisor', async (_request, reply) => {
    return renderDesktop(reply, 'supervisor', 'dashboard');
  });

  fastify.get('/app/desktop/gerente', async (_request, reply) => {
    return renderDesktop(reply, 'gerente', 'dashboard');
  });

  fastify.get('/app/desktop/supervisor/:page', async (request, reply) => {
    const page = (request.params as { page: string }).page as DesktopPage;
    if (!(page in desktopPages)) {
      return reply.redirect('/app/desktop/supervisor');
    }
    return renderDesktop(reply, 'supervisor', page);
  });

  fastify.get('/app/desktop/gerente/:page', async (request, reply) => {
    const page = (request.params as { page: string }).page as DesktopPage;
    if (!(page in desktopPages) || page === 'tarefas') {
      return reply.redirect('/app/desktop/gerente');
    }
    return renderDesktop(reply, 'gerente', page);
  });

  fastify.get('/app/mobile/capataz', async (_request, reply) => {
    return renderMobile(reply, 'capataz', 'home');
  });

  fastify.get('/app/mobile/capataz/:page', async (request, reply) => {
    const page = (request.params as { page: string }).page as MobilePage;
    if (!(page in mobilePages)) {
      return reply.redirect('/app/mobile/capataz');
    }
    return renderMobile(reply, 'capataz', page);
  });

  fastify.get('/app/mobile/infra', async (_request, reply) => {
    return renderMobile(reply, 'infra', 'home');
  });

  fastify.get('/app/mobile/infra/:page', async (request, reply) => {
    const page = (request.params as { page: string }).page as MobilePage;
    if (!(page in mobilePages) || page === 'manejo' || page === 'tarefas') {
      return reply.redirect('/app/mobile/infra');
    }
    return renderMobile(reply, 'infra', page);
  });
};
