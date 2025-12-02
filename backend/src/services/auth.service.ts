import { prisma } from '../config/database';
import { hashPassword, comparePassword } from '../lib/password';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../lib/jwt';
import { Role } from '@prisma/client';

interface RegisterInput {
  email: string;
  password: string;
  username?: string;
  firstName?: string;
  lastName?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

export class AuthService {
  async register(input: RegisterInput, meta?: RequestMeta) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Check username if provided
    if (input.username) {
      const existingUsername = await prisma.user.findUnique({
        where: { username: input.username },
      });

      if (existingUsername) {
        throw new Error('Username already taken');
      }
    }

    // Hash password
    const passwordHash = await hashPassword(input.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        username: input.username,
        firstName: input.firstName,
        lastName: input.lastName,
        role: Role.USER,
        credits: 100, // Welcome credits
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        credits: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Save refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        deviceName: meta?.userAgent,
      },
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async login(input: LoginInput, meta?: RequestMeta) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValid = await comparePassword(input.password, user.passwordHash);

    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Save refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        deviceName: meta?.userAgent,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        credits: user.credits,
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(oldRefreshToken: string, meta?: RequestMeta) {
    // Verify token
    let payload;
    try {
      payload = verifyRefreshToken(oldRefreshToken);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }

    // Check if token exists in database
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: oldRefreshToken },
    });

    if (!tokenRecord) {
      throw new Error('Refresh token not found');
    }

    // Check if token is expired
    if (tokenRecord.expiresAt < new Date()) {
      // Delete expired token
      await prisma.refreshToken.delete({
        where: { token: oldRefreshToken },
      });
      throw new Error('Refresh token expired');
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Generate new tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Delete old refresh token
    await prisma.refreshToken.delete({
      where: { token: oldRefreshToken },
    });

    // Save new refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        deviceName: meta?.userAgent,
        lastUsedAt: new Date(),
      },
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async logout(refreshToken: string, allDevices = false) {
    const token = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!token) return { success: true };

    if (allDevices) {
      await prisma.refreshToken.deleteMany({
        where: { userId: token.userId },
      });
    } else {
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }

    return { success: true };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        role: true,
        credits: true,
        isEmailVerified: true,
        language: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }
}
