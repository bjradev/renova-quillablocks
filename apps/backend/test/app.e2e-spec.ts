import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';

const ADDRESS = `G${'A'.repeat(55)}`;
const ID = '3f1d0c1e-6f0a-4a53-9a53-0f3f7f1d2b11';

const session = {
  id: ID,
  email: 'ana@correo.com',
  displayName: null,
  disabled: false,
  wallet: { address: ADDRESS, network: 'testnet', custody: 'internal' },
  isSuperAdmin: false,
  permissions: [],
  institution: null,
};
const institution = {
  name: 'Fundación Ñandú',
  contactEmail: 'ANA@correo.com',
  phoneCountry: 'CO',
  phoneNumber: '300 123 4567',
  instagram: '',
  website: '',
};

describe('Cuentas (e2e)', () => {
  let app: INestApplication<App>;
  const rpc = vi.fn();
  const pollar = vi.fn();

  const post = (path: string, token = 'token') =>
    request(app.getHttpServer())
      .post(path)
      .set('Authorization', `Bearer ${token}`);
  const pollarAnswers = (status: number, body: unknown) =>
    pollar.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify(body), { status })),
    );

  beforeEach(async () => {
    vi.stubEnv('FRONTEND_URL', 'http://localhost:3000');
    vi.stubEnv('SUPABASE_URL', 'http://localhost:9999');
    vi.stubEnv('SUPABASE_SECRET_KEY', 'secreta');
    vi.stubEnv('POLLAR_SECRET_KEY', 'sec_testnet_x');
    vi.stubGlobal('fetch', pollar);
    pollarAnswers(200, {
      content: {
        userId: 'usr_1',
        wallet: { type: 'internal', address: ADDRESS },
        profile: { mail: 'Ana@Correo.com' },
      },
    });
    rpc.mockImplementation((name: string) =>
      Promise.resolve({
        data: name === 'get_user_session' ? session : ID,
        error: null,
      }),
    );

    const { AppModule } = await import('../src/app.module.js');
    const { DATABASE } = await import('../src/database/database.module.js');
    const { setupApp } = await import('../src/setup.js');
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DATABASE)
      .useValue({ rpc })
      .compile();
    app = module.createNestApplication();
    app.useLogger(false);
    setupApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it('rechaza peticiones sin sesión', async () => {
    await request(app.getHttpServer()).post('/auth/session').expect(401);
    expect(pollar).not.toHaveBeenCalled();
  });

  it('rechaza un token inválido y no toca la base', async () => {
    pollarAnswers(401, { code: 'SDK_AUTH_INVALID_TOKEN' });
    await post('/auth/session').expect(401);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('crea la cuenta con los datos de Pollar, no con los del navegador', async () => {
    const response = await post('/auth/session')
      .send({ pollarUserId: 'otro', wallet: 'falsa' })
      .expect(200);
    expect(response.body).toEqual(session);
    expect(rpc).toHaveBeenCalledWith(
      'sync_user_session',
      expect.objectContaining({
        p_pollar_user_id: 'usr_1',
        p_email: 'ana@correo.com',
        p_wallet_address: ADDRESS,
        p_wallet_custody: 'internal',
      }),
    );
  });

  it('valida cada token una sola vez, salvo que falte la wallet', async () => {
    await post('/auth/session').expect(200);
    await post('/auth/session').expect(200);
    expect(pollar).toHaveBeenCalledTimes(1);

    pollarAnswers(200, { content: { userId: 'usr_2', wallet: null } });
    await post('/auth/session', 'nuevo').expect(200);
    await post('/auth/session', 'nuevo').expect(200);
    expect(pollar).toHaveBeenCalledTimes(3);
  });

  it('no abre sesión a una cuenta desactivada', async () => {
    rpc.mockResolvedValue({
      data: { ...session, disabled: true },
      error: null,
    });
    await post('/auth/session').expect(403);
  });

  it('registra una organización y limpia los datos', async () => {
    await post('/institutions').send(institution).expect(201);
    expect(rpc).toHaveBeenCalledWith(
      'register_institution',
      expect.objectContaining({
        p_user_id: ID,
        p_slug: 'fundacion-nandu',
        p_contact_email: 'ana@correo.com',
        p_phone_number: '3001234567',
        p_instagram: null,
        p_website: null,
      }),
    );
  });

  it('agrega un sufijo si el nombre ya existe', async () => {
    const slugs: string[] = [];
    rpc.mockImplementation((name: string, args: { p_slug: string }) => {
      if (name === 'register_institution') {
        slugs.push(args.p_slug);
        if (slugs.length === 1) {
          return Promise.resolve({ error: { code: '23505', message: 'slug' } });
        }
      }
      return Promise.resolve({ data: session, error: null });
    });
    await post('/institutions').send(institution).expect(201);
    expect(slugs[1]).toMatch(/^fundacion-nandu-[0-9a-f]{6}$/);
  });

  it('explica los errores en español', async () => {
    const invalid = await post('/institutions')
      .send({ ...institution, contactEmail: 'x' })
      .expect(400);
    expect(invalid.body.message).toBe('Ingresa un correo válido');

    rpc.mockImplementation((name: string) =>
      Promise.resolve(
        name === 'register_institution'
          ? { error: { code: 'P0001', message: 'ALREADY_MEMBER' } }
          : { data: session, error: null },
      ),
    );
    await post('/institutions').send(institution).expect(409);
  });

  it('solo acepta peticiones desde el frontend', async () => {
    const response = await request(app.getHttpServer())
      .options('/auth/session')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Headers', 'authorization');
    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
    expect(response.headers['access-control-allow-headers']).toContain(
      'Authorization',
    );
  });
});
