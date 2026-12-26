import type { PostSource } from "../blogs";

export const entraIdLogin: PostSource = {
  slug: "integrating-microsoft-entra-id-auth-in-nextjs-and-nestjs",
  title: "Microsoft Entra ID Login with Next.js and NestJS",
  excerpt:
    "Sign users in with MSAL v5, validate the token in NestJS the right way, check group membership through Microsoft Graph and start your own session.",
  category: "Authentication",
  featured: true,
  seoTitle: "Microsoft Entra ID Login with Next.js and NestJS (MSAL v5)",
  seoDescription:
    "Step-by-step Entra ID (Azure AD) login: MSAL v5 in Next.js, access token validation in NestJS, on-behalf-of flow, group checks and common AADSTS errors.",
  keywords: [
    "Microsoft Entra ID",
    "Azure AD",
    "MSAL v5",
    "NestJS",
    "Next.js",
    "on-behalf-of flow",
  ],
  related: [
    "how-i-handle-user-sessions-in-nestjs",
    "auth-in-nestjs-with-jwt-refresh-tokens-and-email-verification",
  ],
  intro:
    "This guide adds “Sign in with Microsoft” to a Next.js app with a NestJS API. At the end, only people from the security groups you choose can get in, your database has its own copy of each user, and the app runs on its own session instead of Microsoft tokens.",
  versions:
    "NestJS 12, Next.js 16, @azure/msal-browser 5, @azure/msal-react 5, @azure/msal-node 7, jose 6",
  needs: [
    "An Entra ID tenant where you can register apps and grant admin consent",
    "A NestJS API with TypeORM and `@nestjs/config`",
    "Sessions in your API. I use `SessionsService` from [my guide to sessions in NestJS](/blog/how-i-handle-user-sessions-in-nestjs), but anything that issues your own token works",
  ],
  sections: [
    {
      heading: "How the login works",
      blocks: [
        "There are three tokens in this flow, and most broken setups come from mixing them up:",
        {
          type: "table",
          head: ["Token", "Issued for", "Used by"],
          rows: [
            [
              "API token",
              "Your NestJS API",
              "Next.js sends it to NestJS once, at login",
            ],
            [
              "Graph token",
              "Microsoft Graph",
              "NestJS, to read the profile and groups",
            ],
            [
              "Your own token",
              "Your app",
              "Next.js, on every request after login",
            ],
          ],
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Next.js opens the Microsoft popup and asks for a token **for your API**.",
            "NestJS checks the signature, the audience, the issuer and the scope.",
            "NestJS swaps that token for a Graph token. This is the on-behalf-of flow.",
            "NestJS checks the groups, saves the user and starts its own session.",
          ],
        },
        {
          type: "note",
          text: "A common mistake is to ask for `User.Read` in the browser and send that token to your API. That is a token for Microsoft Graph. Microsoft says [you can’t validate Graph tokens yourself](https://learn.microsoft.com/en-us/entra/identity-platform/access-tokens), and accepting a token meant for someone else is the confused deputy problem: a token given to a different app could open yours.",
        },
      ],
    },
    {
      heading: "Register the API and the web app in Entra",
      blocks: [
        "I use two app registrations, one for the API and one for the browser app. Open the Microsoft Entra admin center and go to App registrations.",
        "First, the **API**:",
        {
          type: "list",
          ordered: true,
          items: [
            "Create a registration, for example `my-app-api`. It needs no redirect URI.",
            "Open Expose an API, accept the suggested Application ID URI (`api://<client-id>`) and add a scope named `access_as_user`.",
            "Open Manifest and set `requestedAccessTokenVersion` to `2`. Without this you get v1 tokens with a different issuer and audience.",
            "Open Certificates & secrets and create a client secret. Only NestJS will know it.",
            "Open API permissions, check that the delegated Microsoft Graph permission `User.Read` is there, and grant admin consent.",
          ],
        },
        "Then the **web app**:",
        {
          type: "list",
          ordered: true,
          items: [
            "Create a second registration, for example `my-app-web`.",
            "Open Authentication, add the platform Single-page application and the redirect URI `http://localhost:3000/redirect`. Add the QA and production addresses here too.",
            "Open API permissions, choose My APIs, add `access_as_user` and grant admin consent.",
          ],
        },
        "Last, copy the object IDs of the security groups that may use the app.",
        {
          type: "code",
          label: "NestJS .env",
          language: "bash",
          code: `ENTRA_TENANT_ID=<tenant id>
ENTRA_API_CLIENT_ID=<client id of my-app-api>
ENTRA_API_CLIENT_SECRET=<secret value, not the secret id>
ENTRA_ALLOWED_GROUP_IDS=<group id>,<group id>`,
        },
        {
          type: "code",
          label: "Next.js .env.local",
          language: "bash",
          code: `NEXT_PUBLIC_ENTRA_TENANT_ID=<tenant id>
NEXT_PUBLIC_ENTRA_SPA_CLIENT_ID=<client id of my-app-web>
NEXT_PUBLIC_ENTRA_API_CLIENT_ID=<client id of my-app-api>
NEXT_PUBLIC_API_URL=http://localhost:4000`,
        },
      ],
    },
    {
      heading: "Set up MSAL v5 in Next.js",
      blocks: [
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "npm install @azure/msal-browser @azure/msal-react",
        },
        "The important line is the scope. It names your API, so the token that comes back is meant for your API.",
        {
          type: "code",
          label: "lib/msal.ts",
          language: "ts",
          code: `import { PublicClientApplication } from '@azure/msal-browser';

export const loginRequest = {
  scopes: [
    \`api://\${process.env.NEXT_PUBLIC_ENTRA_API_CLIENT_ID}/access_as_user\`,
  ],
};

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId: process.env.NEXT_PUBLIC_ENTRA_SPA_CLIENT_ID!,
    authority: \`https://login.microsoftonline.com/\${process.env.NEXT_PUBLIC_ENTRA_TENANT_ID}\`,
    redirectUri: '/redirect',
  },
  cache: { cacheLocation: 'sessionStorage' },
});`,
        },
        "MSAL v5 needs one extra page. The popup returns to it, and the page passes the answer to the window that opened it. Keep it empty and [outside `MsalProvider`](https://learn.microsoft.com/en-us/entra/msal/javascript/browser/redirect-bridge), and do not send a `Cross-Origin-Opener-Policy` header for it.",
        {
          type: "code",
          label: "app/redirect/page.tsx",
          language: "tsx",
          code: `'use client';

import { broadcastResponseToMainFrame } from '@azure/msal-browser/redirect-bridge';
import { useEffect } from 'react';

export default function RedirectPage() {
  useEffect(() => {
    broadcastResponseToMainFrame().catch(console.error);
  }, []);

  return <p>Signing you in…</p>;
}`,
        },
        "The login page opens the popup and sends the token to NestJS. `MsalProvider` also initializes MSAL. If you use `msalInstance` without the provider, call `await msalInstance.initialize()` first.",
        {
          type: "code",
          label: "app/page.tsx",
          language: "tsx",
          code: `'use client';

import { BrowserAuthError } from '@azure/msal-browser';
import { MsalProvider, useMsal } from '@azure/msal-react';
import { useState } from 'react';
import { loginRequest, msalInstance } from '../lib/msal';

function LoginButton() {
  const { instance, inProgress } = useMsal();
  const [error, setError] = useState('');

  const login = async () => {
    setError('');

    try {
      const { accessToken } = await instance.loginPopup(loginRequest);

      const response = await fetch(
        \`\${process.env.NEXT_PUBLIC_API_URL}/auth/microsoft\`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: accessToken }),
        },
      );

      if (!response.ok) {
        setError(
          response.status === 403
            ? 'Your account has no access to this app.'
            : 'Sign-in failed. Please try again.',
        );
        return;
      }

      const session = await response.json();
      // keep session.accessToken in memory and use it for your own API
      console.log('Signed in', Boolean(session.accessToken));
    } catch (cause) {
      const closed =
        cause instanceof BrowserAuthError &&
        cause.errorCode === 'user_cancelled';
      if (!closed) setError('Sign-in failed. Please try again.');
    }
  };

  return (
    <>
      <button onClick={login} disabled={inProgress !== 'none'}>
        Sign in with Microsoft
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}

export default function LoginPage() {
  return (
    <MsalProvider instance={msalInstance}>
      <LoginButton />
    </MsalProvider>
  );
}`,
        },
      ],
    },
    {
      heading: "Validate the access token in NestJS",
      blocks: [
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "npm install jose @azure/msal-node",
        },
        "Decoding a JWT proves nothing, and neither does finding its `kid` in Microsoft’s key list. The signature has to be verified, and then the claims:",
        {
          type: "list",
          items: [
            "`aud` must be your API, so tokens for other apps are refused",
            "`iss` must be your tenant",
            "`exp` must be in the future",
            "`scp` must contain the scope you created",
          ],
        },
        {
          type: "code",
          label: "entra-token.service.ts",
          language: "ts",
          code: `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet, jwtVerify } from 'jose';

@Injectable()
export class EntraTokenService {
  private readonly tenantId: string;
  private readonly clientId: string;
  private readonly keys: ReturnType<typeof createRemoteJWKSet>;

  constructor(config: ConfigService) {
    this.tenantId = config.getOrThrow<string>('ENTRA_TENANT_ID');
    this.clientId = config.getOrThrow<string>('ENTRA_API_CLIENT_ID');
    // fetches the signing keys once, then again only when they rotate
    this.keys = createRemoteJWKSet(
      new URL(
        \`https://login.microsoftonline.com/\${this.tenantId}/discovery/v2.0/keys\`,
      ),
    );
  }

  async verify(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.keys, {
        algorithms: ['RS256'],
        audience: this.clientId,
        issuer: \`https://login.microsoftonline.com/\${this.tenantId}/v2.0\`,
        requiredClaims: ['exp', 'oid', 'tid', 'scp'],
      });

      const scopes = String(payload.scp).split(' ');
      if (!scopes.includes('access_as_user')) throw new Error('Missing scope');

      return {
        objectId: String(payload.oid),
        tenantId: String(payload.tid),
      };
    } catch {
      throw new UnauthorizedException('Microsoft token is not valid');
    }
  }
}`,
        },
        "`jose` caches the signing keys, so this does not call Microsoft on every login.",
      ],
    },
    {
      heading: "Call Microsoft Graph on behalf of the user",
      blocks: [
        "The API token cannot read the profile or the groups. `@azure/msal-node` swaps it for a Graph token, and this is where the client secret is used.",
        "For groups I use `checkMemberGroups`. You send up to 20 group IDs and get back the ones the user is in, nested groups included. It works with plain `User.Read`, and you never have to page through a long list of memberships.",
        {
          type: "code",
          label: "graph.service.ts",
          language: "ts",
          code: `import { ConfidentialClientApplication } from '@azure/msal-node';
import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type GraphProfile = {
  displayName: string;
  mail: string | null;
  userPrincipalName: string;
};

@Injectable()
export class GraphService {
  private readonly msal: ConfidentialClientApplication;

  constructor(config: ConfigService) {
    this.msal = new ConfidentialClientApplication({
      auth: {
        clientId: config.getOrThrow<string>('ENTRA_API_CLIENT_ID'),
        clientSecret: config.getOrThrow<string>('ENTRA_API_CLIENT_SECRET'),
        authority: \`https://login.microsoftonline.com/\${config.getOrThrow<string>('ENTRA_TENANT_ID')}\`,
      },
    });
  }

  /** Swaps the token meant for our API for one meant for Microsoft Graph. */
  async getGraphToken(apiToken: string) {
    const result = await this.msal.acquireTokenOnBehalfOf({
      oboAssertion: apiToken,
      scopes: ['https://graph.microsoft.com/User.Read'],
    });

    if (!result) throw new BadGatewayException('No token for Microsoft Graph');
    return result.accessToken;
  }

  getProfile(graphToken: string) {
    return this.call<GraphProfile>(
      graphToken,
      '/me?$select=displayName,mail,userPrincipalName',
    );
  }

  /** Returns those of the given groups the user is in, nested ones included. */
  async filterMemberGroups(graphToken: string, groupIds: string[]) {
    const { value } = await this.call<{ value: string[] }>(
      graphToken,
      '/me/checkMemberGroups',
      { groupIds },
    );
    return value;
  }

  private async call<T>(token: string, path: string, body?: object) {
    const response = await fetch(\`https://graph.microsoft.com/v1.0\${path}\`, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: \`Bearer \${token}\`,
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new BadGatewayException(\`Graph answered \${response.status}\`);
    }
    return (await response.json()) as T;
  }
}`,
        },
        {
          type: "note",
          text: "Entra can also put groups in the token itself. That works for small tenants, but the claim is left out for users in more than 200 groups, so the people with the most access are the first ones who cannot log in.",
        },
      ],
    },
    {
      heading: "Save the user and start your own session",
      blocks: [
        "Match users by tenant ID and object ID. Never match by email: it can change, and it can be given to another person later.",
        {
          type: "code",
          label: "entra-user.entity.ts",
          language: "ts",
          code: `import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('entra_users')
@Unique(['tenantId', 'objectId'])
export class EntraUser {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ name: 'object_id', type: 'uuid' })
  objectId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ name: 'display_name', type: 'varchar', length: 255 })
  displayName: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}`,
        },
        {
          type: "code",
          label: "entra-auth.service.ts",
          language: "ts",
          code: `import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionsService } from '../sessions/sessions.service.js';
import { EntraTokenService } from './entra-token.service.js';
import { EntraUser } from './entra-user.entity.js';
import { GraphService } from './graph.service.js';

@Injectable()
export class EntraAuthService {
  private readonly allowedGroups: string[];

  constructor(
    config: ConfigService,
    @InjectRepository(EntraUser)
    private readonly users: Repository<EntraUser>,
    private readonly entraTokens: EntraTokenService,
    private readonly graph: GraphService,
    private readonly sessions: SessionsService,
  ) {
    this.allowedGroups = config
      .getOrThrow<string>('ENTRA_ALLOWED_GROUP_IDS')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
  }

  async login(apiToken: string, userAgent?: string) {
    // 1. is the token real, and was it issued for this API?
    const { objectId, tenantId } = await this.entraTokens.verify(apiToken);

    // 2. is the person allowed in?
    const graphToken = await this.graph.getGraphToken(apiToken);
    const groups = await this.graph.filterMemberGroups(
      graphToken,
      this.allowedGroups,
    );
    if (!groups.length) throw new ForbiddenException('No access to this app');

    // 3. keep our own copy of the user, matched by id and never by email
    const profile = await this.graph.getProfile(graphToken);
    await this.users.upsert(
      {
        tenantId,
        objectId,
        email: profile.mail ?? profile.userPrincipalName,
        displayName: profile.displayName,
      },
      ['tenantId', 'objectId'],
    );
    const user = await this.users.findOneByOrFail({ tenantId, objectId });
    if (!user.isActive) throw new ForbiddenException('Account is disabled');

    // 4. from here on the app uses its own session
    return this.sessions.start(user.id, userAgent);
  }
}`,
        },
        "`sessions.start` creates a session and returns a short access token and a refresh token. The refresh token goes into an httpOnly cookie. Both are explained in [the sessions guide](/blog/how-i-handle-user-sessions-in-nestjs).",
        {
          type: "code",
          label: "entra.controller.ts",
          language: "ts",
          code: `import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import { IsJWT } from 'class-validator';
import type { Request, Response } from 'express';
import { Public } from '../auth/jwt-auth.guard.js';
import { setRefreshCookie } from '../auth/refresh-cookie.js';
import { EntraAuthService } from './entra-auth.service.js';

class MicrosoftLoginDto {
  @IsJWT()
  token: string;
}

@Controller('auth/microsoft')
export class EntraController {
  constructor(private readonly auth: EntraAuthService) {}

  @Public()
  @Post()
  @HttpCode(200)
  async login(
    @Body() { token }: MicrosoftLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.auth.login(token, req.get('user-agent'));
    setRefreshCookie(res, tokens);

    return { accessToken: tokens.accessToken };
  }
}`,
        },
        "`@Public()` skips the global JWT guard. If you don’t have one, leave it out. Then connect the parts and allow your frontend to send cookies:",
        {
          type: "code",
          label: "entra.module.ts",
          language: "ts",
          code: `import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { EntraAuthService } from './entra-auth.service.js';
import { EntraController } from './entra.controller.js';
import { EntraTokenService } from './entra-token.service.js';
import { EntraUser } from './entra-user.entity.js';
import { GraphService } from './graph.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([EntraUser]), AuthModule],
  controllers: [EntraController],
  providers: [EntraAuthService, EntraTokenService, GraphService],
})
export class EntraModule {}`,
        },
        {
          type: "code",
          label: "main.ts",
          language: "ts",
          code: `app.use(cookieParser());
app.enableCors({ origin: 'http://localhost:3000', credentials: true });
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));`,
        },
      ],
    },
    {
      heading: "Check that it works",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "Log in and copy the token from the request to `/auth/microsoft`. Paste it into [jwt.ms](https://jwt.ms), which is made by Microsoft. `aud` should be the client ID of your API, `iss` should end in `/v2.0` and `scp` should be `access_as_user`.",
            "Log in with a user from an allowed group. You should get a session and one new row in the users table.",
            "Log in again. There should still be one row.",
            "Log in with a user outside the groups. You should get a 403.",
            "Send a Graph token to `/auth/microsoft`, for example one copied from Graph Explorer. You should get a 401. If it gets in, the audience is not being checked.",
          ],
        },
        {
          type: "note",
          text: "I tested the backend above with signed test tokens: wrong audience, wrong tenant, forged signature, expired and missing scope are all refused. The part no test can cover is your own tenant’s settings, so do go through this list.",
        },
      ],
    },
    {
      heading: "Common errors and how to fix them",
      blocks: [
        {
          type: "table",
          head: ["What you see", "Usual cause"],
          rows: [
            [
              "`AADSTS50011`",
              "The redirect URI in Entra is not exactly the same as yours, including `/redirect` and the port",
            ],
            [
              "`AADSTS9002326`",
              "The redirect URI was added under Web and not under Single-page application",
            ],
            [
              "`AADSTS65001`",
              "Nobody has consented. Grant admin consent on both registrations",
            ],
            [
              "`AADSTS500011`",
              "The scope has the wrong Application ID URI, or the API is in another tenant",
            ],
            [
              "401, and `iss` starts with `https://sts.windows.net`",
              "You are getting v1 tokens. Set `requestedAccessTokenVersion` to `2`",
            ],
            [
              "401, and `aud` starts with `00000003`",
              "You asked for a Graph scope in the browser",
            ],
            [
              "The popup stays open",
              "The `/redirect` page is missing, or it is sent with a `Cross-Origin-Opener-Policy` header",
            ],
            [
              "Login stops working after months",
              "The client secret has expired",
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
              "Is Entra ID the same as Azure AD?",
              "Yes. Microsoft renamed Azure Active Directory to Microsoft Entra ID in 2023. Older tutorials with the Azure AD name describe the same service.",
            ],
            [
              "Why not use the Microsoft token for every request?",
              "You could, if you validate it for your API as shown here. With your own session you can sign a user out at once, add your own roles, and offer other ways to log in later.",
            ],
            [
              "What if someone is removed from a group?",
              "They keep access until their session ends. Keep sessions short for sensitive apps, or check the groups again in a nightly job and end the sessions of people who left.",
            ],
            [
              "Can I use one app registration instead of two?",
              "Yes. Expose the scope and add the single-page redirect URI on the same registration, and use its client ID in both places. Two registrations keep the permissions of the browser and the API apart.",
            ],
          ],
        },
      ],
    },
  ],
  preview: {
    label: "entra-token.service.ts",
    code: `const { payload } = await jwtVerify(token, this.keys, {
  algorithms: ['RS256'],
  audience: this.clientId,
  issuer: \`\${authority}/\${this.tenantId}/v2.0\`,
  requiredClaims: ['exp', 'oid', 'tid', 'scp'],
});`,
  },
  published: "2026-04-23",
  updated: "2026-12-26",
};
