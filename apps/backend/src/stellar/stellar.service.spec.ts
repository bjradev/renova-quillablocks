import {
  Account,
  Asset,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
} from '@stellar/stellar-sdk';
import { findContractId, StellarService } from './stellar.service.js';

const CONTRACT = `C${'A'.repeat(55)}`;
const donor = Keypair.random();
const transaction = new TransactionBuilder(
  new Account(donor.publicKey(), '1'),
  { fee: '100', networkPassphrase: Networks.TESTNET },
)
  .addOperation(
    Operation.payment({
      destination: Keypair.random().publicKey(),
      asset: Asset.native(),
      amount: '1',
    }),
  )
  .setTimeout(60)
  .build();

describe('StellarService', () => {
  const stellar = new StellarService();
  const hash = stellar.hashOf(transaction.toXDR());
  const horizon = (answers: Record<string, unknown>) =>
    vi.stubGlobal('fetch', (url: string) => {
      const body = answers[url.split('/').pop()!];
      return Promise.resolve(
        new Response(JSON.stringify(body ?? {}), { status: body ? 200 : 404 }),
      );
    });
  afterEach(() => vi.unstubAllGlobals());

  it('firmar no cambia la huella', () => {
    transaction.sign(donor);
    expect(stellar.hashOf(transaction.toXDR())).toBe(hash);
  });

  it('reconoce la transacción aunque Pollar la haya patrocinado', async () => {
    const outer = 'b'.repeat(64);
    horizon({
      [outer]: {
        hash: outer,
        successful: true,
        inner_transaction: { hash },
      },
    });
    expect(await stellar.find(hash)).toBeNull();
    expect(await stellar.find(hash, outer)).toEqual({
      hash: outer,
      successful: true,
    });
  });

  it('no acepta el hash de otra transacción', async () => {
    const other = 'c'.repeat(64);
    horizon({ [other]: { hash: other, successful: true } });
    expect(await stellar.find(hash, other)).toBeNull();
  });

  it('encuentra el contrato en la respuesta del despliegue', () => {
    expect(findContractId(CONTRACT)).toBe(CONTRACT);
    expect(
      findContractId([
        ['x', null],
        [CONTRACT, {}],
      ]),
    ).toBe(CONTRACT);
    expect(findContractId({ a: 1 })).toBeNull();
  });
});
