import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { prisma } from './database';
import { logger } from '../utils/logger';
import { OAuthProviderType } from '@prisma/client';

// Serialize user for the session
passport.serializeUser((user: any, done) => {
  done(null, user.userId || user.id);
});

// Deserialize user from the session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (user) {
      const tokenPayload = {
        userId: user.id,
        id: user.id,
        email: user.email,
        role: user.role,
      };
      done(null, tokenPayload);
    } else {
      done(null, null);
    }
  } catch (error) {
    logger.error('Passport deserialize error:', error);
    done(error, null);
  }
});

/**
 * Find or create user from OAuth profile
 */
async function findOrCreateOAuthUser(
  provider: OAuthProviderType,
  providerId: string,
  email: string,
  profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    accessToken?: string;
    refreshToken?: string;
  }
) {
  // Check if OAuth provider link exists
  let oauthProvider = await prisma.oAuthProvider.findUnique({
    where: {
      provider_providerId: {
        provider,
        providerId,
      },
    },
    include: { user: true },
  });

  if (oauthProvider) {
    // Update tokens if provided
    if (profile.accessToken || profile.refreshToken) {
      await prisma.oAuthProvider.update({
        where: { id: oauthProvider.id },
        data: {
          accessToken: profile.accessToken,
          refreshToken: profile.refreshToken,
          avatar: profile.avatar,
        },
      });
    }
    return oauthProvider.user;
  }

  // Check if user exists with this email
  let user = await prisma.user.findUnique({
    where: { email },
  });

  if (user) {
    // Link OAuth provider to existing user
    await prisma.oAuthProvider.create({
      data: {
        userId: user.id,
        provider,
        providerId,
        email,
        avatar: profile.avatar,
        accessToken: profile.accessToken,
        refreshToken: profile.refreshToken,
      },
    });

    logger.info('OAuth provider linked to existing user', { userId: user.id, provider });
    return user;
  }

  // Create new user with OAuth provider
  user = await prisma.user.create({
    data: {
      email,
      passwordHash: '', // No password for OAuth users
      firstName: profile.firstName,
      lastName: profile.lastName,
      avatar: profile.avatar,
      isEmailVerified: true, // OAuth emails are verified
      provider: provider.toLowerCase(),
      oauthProviders: {
        create: {
          provider,
          providerId,
          email,
          avatar: profile.avatar,
          accessToken: profile.accessToken,
          refreshToken: profile.refreshToken,
        },
      },
    },
  });

  logger.info('New user created via OAuth', { userId: user.id, provider });
  return user;
}

// Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/v1/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) {
            logger.warn('Google OAuth: No email in profile', { profileId: profile.id });
            return done(new Error('No email found in Google profile'), undefined);
          }

          const user = await findOrCreateOAuthUser(
            OAuthProviderType.GOOGLE,
            profile.id,
            email,
            {
              firstName: profile.name?.givenName || profile.displayName,
              lastName: profile.name?.familyName || '',
              avatar: profile.photos?.[0]?.value,
              accessToken,
              refreshToken,
            }
          );

          const tokenPayload = {
            userId: user.id,
            id: user.id,
            email: user.email,
            role: user.role,
          };

          return done(null, tokenPayload as any);
        } catch (error) {
          logger.error('Google OAuth error:', error);
          return done(error as Error, undefined);
        }
      }
    )
  );
  logger.info('Google OAuth strategy configured');
} else {
  logger.warn('Google OAuth not configured: Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET');
}

// GitHub Strategy
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: process.env.GITHUB_CALLBACK_URL || '/api/v1/auth/github/callback',
        scope: ['user:email'],
      },
      async (accessToken: string, refreshToken: string, profile: any, done: any) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) {
            logger.warn('GitHub OAuth: No email in profile', { profileId: profile.id });
            return done(new Error('No email found in GitHub profile'), null);
          }

          const user = await findOrCreateOAuthUser(
            OAuthProviderType.GITHUB,
            profile.id,
            email,
            {
              firstName: profile.displayName || profile.username,
              lastName: '',
              avatar: profile.photos?.[0]?.value,
              accessToken,
              refreshToken,
            }
          );

          const tokenPayload = {
            userId: user.id,
            id: user.id,
            email: user.email,
            role: user.role,
          };

          return done(null, tokenPayload);
        } catch (error) {
          logger.error('GitHub OAuth error:', error);
          return done(error, null);
        }
      }
    )
  );
  logger.info('GitHub OAuth strategy configured');
} else {
  logger.warn('GitHub OAuth not configured: Missing GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET');
}

export default passport;
