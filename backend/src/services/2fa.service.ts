import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

export class TwoFactorAuthService {
  generateSecret(email: string) {
    const secret = speakeasy.generateSecret({
      name: `FluxAI (${email})`,
      length: 32,
    });

    return {
      secret: secret.base32,
      otpauth_url: secret.otpauth_url,
    };
  }

  async generateQRCode(otpauth_url: string): Promise<string> {
    return await QRCode.toDataURL(otpauth_url);
  }

  generateBackupCodes(): string[] {
    return Array.from({ length: 10 }, () =>
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );
  }

  verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });
  }
}
