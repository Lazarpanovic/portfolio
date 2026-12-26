import type { PostSource } from "../blogs";

export const nestjsAuthentication: PostSource = {
  slug: "auth-in-nestjs-with-jwt-refresh-tokens-and-email-verification",
  title: "NestJS Authentication: JWT, Email Verification and Password Reset",
  excerpt:
    "Build registration, login, email verification and password reset in NestJS, without leaking who has an account and with links that work exactly once.",
  category: "Authentication",
  featured: true,
  seoTitle: "NestJS Authentication: JWT, Email Verification, Password Reset",
  seoDescription:
    "Complete NestJS authentication guide with full code: registration, JWT login, email verification, password reset, Argon2, rate limiting and protected routes.",
  keywords: [
    "NestJS authentication",
    "NestJS JWT",
    "email verification",
    "password reset",
    "Argon2",
    "TypeORM",
  ],
  related: [
    "how-i-handle-user-sessions-in-nestjs",
    "integrating-microsoft-entra-id-auth-in-nextjs-and-nestjs",
  ],
  intro:
    "Most NestJS auth tutorials stop once login returns a JWT. A real app also has to verify emails, reset passwords, and do both without telling strangers who has an account. This guide builds all of it, with the full code and the reasons behind it.",
  versions: "NestJS 12, TypeORM 1.1, PostgreSQL, Argon2, passport-jwt 4",
  needs: [
    "A NestJS project with TypeORM connected to PostgreSQL",
    "Something that sends email. I show where to call it, not how to set it up",
  ],
  sections: [
    {
      heading: "What we are building",
      blocks: [
        {
          type: "table",
          head: ["Endpoint", "What it does"],
          rows: [
            [
              "`POST /auth/register`",
              "Creates the account and sends a verification link",
            ],
            ["`POST /auth/verify-email`", "Confirms the address"],
            ["`POST /auth/resend-verification`", "Sends a new link"],
            [
              "`POST /auth/login`",
              "Returns an access token and sets a refresh cookie",
            ],
            ["`POST /auth/forgot-password`", "Sends a reset link"],
            [
              "`POST /auth/reset-password`",
              "Sets the new password and signs out every device",
            ],
            ["`GET /auth/me`", "An example of a protected route"],
          ],
        },
        "Three rules shape the code:",
        {
          type: "list",
          items: [
            "**No session before the email is verified.** If registration logs people in, verification means nothing.",
            "**Never reveal who has an account.** Registration, login and password reset give the same answer either way.",
            "**Every link works once,** even when it is clicked twice at the same moment.",
          ],
        },
        "Refresh tokens, logout and the list of devices are a topic of their own. They are in the second part, [sessions and refresh token rotation in NestJS](/blog/how-i-handle-user-sessions-in-nestjs).",
      ],
    },
    {
      heading: "Install the packages",
      blocks: [
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `npm install @nestjs/config @nestjs/jwt @nestjs/passport @nestjs/throttler \\
  passport passport-jwt argon2 cookie-parser class-validator class-transformer
npm install -D @types/passport-jwt @types/cookie-parser`,
        },
        "Create the secret with `openssl rand -base64 48` and keep it out of git.",
        {
          type: "code",
          label: ".env",
          language: "bash",
          code: "JWT_ACCESS_SECRET=<output of openssl rand -base64 48>",
        },
        {
          type: "code",
          label: "main.ts",
          language: "ts",
          code: `app.use(cookieParser());
app.enableCors({ origin: 'http://localhost:3000', credentials: true });
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));`,
        },
        "`whitelist` drops fields you did not declare, so nobody can send `emailVerifiedAt` with the registration. `transform` is needed for the email cleanup in the next step.",
        {
          type: "note",
          text: "Imports in this guide end in `.js` because NestJS 12 projects use ES modules. In an older CommonJS project, leave the ending out.",
        },
      ],
    },
    {
      heading: "Create the user and token tables",
      blocks: [
        "`emailVerifiedAt` holds both facts in one column: whether the address is verified, and when.",
        {
          type: "code",
          label: "user.entity.ts",
          language: "ts",
          code: `import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'text' })
  passwordHash: string;

  @Column({ name: 'email_verified_at', type: 'timestamptz', nullable: true })
  emailVerifiedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}`,
        },
        "Verification and reset links share one table. Only a hash of the token is stored, so a leaked database does not contain working links.",
        {
          type: "code",
          label: "auth-token.entity.ts",
          language: "ts",
          code: `import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export enum AuthTokenType {
  EmailVerification = 'email_verification',
  PasswordReset = 'password_reset',
}

@Entity('auth_tokens')
export class AuthToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 30 })
  type: AuthTokenType;

  @Column({ name: 'token_hash', type: 'char', length: 64, unique: true })
  tokenHash: string;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'used_at', type: 'timestamptz', nullable: true })
  usedAt: Date | null;
}`,
        },
        "Validate the input at the edge. The email is trimmed and lowercased here, once, so the rest of the code never has to think about it.",
        {
          type: "code",
          label: "dto.ts",
          language: "ts",
          code: `import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

const NormalizeEmail = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

export class EmailDto {
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(255)
  email: string;
}

export class RegisterDto extends EmailDto {
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password: string;
}

export class LoginDto extends EmailDto {
  @IsString()
  @MaxLength(128)
  password: string;
}

export class TokenDto {
  @IsString()
  @MaxLength(100)
  token: string;
}

export class ResetPasswordDto extends TokenDto {
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password: string;
}`,
        },
        "Generate a migration for the two tables. Do not use `synchronize` in production.",
      ],
    },
    {
      heading: "Make links that work only once",
      blocks: [
        "It is tempting to hash these tokens with Argon2, like passwords. Don’t. Argon2 gives a different result every time, so you cannot look a token up. You would have to load every open token and check them one by one, and each check is slow on purpose.",
        "Argon2 protects short, guessable passwords. A token made of 32 random bytes cannot be guessed, so a fast SHA-256 is enough, and the database can find it through an index.",
        {
          type: "code",
          label: "token.util.ts",
          language: "ts",
          code: `import { createHash, randomBytes } from 'node:crypto';

export const generateToken = () => randomBytes(32).toString('base64url');

export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');`,
        },
        "The interesting part is `consume`. It does not read the token first and mark it as used later, because two requests could both read it in between. One `UPDATE` checks everything and marks the token, and PostgreSQL lets only one request win.",
        {
          type: "code",
          label: "one-time-tokens.service.ts",
          language: "ts",
          code: `import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Repository } from 'typeorm';
import { AuthToken, AuthTokenType } from './auth-token.entity.js';
import { generateToken, hashToken } from './token.util.js';

const LIFETIME_MINUTES: Record<AuthTokenType, number> = {
  [AuthTokenType.EmailVerification]: 24 * 60,
  [AuthTokenType.PasswordReset]: 30,
};

@Injectable()
export class OneTimeTokensService {
  constructor(
    @InjectRepository(AuthToken)
    private readonly tokens: Repository<AuthToken>,
  ) {}

  async issue(userId: string, type: AuthTokenType) {
    // a new link replaces the older ones
    await this.tokens.delete({ userId, type });

    const token = generateToken();
    await this.tokens.insert({
      userId,
      type,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + LIFETIME_MINUTES[type] * 60_000),
    });

    return token;
  }

  /** Returns the user id, or null when the token is unknown, used or expired. */
  async consume(token: string, type: AuthTokenType) {
    const tokenHash = hashToken(token);

    const result = await this.tokens.update(
      { tokenHash, type, usedAt: IsNull(), expiresAt: MoreThan(new Date()) },
      { usedAt: new Date() },
    );

    if (result.affected !== 1) return null;

    const { userId } = await this.tokens.findOneByOrFail({ tokenHash });
    return userId;
  }
}`,
        },
      ],
    },
    {
      heading: "Registration and email verification",
      blocks: [
        "The insert uses `orIgnore`, so the unique index decides who wins when two requests arrive together. If the email is taken, its owner gets a message about it and the caller sees the same answer as always.",
        {
          type: "code",
          label: "auth.service.ts",
          language: "ts",
          code: `import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { IsNull, Repository } from 'typeorm';
import { MailService } from '../mail/mail.service.js';
import { SessionsService } from '../sessions/sessions.service.js';
import { User } from '../users/user.entity.js';
import { AuthTokenType } from './auth-token.entity.js';
import { LoginDto, RegisterDto, ResetPasswordDto } from './dto.js';
import { OneTimeTokensService } from './one-time-tokens.service.js';
import { generateToken } from './token.util.js';

@Injectable()
export class AuthService {
  // checked when the email is unknown, so both cases take the same time
  private readonly dummyHash = argon2.hash(generateToken());

  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly oneTimeTokens: OneTimeTokensService,
    private readonly sessions: SessionsService,
    private readonly mail: MailService,
  ) {}

  async register({ email, password }: RegisterDto) {
    const passwordHash = await argon2.hash(password);

    // the unique index decides, so two parallel requests cannot both win
    const result = await this.users
      .createQueryBuilder()
      .insert()
      .values({ email, passwordHash })
      .orIgnore()
      .returning('id')
      .execute();

    const userId = result.raw[0]?.id as string | undefined;

    if (userId) {
      const token = await this.oneTimeTokens.issue(
        userId,
        AuthTokenType.EmailVerification,
      );
      await this.mail.sendVerification(email, token);
    } else {
      await this.mail.sendAccountExists(email);
    }

    return { message: 'Check your inbox to finish signing up.' };
  }

  async verifyEmail(token: string) {
    const userId = await this.oneTimeTokens.consume(
      token,
      AuthTokenType.EmailVerification,
    );
    if (!userId) throw new BadRequestException('Link is invalid or expired');

    await this.users.update(userId, { emailVerifiedAt: new Date() });
    return { message: 'Email verified. You can log in now.' };
  }

  async resendVerification(email: string) {
    const user = await this.users.findOneBy({
      email,
      emailVerifiedAt: IsNull(),
    });

    if (user) {
      const token = await this.oneTimeTokens.issue(
        user.id,
        AuthTokenType.EmailVerification,
      );
      await this.mail.sendVerification(email, token);
    }

    return { message: 'If the account needs it, a new link is on its way.' };
  }

  // login, forgotPassword and resetPassword come next
}`,
        },
        "`MailService` is yours. The link in the email should open a page in your frontend, for example `https://app.example.com/verify-email?token=...`, and that page sends the token with a `POST`.",
        {
          type: "note",
          text: "Do not verify the address on a `GET` request. Some mail scanners open every link in a message, and they would use up the token before the person clicks it.",
        },
      ],
    },
    {
      heading: "Login that does not leak accounts",
      blocks: [
        "Two details matter here. When the email is unknown, the code still checks a dummy hash, so the response takes about as long as for a real account. And the message about an unverified email comes only after the right password.",
        {
          type: "code",
          label: "auth.service.ts",
          language: "ts",
          code: `async login({ email, password }: LoginDto, userAgent?: string) {
  const user = await this.users.findOneBy({ email });
  const hash = user?.passwordHash ?? (await this.dummyHash);
  const isPasswordValid = await argon2.verify(hash, password);

  if (!user || !isPasswordValid) {
    throw new UnauthorizedException('Wrong email or password');
  }

  // only someone who knows the password learns this
  if (!user.emailVerifiedAt) {
    throw new ForbiddenException('Verify your email first');
  }

  return this.sessions.start(user.id, userAgent);
}`,
        },
        "`sessions.start` returns the tokens. The full `SessionsService` is in [the sessions guide](/blog/how-i-handle-user-sessions-in-nestjs). To try login before you get there, sign a token directly: `this.jwt.signAsync({ sub: user.id })`.",
      ],
    },
    {
      heading: "Forgot and reset password",
      blocks: [
        "A reset link lives for 30 minutes, and asking for a new one cancels the old one. After the change, every session ends. If someone else was in the account, they are out.",
        {
          type: "code",
          label: "auth.service.ts",
          language: "ts",
          code: `  async forgotPassword(email: string) {
    const user = await this.users.findOneBy({ email });

    if (user) {
      const token = await this.oneTimeTokens.issue(
        user.id,
        AuthTokenType.PasswordReset,
      );
      await this.mail.sendPasswordReset(email, token);
    }

    return { message: 'If the account exists, a reset link is on its way.' };
  }

  async resetPassword({ token, password }: ResetPasswordDto) {
    const userId = await this.oneTimeTokens.consume(
      token,
      AuthTokenType.PasswordReset,
    );
    if (!userId) throw new BadRequestException('Link is invalid or expired');

    await this.users.update(userId, {
      passwordHash: await argon2.hash(password),
    });
    await this.sessions.revokeAll(userId);

    return { message: 'Password changed. Log in with the new one.' };
  }`,
        },
      ],
    },
    {
      heading: "Protect every route by default",
      blocks: [
        "I register the guard globally and mark the public routes. When someone forgets a decorator, the route is locked, not open.",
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
        {
          type: "code",
          label: "jwt-auth.guard.ts",
          language: "ts",
          code: `import {
  createParamDecorator,
  ExecutionContext,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import type { CurrentUserType } from './jwt.strategy.js';

const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);

    return isPublic || super.canActivate(context);
  }
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): CurrentUserType =>
    context.switchToHttp().getRequest().user,
);`,
        },
        "The controller is thin. Login, registration and the email endpoints get a stricter limit than the rest, because those are the ones people attack.",
        {
          type: "code",
          label: "auth.controller.ts",
          language: "ts",
          code: `@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionsService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  @HttpCode(202)
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Post('verify-email')
  @HttpCode(200)
  verifyEmail(@Body() { token }: TokenDto) {
    return this.auth.verifyEmail(token);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post('resend-verification')
  @HttpCode(202)
  resend(@Body() { email }: EmailDto) {
    return this.auth.resendVerification(email);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.auth.login(dto, req.get('user-agent'));
    setRefreshCookie(res, tokens);

    return { accessToken: tokens.accessToken };
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post('forgot-password')
  @HttpCode(202)
  forgotPassword(@Body() { email }: EmailDto) {
    return this.auth.forgotPassword(email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto);
  }

  @Get('me')
  me(@CurrentUser() user: CurrentUserType) {
    return { id: user.id };
  }
}`,
        },
        {
          type: "code",
          label: "auth.module.ts",
          language: "ts",
          code: `import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailService } from '../mail/mail.service.js';
import { RefreshToken, UserSession } from '../sessions/session.entities.js';
import { SessionsService } from '../sessions/sessions.service.js';
import { User } from '../users/user.entity.js';
import { AuthToken } from './auth-token.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { JwtStrategy } from './jwt.strategy.js';
import { OneTimeTokensService } from './one-time-tokens.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, AuthToken, UserSession, RefreshToken]),
    ThrottlerModule.forRoot([{ limit: 100, ttl: 60_000 }]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionsService,
    OneTimeTokensService,
    MailService,
    JwtStrategy,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
  exports: [SessionsService],
})
export class AuthModule {}`,
        },
        {
          type: "note",
          text: "The rate limiter counts by IP address. Behind a load balancer every user has the same address until you set `trust proxy`. With more than one server, give the throttler a Redis storage so they count together.",
        },
      ],
    },
    {
      heading: "Check that it works",
      blocks: [
        "With the API on port 4000:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `# the same 202 both times
curl -i localhost:4000/auth/register -H 'content-type: application/json' \\
  -d '{"email":"ana@example.com","password":"correct horse battery"}'

# 403 before the email is verified, 200 after
curl -i localhost:4000/auth/login -H 'content-type: application/json' \\
  -d '{"email":"ana@example.com","password":"correct horse battery"}'

# 200 the first time, 400 the second
curl -i localhost:4000/auth/verify-email -H 'content-type: application/json' \\
  -d '{"token":"<token from the email>"}' `,
        },
        "I ran this code against a real PostgreSQL. Two registrations at the same moment made one user, and of four clicks on the same link exactly one passed. Login took 46 ms for a known email and 44 ms for an unknown one.",
      ],
    },
    {
      heading: "Common mistakes",
      blocks: [
        {
          type: "table",
          head: ["Mistake", "Why it hurts"],
          rows: [
            [
              "Logging the user in right after registration",
              "The email check no longer protects anything",
            ],
            [
              "“This email is already registered”",
              "Anyone can test who has an account",
            ],
            [
              "Checking verification before the password",
              "The error confirms that the account exists",
            ],
            [
              "Storing raw tokens",
              "A leaked backup is a list of working reset links",
            ],
            [
              "Keeping sessions after a password reset",
              "The attacker stays logged in",
            ],
            ["No limit on login", "Passwords can be tried all day"],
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
              "Argon2 or bcrypt in NestJS?",
              "Use Argon2id for a new project, which is the default of the `argon2` package. bcrypt is still acceptable, but it ignores everything after 72 bytes.",
            ],
            [
              "Where should the frontend keep the access token?",
              "In memory. The refresh token goes in an httpOnly cookie, and a page reload gets a new access token with it. Anything in `localStorage` can be read by any script on the page.",
            ],
            [
              "Do I need Passport?",
              "No. A small guard that calls `jwtService.verifyAsync` does the same job. Passport pays off when you add more ways to log in.",
            ],
            [
              "How long should an access token live?",
              "15 minutes is a good start. Here each request also checks the session, so signing out works at once and does not wait for the token to expire.",
            ],
          ],
        },
      ],
    },
  ],
  preview: {
    label: "one-time-tokens.service.ts",
    code: `const result = await this.tokens.update(
  {
    tokenHash,
    type,
    usedAt: IsNull(),
    expiresAt: MoreThan(new Date()),
  },
  { usedAt: new Date() },
);`,
  },
  published: "2026-04-23",
  updated: "2026-12-26",
};
