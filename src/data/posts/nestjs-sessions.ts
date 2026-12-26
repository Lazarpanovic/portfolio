import type { PostSource } from "../blogs";

export const nestjsSessions: PostSource = {
  slug: "how-i-handle-user-sessions-in-nestjs",
  title: "NestJS Refresh Token Rotation and Session Management",
  excerpt:
    "Store sessions in PostgreSQL, rotate refresh tokens, detect stolen ones, survive two open tabs and let users sign out of a single device.",
  category: "NestJS",
  featured: false,
  seoTitle: "NestJS Refresh Token Rotation with Reuse Detection",
  seoDescription:
    "Build NestJS sessions with refresh token rotation, reuse detection, httpOnly cookies, logout per device and a safe refresh for multiple tabs. Full tested code.",
  keywords: [
    "NestJS refresh token",
    "refresh token rotation",
    "reuse detection",
    "NestJS sessions",
    "httpOnly cookie",
  ],
  related: [
    "auth-in-nestjs-with-jwt-refresh-tokens-and-email-verification",
    "nestjs-bullmq-one-job-at-a-time-in-order",
  ],
  intro:
    "A JWT on its own cannot be taken back. If a laptop is stolen or a password leaks, the token works until it expires. This guide gives your NestJS API real sessions: you can end one device or all of them, refresh tokens change on every use, and a stolen token shuts the session down.",
  versions: "NestJS 12, TypeORM 1.1, PostgreSQL",
  needs: [
    "A NestJS app with TypeORM, PostgreSQL and `@nestjs/jwt`",
    "Users who can log in. If you don’t have that yet, start with [authentication in NestJS](/blog/auth-in-nestjs-with-jwt-refresh-tokens-and-email-verification)",
  ],
  sections: [
    {
      heading: "How it works",
      blocks: [
        {
          type: "table",
          head: ["", "Access token", "Refresh token"],
          rows: [
            ["What it is", "A JWT", "32 random bytes"],
            ["Lives for", "15 minutes", "Up to 30 days, used once"],
            ["Browser keeps it in", "Memory", "An httpOnly cookie"],
            ["Server keeps", "Nothing", "A SHA-256 hash"],
          ],
        },
        "A session is one login on one device. Every refresh uses up the current refresh token and gives a new one for the same session.",
        "That is also how theft shows. If a token is used a second time, two parties have it: the user and someone else. You cannot tell which one is calling, so the safe answer is to end the session. [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2), the current security guidance for OAuth, describes the same idea.",
      ],
    },
    {
      heading: "Create the session tables",
      blocks: [
        "Sessions and refresh tokens are separate tables. Used tokens stay in the database, because without them you could not tell an old token from a made-up one.",
        {
          type: "code",
          label: "session.entities.ts",
          language: "ts",
          code: `import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('user_sessions')
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'user_agent', type: 'varchar', length: 300, nullable: true })
  userAgent: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt: Date | null;
}

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'session_id', type: 'uuid' })
  sessionId: string;

  @ManyToOne(() => UserSession, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'session_id' })
  session: UserSession;

  @Column({ name: 'token_hash', type: 'char', length: 64, unique: true })
  tokenHash: string;

  @Column({ name: 'used_at', type: 'timestamptz', nullable: true })
  usedAt: Date | null;
}`,
        },
        "The refresh token is not a JWT. It carries no information, so there is nothing to sign, and one lookup by its hash finds everything.",
        {
          type: "code",
          label: "token.util.ts",
          language: "ts",
          code: `import { createHash, randomBytes } from 'node:crypto';

export const generateToken = () => randomBytes(32).toString('base64url');

export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');`,
        },
      ],
    },
    {
      heading: "Start a session and rotate the refresh token",
      blocks: [
        "This is the heart of it:",
        {
          type: "code",
          label: "sessions.service.ts",
          language: "ts",
          code: `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  IsNull,
  LessThan,
  MoreThan,
  Not,
  Repository,
} from 'typeorm';
import { generateToken, hashToken } from '../auth/token.util.js';
import { RefreshToken, UserSession } from './session.entities.js';

const DAY = 24 * 60 * 60 * 1000;
export const SESSION_LIFETIME = 30 * DAY;

// two tabs may refresh with the same cookie at almost the same moment
const REUSE_GRACE = 10_000;

@Injectable()
export class SessionsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
    @InjectRepository(UserSession)
    private readonly sessions: Repository<UserSession>,
  ) {}

  async start(userId: string, userAgent?: string) {
    return this.dataSource.transaction(async (manager) => {
      const session = await manager.save(UserSession, {
        userId,
        userAgent: userAgent?.slice(0, 300) ?? null,
        expiresAt: new Date(Date.now() + SESSION_LIFETIME),
      });

      return this.issueTokens(manager, session);
    });
  }

  async refresh(refreshToken: string) {
    const tokens = await this.dataSource.transaction(async (manager) => {
      // the lock makes parallel requests with the same token wait in line
      const stored = await manager.findOne(RefreshToken, {
        where: { tokenHash: hashToken(refreshToken) },
        lock: { mode: 'pessimistic_write' },
      });
      if (!stored) return null;

      const session = await manager.findOneBy(UserSession, {
        id: stored.sessionId,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      });
      if (!session) return null;

      if (stored.usedAt) {
        const age = Date.now() - stored.usedAt.getTime();

        if (age > REUSE_GRACE) {
          // someone is replaying an old token: end the whole session
          await manager.update(UserSession, session.id, {
            revokedAt: new Date(),
          });
          return null;
        }
      } else {
        await manager.update(RefreshToken, stored.id, { usedAt: new Date() });
      }

      return this.issueTokens(manager, session);
    });

    // thrown outside the transaction, or the revocation would be rolled back
    if (!tokens) throw new UnauthorizedException('Session is not valid');
    return tokens;
  }

  // the rest of the class follows below
}`,
        },
        {
          type: "code",
          label: "sessions.service.ts",
          language: "ts",
          code: `  private async issueTokens(manager: EntityManager, session: UserSession) {
    const refreshToken = generateToken();

    await manager.insert(RefreshToken, {
      sessionId: session.id,
      tokenHash: hashToken(refreshToken),
    });

    const accessToken = await this.jwt.signAsync({
      sub: session.userId,
      sid: session.id,
    });

    return { accessToken, refreshToken, expiresAt: session.expiresAt };
  }`,
        },
        "Three details are easy to get wrong:",
        {
          type: "list",
          items: [
            "**The row lock.** `pessimistic_write` makes parallel requests with the same token wait for each other. Without it, two requests can both see an unused token.",
            "**The exception is thrown outside the transaction.** If you throw inside, PostgreSQL rolls everything back, including the line that ended the stolen session.",
            "**The grace period.** Two tabs often wake up and refresh with the same cookie. Without those 10 seconds, ordinary users would be signed out as thieves.",
          ],
        },
        {
          type: "note",
          text: "The grace period is a trade-off: a thief who is faster than 10 seconds also gets a token. If you control every client and they refresh one at a time, set it to zero.",
        },
      ],
    },
    {
      heading: "End one session or all of them",
      blocks: [
        {
          type: "code",
          label: "sessions.service.ts",
          language: "ts",
          code: `isActive(sessionId: string, userId: string) {
  return this.sessions.existsBy({
    id: sessionId,
    userId,
    revokedAt: IsNull(),
    expiresAt: MoreThan(new Date()),
  });
}

listActive(userId: string) {
  return this.sessions.find({
    where: { userId, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) },
    order: { createdAt: 'DESC' },
  });
}

async revoke(sessionId: string, userId: string) {
  await this.sessions.update(
    { id: sessionId, userId, revokedAt: IsNull() },
    { revokedAt: new Date() },
  );
}

async revokeAll(userId: string, exceptSessionId?: string) {
  await this.sessions.update(
    {
      userId,
      revokedAt: IsNull(),
      ...(exceptSessionId && { id: Not(exceptSessionId) }),
    },
    { revokedAt: new Date() },
  );
}

/** Run once a day. Refresh tokens go with their session (ON DELETE CASCADE). */
async deleteExpired() {
  await this.sessions.delete({ expiresAt: LessThan(new Date()) });
}`,
        },
        "Notice that `revoke` also takes the user ID. Without it, anyone who learns a session ID could sign that person out.",
        "Call `revokeAll(userId)` after a password reset. After a normal password change, call `revokeAll(userId, currentSessionId)`, so the person stays logged in on the device in their hands.",
        "Run `deleteExpired` once a day, for example with `@Cron` from `@nestjs/schedule`, or the tables will only grow.",
      ],
    },
    {
      heading: "Check the session on every request",
      blocks: [
        "The access token carries the session ID as `sid`. The strategy checks that the session is still active, so a sign-out works at once.",
        {
          type: "code",
          label: "jwt.strategy.ts",
          language: "ts",
          code: `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { SessionsService } from '../sessions/sessions.service.js';

export type CurrentUserType = { id: string; sessionId: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly sessions: SessionsService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: { sub: string; sid: string }) {
    if (!(await this.sessions.isActive(payload.sid, payload.sub))) {
      throw new UnauthorizedException('Session is not valid');
    }

    return { id: payload.sub, sessionId: payload.sid };
  }
}`,
        },
        "This costs one lookup by primary key per request, which is fine for most apps. If it ever shows up in your measurements, cache the answer in Redis for a few seconds and accept that sign-out is late by the same amount.",
      ],
    },
    {
      heading: "Keep the refresh token in an httpOnly cookie",
      blocks: [
        "JavaScript cannot read an httpOnly cookie, so a script injected into your page cannot steal the refresh token. `SameSite=Strict` stops other sites from sending it, and `path` keeps it away from the rest of the API.",
        {
          type: "code",
          label: "refresh-cookie.ts",
          language: "ts",
          code: `import type { CookieOptions, Response } from 'express';

export const REFRESH_COOKIE = 'refresh_token';

const options: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/auth',
};

export const setRefreshCookie = (
  res: Response,
  tokens: { refreshToken: string; expiresAt: Date },
) =>
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...options,
    expires: tokens.expiresAt,
  });

export const clearRefreshCookie = (res: Response) =>
  res.clearCookie(REFRESH_COOKIE, options);`,
        },
        {
          type: "code",
          label: "auth.controller.ts",
          language: "ts",
          code: `  @Public()
  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token: string | undefined = req.cookies[REFRESH_COOKIE];
    if (!token) throw new UnauthorizedException('Session is not valid');

    const tokens = await this.sessions.refresh(token);
    setRefreshCookie(res, tokens);

    return { accessToken: tokens.accessToken };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(
    @CurrentUser() user: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.sessions.revoke(user.sessionId, user.id);
    clearRefreshCookie(res);
  }

  @Get('me')
  me(@CurrentUser() user: CurrentUserType) {
    return { id: user.id };
  }

  @Get('sessions')
  async listSessions(@CurrentUser() user: CurrentUserType) {
    const sessions = await this.sessions.listActive(user.id);

    return sessions.map(({ id, userAgent, createdAt }) => ({
      id,
      userAgent,
      createdAt,
      isCurrent: id === user.sessionId,
    }));
  }

  @Delete('sessions/:id')
  @HttpCode(204)
  revokeSession(
    @CurrentUser() user: CurrentUserType,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.sessions.revoke(id, user.id);
  }`,
        },
        "`@Public()` skips the global JWT guard, because the access token has usually expired by the time you refresh. The guard is in [the authentication guide](/blog/auth-in-nestjs-with-jwt-refresh-tokens-and-email-verification).",
        "You also need `app.use(cookieParser())` and `app.enableCors({ origin: 'http://localhost:3000', credentials: true })` in `main.ts`.",
        {
          type: "note",
          text: "`SameSite=Strict` works for `app.example.com` and `api.example.com`, because they are the same site. If the API is on a different domain, you need `SameSite=None; Secure` and protection against CSRF.",
        },
      ],
    },
    {
      heading: "Refresh once on the client",
      blocks: [
        "When a page loads, several requests can fail with a 401 together. They should share one refresh and then try again.",
        {
          type: "code",
          label: "lib/api.ts",
          language: "ts",
          code: `const API_URL = process.env.NEXT_PUBLIC_API_URL;

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;

async function requestNewToken() {
  const response = await fetch(\`\${API_URL}/auth/refresh\`, {
    method: 'POST',
    credentials: 'include',
  });

  accessToken = response.ok ? (await response.json()).accessToken : null;
  return response.ok;
}

// calls that fail together share one refresh
function refresh() {
  refreshing ??= requestNewToken().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function api(path: string, init: RequestInit = {}) {
  const send = () => {
    const headers = new Headers(init.headers);
    if (accessToken) headers.set('Authorization', \`Bearer \${accessToken}\`);

    return fetch(\`\${API_URL}\${path}\`, {
      ...init,
      headers,
      credentials: 'include',
    });
  };

  const response = await send();
  if (response.status !== 401) return response;

  return (await refresh()) ? send() : response;
}`,
        },
        "After a page reload the access token is gone, so the first request gets a 401, refreshes with the cookie and goes through. The user notices nothing.",
      ],
    },
    {
      heading: "Check that it works",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "Log in and refresh. The cookie should have a new value.",
            "Copy the old cookie value, wait more than 10 seconds and refresh with it. You should get a 401.",
            "Now use the newest token. It should fail too, because the session is over.",
            "Log in on two browsers and remove one from the other with `DELETE /auth/sessions/:id`. Its next request should get a 401.",
            "Open three tabs and reload them together. All three should stay logged in.",
          ],
        },
        "I ran the same cases against a real PostgreSQL, with the requests sent in parallel, and also made five calls with an expired token at once. The client sent one refresh.",
      ],
    },
    {
      heading: "Common mistakes",
      blocks: [
        {
          type: "table",
          head: ["Mistake", "What happens"],
          rows: [
            [
              "Rotating without keeping used tokens",
              "Theft goes unnoticed: the thief refreshes and only the real user is signed out",
            ],
            [
              "Throwing inside the transaction",
              "The session you wanted to end stays active",
            ],
            [
              "Refresh token in `localStorage`",
              "One injected script can take it",
            ],
            [
              "No grace period and no shared refresh",
              "People with two tabs are signed out at random",
            ],
            [
              "A session with no end date",
              "A forgotten device stays logged in for good",
            ],
          ],
        },
      ],
    },
    {
      heading: "Questions people ask",
      blocks: [
        {
          type: "faq",
          items: [
            [
              "Why not plain server sessions instead of JWT?",
              "If you have one backend and one website, a session ID in an httpOnly cookie is simpler and a good choice. Access tokens help when you also have mobile apps or several services.",
            ],
            [
              "Should the refresh token be a JWT?",
              "It doesn’t have to be. You look it up in the database anyway, so a random string is shorter, simpler and needs no second secret.",
            ],
            [
              "Why SHA-256 and not Argon2 for refresh tokens?",
              "Argon2 slows down guessing of weak passwords. A random 32-byte token cannot be guessed, and a plain hash can be found through an index.",
            ],
            [
              "PostgreSQL or Redis for sessions?",
              "Start with PostgreSQL. You already have it, the data survives a restart, and transactions make rotation safe. Add Redis as a cache when you need it.",
            ],
          ],
        },
      ],
    },
  ],
  preview: {
    label: "sessions.service.ts",
    code: `if (age > REUSE_GRACE) {
  // someone is replaying an old token:
  // end the whole session
  await manager.update(UserSession, session.id, {
    revokedAt: new Date(),
  });
}`,
  },
  published: "2026-04-23",
  updated: "2026-12-26",
};
