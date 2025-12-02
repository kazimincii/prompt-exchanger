/**
 * Vault/Secrets Manager Service
 * Supports AWS Secrets Manager and HashiCorp Vault
 */

import { SecretsManagerClient, GetSecretValueCommand, PutSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { logger } from '../utils/logger';

interface SecretConfig {
  provider: 'aws' | 'vault';
  region?: string;
  vaultUrl?: string;
  vaultToken?: string;
}

export class VaultService {
  private config: SecretConfig;
  private awsClient?: SecretsManagerClient;

  constructor(config?: Partial<SecretConfig>) {
    this.config = {
      provider: (process.env.SECRET_PROVIDER as 'aws' | 'vault') || 'aws',
      region: process.env.AWS_REGION || 'us-east-1',
      vaultUrl: process.env.VAULT_URL,
      vaultToken: process.env.VAULT_TOKEN,
      ...config,
    };

    if (this.config.provider === 'aws') {
      this.awsClient = new SecretsManagerClient({ region: this.config.region });
    }
  }

  /**
   * Get secret value
   */
  async getSecret(secretName: string): Promise<string> {
    try {
      if (this.config.provider === 'aws') {
        return await this.getAWSSecret(secretName);
      } else {
        return await this.getVaultSecret(secretName);
      }
    } catch (error: any) {
      logger.error('Failed to get secret', { secretName, error: error.message });
      throw new Error(`Failed to retrieve secret: ${secretName}`);
    }
  }

  /**
   * Set/Update secret value
   */
  async setSecret(secretName: string, secretValue: string): Promise<void> {
    try {
      if (this.config.provider === 'aws') {
        await this.setAWSSecret(secretName, secretValue);
      } else {
        await this.setVaultSecret(secretName, secretValue);
      }

      logger.info('Secret updated successfully', { secretName });
    } catch (error: any) {
      logger.error('Failed to set secret', { secretName, error: error.message });
      throw new Error(`Failed to set secret: ${secretName}`);
    }
  }

  /**
   * Rotate secret (generates new value and updates)
   */
  async rotateSecret(secretName: string): Promise<string> {
    const newSecret = this.generateSecureSecret();
    await this.setSecret(secretName, newSecret);

    logger.info('Secret rotated successfully', { secretName });
    return newSecret;
  }

  /**
   * AWS Secrets Manager - Get Secret
   */
  private async getAWSSecret(secretName: string): Promise<string> {
    if (!this.awsClient) {
      throw new Error('AWS Secrets Manager client not initialized');
    }

    const command = new GetSecretValueCommand({ SecretId: secretName });
    const response = await this.awsClient.send(command);

    if (response.SecretString) {
      return response.SecretString;
    }

    throw new Error('Secret value not found');
  }

  /**
   * AWS Secrets Manager - Set Secret
   */
  private async setAWSSecret(secretName: string, secretValue: string): Promise<void> {
    if (!this.awsClient) {
      throw new Error('AWS Secrets Manager client not initialized');
    }

    const command = new PutSecretValueCommand({
      SecretId: secretName,
      SecretString: secretValue,
    });

    await this.awsClient.send(command);
  }

  /**
   * HashiCorp Vault - Get Secret
   */
  private async getVaultSecret(secretPath: string): Promise<string> {
    if (!this.config.vaultUrl || !this.config.vaultToken) {
      throw new Error('Vault configuration missing');
    }

    const response = await fetch(`${this.config.vaultUrl}/v1/secret/data/${secretPath}`, {
      headers: {
        'X-Vault-Token': this.config.vaultToken,
      },
    });

    if (!response.ok) {
      throw new Error(`Vault API error: ${response.status}`);
    }

    const data = await response.json() as { data: { data: { value: string } } };
    return data.data.data.value;
  }

  /**
   * HashiCorp Vault - Set Secret
   */
  private async setVaultSecret(secretPath: string, secretValue: string): Promise<void> {
    if (!this.config.vaultUrl || !this.config.vaultToken) {
      throw new Error('Vault configuration missing');
    }

    const response = await fetch(`${this.config.vaultUrl}/v1/secret/data/${secretPath}`, {
      method: 'POST',
      headers: {
        'X-Vault-Token': this.config.vaultToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: { value: secretValue },
      }),
    });

    if (!response.ok) {
      throw new Error(`Vault API error: ${response.status}`);
    }
  }

  /**
   * Generate secure random secret
   */
  private generateSecureSecret(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let secret = '';

    const randomValues = new Uint8Array(length);
    crypto.getRandomValues(randomValues);

    for (let i = 0; i < length; i++) {
      secret += chars[randomValues[i] % chars.length];
    }

    return secret;
  }

  /**
   * Schedule automatic rotation
   */
  async scheduleRotation(secretName: string, intervalDays: number = 90): Promise<void> {
    const rotateInterval = intervalDays * 24 * 60 * 60 * 1000;

    setInterval(async () => {
      try {
        await this.rotateSecret(secretName);
        logger.info('Scheduled secret rotation completed', { secretName });
      } catch (error: any) {
        logger.error('Scheduled rotation failed', { secretName, error: error.message });
      }
    }, rotateInterval);

    logger.info('Secret rotation scheduled', { secretName, intervalDays });
  }
}

// Singleton instance
let vaultService: VaultService | null = null;

export const getVaultService = (): VaultService => {
  if (!vaultService) {
    vaultService = new VaultService();
  }
  return vaultService;
};
