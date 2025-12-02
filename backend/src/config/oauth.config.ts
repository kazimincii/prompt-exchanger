import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: '/auth/google/callback',
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error('No email found in Google profile'), undefined);
        }

        const user = await prisma.user.upsert({
          where: { email },
          update: { provider: 'google' },
          create: {
            email,
            firstName: profile.name?.givenName || profile.displayName,
            lastName: profile.name?.familyName || '',
            provider: 'google',
            passwordHash: '', // OAuth users don't have password
            isEmailVerified: true,
          },
        });

        await prisma.auditLog.create({
          data: {
            userId: user.id,
            action: 'OAUTH_LOGIN',
            details: { profileId: profile.id, provider: 'google' },
          },
        });

        // Create TokenPayload-compatible object
        const tokenPayload = {
          userId: user.id,
          id: user.id,
          email: user.email,
          role: user.role,
        };

        done(null, tokenPayload as any);
      } catch (error) {
        done(error as Error, undefined);
      }
    }
  )
);

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      callbackURL: '/auth/github/callback',
    },
    async (_accessToken: string, _refreshToken: string, profile: any, done: any) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error('No email found in GitHub profile'), undefined);
        }

        const user = await prisma.user.upsert({
          where: { email },
          update: { provider: 'github' },
          create: {
            email,
            firstName: profile.displayName || profile.username,
            lastName: '',
            provider: 'github',
            passwordHash: '', // OAuth users don't have password
            isEmailVerified: true,
          },
        });

        await prisma.auditLog.create({
          data: {
            userId: user.id,
            action: 'OAUTH_LOGIN',
            details: { profileId: profile.id, provider: 'github' },
          },
        });

        // Create TokenPayload-compatible object
        const tokenPayload = {
          userId: user.id,
          id: user.id,
          email: user.email,
          role: user.role,
        };

        done(null, tokenPayload as any);
      } catch (error) {
        done(error as Error, undefined);
      }
    }
  )
);
