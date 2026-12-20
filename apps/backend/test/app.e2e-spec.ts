import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  Account,
  Asset,
  Networks,
  Operation,
  StrKey,
  TransactionBuilder,
} from '@stellar/stellar-sdk';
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
  profile: null,
  isSuperAdmin: false,
  permissions: [],
  institution: null,
};
const withInstitution = {
  ...session,
  institution: {
    id: ID,
    slug: 'org',
    name: 'Org',
    contactEmail: 'ana@correo.com',
    avatarColor: 'lime',
    memberRole: 'owner',
    status: 'pending',
    sealIssuedAt: null,
    financePassed: true,
    trainingCompleted: true,
    sealSubmitted: false,
    reviewNotes: null,
    watchedVideoIds: [],
  },
};
const profile = {
  firstName: 'Ana',
  lastName: 'Ruiz',
  documentType: 'CC',
  documentNumber: '1.234.567-8',
  address: 'Cra 53 # 53-105',
  municipalityCode: '08001',
};
const institution = {
  name: 'Fundación Ñandú',
  contactEmail: 'ANA@correo.com',
  phoneCountry: 'CO',
  phoneNumber: '300 123 4567',
  instagram: '',
  website: '',
};

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  const rpc = vi.fn();
  const pollar = vi.fn();

  const post = (path: string, token = 'token') =>
    request(app.getHttpServer())
      .post(path)
      .set('Authorization', `Bearer ${token}`);
  const put = (path: string) =>
    request(app.getHttpServer()).put(path).set('Authorization', 'Bearer token');
  const pollarAnswers = (status: number, body: unknown) =>
    pollar.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify(body), { status })),
    );

  beforeEach(async () => {
    vi.stubEnv('FRONTEND_URL', 'http://localhost:3000');
    vi.stubEnv('SUPABASE_URL', 'http://localhost:9999');
    vi.stubEnv('SUPABASE_SECRET_KEY', 'secreta');
    vi.stubEnv('POLLAR_SECRET_KEY', 'sec_testnet_x');
    vi.stubEnv('TRUSTLESS_WORK_API_KEY', 'clave');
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
    expect(response.body).toEqual({ ...session, kycRequired: true });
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

  it('guarda los datos del responsable con el documento limpio', async () => {
    await put('/onboarding/profile').send(profile).expect(200);
    expect(rpc).toHaveBeenCalledWith(
      'save_person_profile',
      expect.objectContaining({
        p_user_id: ID,
        p_document_number: '12345678',
        p_municipality_code: '08001',
      }),
    );
    const invalid = await put('/onboarding/profile')
      .send({ ...profile, lastName: ' ' })
      .expect(400);
    expect(invalid.body.message).toBe('Escribe el apellido');
    const noCity = await put('/onboarding/profile')
      .send({ ...profile, municipalityCode: '' })
      .expect(400);
    expect(noCity.body.message).toBe('Elige la ciudad o municipio');
  });

  it('no guarda el KYC sin los datos del responsable', async () => {
    await put('/onboarding/kyc').send({ status: 'approved' }).expect(409);
  });

  it('la solicitud exige organización y explica qué falta', async () => {
    await post('/onboarding/seal-application').expect(403);

    rpc.mockImplementation((name: string) =>
      Promise.resolve(
        name === 'submit_seal_application'
          ? { error: { code: 'P0001', message: 'KYC_PENDING' } }
          : { data: withInstitution, error: null },
      ),
    );
    const response = await post('/onboarding/seal-application').expect(409);
    expect(response.body.message).toContain('verifica la identidad');
    expect(rpc).toHaveBeenCalledWith('submit_seal_application', {
      p_user_id: ID,
      p_institution_id: ID,
      p_require_kyc: true,
    });
  });

  it('califica la evaluación en la base de datos', async () => {
    rpc.mockImplementation((name: string) =>
      Promise.resolve({
        data:
          name === 'submit_quiz'
            ? { passed: false, wrongQuestionIds: ['evidence'] }
            : withInstitution,
        error: null,
      }),
    );
    const response = await post('/onboarding/quiz')
      .send({ quizId: 'finance', answers: { evidence: 'none' } })
      .expect(200);
    expect(response.body).toMatchObject({
      passed: false,
      wrongQuestionIds: ['evidence'],
    });
  });

  it('muestra las campañas sin pedir sesión', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    await request(app.getHttpServer()).get('/campaigns').expect(200, []);
    await request(app.getHttpServer())
      .get('/institution/campaigns')
      .expect(401);
  });

  it('prepara la donación con el monto que calcula la base', async () => {
    const address = StrKey.encodeEd25519PublicKey(Buffer.alloc(32, 1));
    const unsignedTransaction = new TransactionBuilder(
      new Account(address, '1'),
      { fee: '100', networkPassphrase: Networks.TESTNET },
    )
      .addOperation(
        Operation.payment({
          destination: address,
          asset: Asset.native(),
          amount: '5',
        }),
      )
      .setTimeout(0)
      .build()
      .toXDR();
    const verified = pollar.getMockImplementation()!;
    pollar.mockImplementation((url: string) =>
      String(url).includes('trustlesswork')
        ? Promise.resolve(
            new Response(JSON.stringify({ unsignedTransaction }), {
              status: 201,
            }),
          )
        : (verified() as Promise<Response>),
    );
    const quote = { contractId: 'C1', signer: address, amountUsdc: 5 };
    rpc.mockImplementation((name: string, args: { p_tx_hash?: string }) =>
      Promise.resolve({
        data:
          name === 'create_donation'
            ? { ...quote, transactionId: args.p_tx_hash ? ID : null }
            : session,
        error: null,
      }),
    );

    const response = await post(`/campaigns/${ID}/donations`)
      .send({ amountCop: 20000 })
      .expect(201);
    expect(response.body).toEqual({
      transactionId: ID,
      unsignedXdr: unsignedTransaction,
    });
    const call = pollar.mock.calls.find(([url]) =>
      String(url).includes('trustlesswork'),
    )!;
    expect(JSON.parse((call[1] as { body: string }).body)).toEqual({
      contractId: 'C1',
      signer: address,
      amount: 5,
    });
  });

  it('explica por qué no se puede donar', async () => {
    rpc.mockImplementation((name: string) =>
      Promise.resolve(
        name === 'create_donation'
          ? { error: { code: 'P0001', message: 'ESCROW_NOT_READY' } }
          : { data: session, error: null },
      ),
    );
    const response = await post(`/campaigns/${ID}/donations`)
      .send({ amountCop: 20000 })
      .expect(409);
    expect(response.body.message).toContain('fondo protegido');
    await post(`/campaigns/${ID}/donations`).send({ amountCop: 5 }).expect(400);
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
