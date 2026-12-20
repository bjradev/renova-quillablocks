import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../config/env.js';

const API_URL = 'https://dev.api.trustlesswork.com';
const TIMEOUT_MS = 20_000;

const unsignedSchema = z.object({ unsignedTransaction: z.string().min(1) });

export interface DeployEscrowInput {
  campaignId: string;
  title: string;
  signer: string;
  serviceProvider: string;
  approver: string;
  releaseSigner: string;
  disputeResolver: string;
  platform: string;
  assetIssuer: string;
  milestones: { title: string; amountUsdc: number; receiver: string }[];
}

/** Trustless Work (V1, testnet): arma transacciones sin firmar. Firma la wallet de cada persona. */
@Injectable()
export class TrustlessWorkService {
  private readonly logger = new Logger(TrustlessWorkService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  deploy(input: DeployEscrowInput) {
    return this.build('/deployer/multi-release', {
      signer: input.signer,
      engagementId: input.campaignId,
      title: input.title,
      description: `Campaña Renova ${input.campaignId}`,
      roles: {
        approver: input.approver,
        serviceProvider: input.serviceProvider,
        platformAddress: input.platform,
        releaseSigner: input.releaseSigner,
        disputeResolver: input.disputeResolver,
      },
      platformFee: 0,
      milestones: input.milestones.map((milestone) => ({
        description: milestone.title,
        amount: milestone.amountUsdc,
        receiver: milestone.receiver,
      })),
      trustline: { address: input.assetIssuer, symbol: 'USDC' },
    });
  }

  fund(contractId: string, signer: string, amountUsdc: number) {
    return this.build('/escrow/multi-release/fund-escrow', {
      contractId,
      signer,
      amount: amountUsdc,
    });
  }

  /** Deja en el contrato la huella de la evidencia, nunca los archivos. */
  submitEvidence(
    contractId: string,
    signer: string,
    milestoneIndex: number,
    fingerprint: string,
  ) {
    return this.build('/escrow/multi-release/change-milestone-status', {
      contractId,
      milestoneIndex: String(milestoneIndex),
      newEvidence: `sha256:${fingerprint}`,
      newStatus: 'evidencia-enviada',
      serviceProvider: signer,
    });
  }

  /** Renova acepta la evidencia de un entregable. Todavía no mueve dinero. */
  approveMilestone(contractId: string, approver: string, index: number) {
    return this.build('/escrow/multi-release/approve-milestone', {
      contractId,
      milestoneIndex: String(index),
      approver,
    });
  }

  /** Entrega a la organización el dinero de un entregable ya aprobado. */
  releaseMilestone(contractId: string, releaseSigner: string, index: number) {
    return this.build('/escrow/multi-release/release-milestone-funds', {
      contractId,
      milestoneIndex: String(index),
      releaseSigner,
    });
  }

  /**
   * La wallet envía la transacción por su cuenta, no por Trustless Work: sin este aviso
   * su índice no conoce el escrow y rechaza fondearlo (`Escrow not found`).
   */
  async index(txHash: string): Promise<void> {
    await this.send('PUT', '/indexer/update-from-txhash', { txHash });
  }

  private async build(path: string, body: unknown): Promise<string> {
    const text = await this.send('POST', path, body);
    return unsignedSchema.parse(JSON.parse(text)).unsignedTransaction;
  }

  private async send(
    method: 'POST' | 'PUT',
    path: string,
    body: unknown,
  ): Promise<string> {
    let response: Response;
    try {
      response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.config.get('TRUSTLESS_WORK_API_KEY', {
            infer: true,
          }),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      this.logger.error(`${path}: ${String(error)}`);
      throw new BadGatewayException(
        'El servicio de fondos protegidos no respondió. Inténtalo de nuevo.',
      );
    }
    const text = await response.text();
    if (!response.ok) {
      this.logger.error(`${path}: ${response.status} ${text.slice(0, 500)}`);
      throw new BadGatewayException(explain(text));
    }
    return text;
  }
}

function explain(error: string): string {
  if (/trustline/i.test(error)) {
    return 'Una de las billeteras todavía no puede recibir USDC. Activa USDC en Pollar e inténtalo de nuevo.';
  }
  if (/balance|insufficient|not enough/i.test(error)) {
    return 'Tu billetera no tiene USDC suficiente para este aporte.';
  }
  return 'No pudimos preparar la transacción. Inténtalo de nuevo.';
}
