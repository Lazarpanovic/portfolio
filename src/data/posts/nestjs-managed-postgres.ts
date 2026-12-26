import type { PostSource } from "../blogs";

export const nestjsManagedPostgres: PostSource = {
  slug: "nestjs-digitalocean-postgres-ssl",
  title: "Connect NestJS to DigitalOcean PostgreSQL Safely",
  excerpt:
    "Fix “self-signed certificate in certificate chain” the right way, use the private network and don’t run out of connections.",
  category: "Databases",
  seoTitle: "NestJS and DigitalOcean PostgreSQL: Fix SSL Certificate Error",
  seoDescription:
    "Fix “self-signed certificate in certificate chain” in NestJS and TypeORM without rejectUnauthorized: false. Plus private network, users and connection limits.",
  keywords: [
    "self-signed certificate in certificate chain",
    "DigitalOcean managed PostgreSQL",
    "NestJS PostgreSQL SSL",
    "rejectUnauthorized false",
    "TypeORM SSL",
  ],
  related: [
    "deploy-nestjs-vps-github-actions-pm2-nginx",
    "typeorm-mssql-2100-parameters-error",
  ],
  preview: {
    label: "database.config.ts",
    code: `return {
  type: 'postgres',
  host: DB_HOST,
  // check who we are talking to
  ssl: { ca: readFileSync(DB_CA_PATH, 'utf8') },
  poolSize: 5,
  connectTimeoutMS: 10_000,
};`,
  },
  intro:
    "You connect NestJS to a managed database and get a certificate error. The first answer you find says to set rejectUnauthorized: false. It works, and it also lets a fake server take your database password. Here is the setup I would use instead.",
  versions: "NestJS 12, TypeORM 1.1, pg 8, PostgreSQL 18",
  needs: [
    "A managed PostgreSQL cluster on DigitalOcean. Other providers work in a similar way",
    "A NestJS app with TypeORM",
    "A server in the same region, if you want the private network",
  ],
  sections: [
    {
      heading: "Why you get the certificate error",
      blocks: [
        {
          type: "code",
          label: "Error",
          language: "text",
          code: "self-signed certificate in certificate chain",
        },
        "DigitalOcean signs the certificate of your database with its own authority, made for your account. Node.js doesn’t know that authority, so it refuses the connection. The message sounds like the database is broken, but it only means: I can’t tell who this is.",
        "The fix is to give Node.js the certificate of that authority. The usual advice turns the check off:",
        {
          type: "code",
          label: "Don’t do this",
          language: "ts",
          code: "ssl: { rejectUnauthorized: false }",
        },
        "The traffic is still encrypted, but you no longer know who is on the other side. DigitalOcean says it too: [encryption alone does not protect against man-in-the-middle attacks](https://docs.digitalocean.com/products/databases/postgresql/how-to/secure/).",
        {
          type: "note",
          text: "I tried it. I wrote a small server that only pretends to be PostgreSQL and pointed the app at it. With `rejectUnauthorized: false` the app sent it the **database password in plain text**. With the CA certificate it closed the connection before sending anything.",
        },
      ],
    },
    {
      heading: "Download the CA certificate",
      blocks: [
        "Open your database in the DigitalOcean control panel, go to Connection Details and choose Download CA certificate. Then copy it to the server, outside the project folder:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "scp ca-certificate.crt deploy@your-server:~/shop-api/shared/db-ca.crt",
        },
        "This file is not a secret. It can only check the database, not log in to it. It is valid for years, but write down the date when it ends:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "openssl x509 -in db-ca.crt -noout -enddate",
        },
      ],
    },
    {
      heading: "Set up TypeORM",
      blocks: [
        {
          type: "code",
          label: "database.config.ts",
          language: "ts",
          code: `import { readFileSync } from 'node:fs';
import type { DataSourceOptions } from 'typeorm';

export function databaseConfig(): DataSourceOptions {
  const { DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME, DB_CA_PATH } =
    process.env;

  // never fall back to an unverified connection in production
  if (process.env.NODE_ENV === 'production' && !DB_CA_PATH) {
    throw new Error('DB_CA_PATH is missing');
  }

  return {
    type: 'postgres',
    host: DB_HOST,
    port: Number(DB_PORT ?? 5432),
    username: DB_USERNAME,
    password: DB_PASSWORD,
    database: DB_NAME,
    ssl: DB_CA_PATH ? { ca: readFileSync(DB_CA_PATH, 'utf8') } : false,
    poolSize: Number(process.env.DB_POOL_SIZE ?? 5),
    connectTimeoutMS: 10_000,
    synchronize: false,
  };
}`,
        },
        {
          type: "code",
          label: "app.module.ts",
          language: "ts",
          code: `TypeOrmModule.forRootAsync({
  useFactory: () => ({ ...databaseConfig(), autoLoadEntities: true }),
}),`,
        },
        {
          type: "code",
          label: ".env",
          language: "bash",
          code: `NODE_ENV=production
DB_HOST=private-your-cluster.db.ondigitalocean.com
DB_PORT=25060
DB_USERNAME=shop
DB_PASSWORD=<password>
DB_NAME=shop
DB_CA_PATH=/home/deploy/shop-api/shared/db-ca.crt`,
        },
        "Locally you leave `DB_CA_PATH` out and connect to your own PostgreSQL without SSL. In production the app refuses to start without it, so nobody can turn the check off by accident.",
        "Use the same function for your migrations. If the app checks the certificate and the migrations don’t, the password can still leak from there.",
      ],
    },
    {
      heading: "If you use a connection string",
      blocks: [
        "This one costs people hours. DigitalOcean gives you a URL that ends with `?sslmode=require`. If you pass both the URL and `ssl: { ca }`, the driver [throws away your `ssl` object](https://node-postgres.com/features/ssl), and the same error comes back.",
        "Remove `sslmode` from the URL and keep the `ssl` option:",
        {
          type: "code",
          label: "TypeORM options",
          language: "ts",
          code: `url: process.env.DATABASE_URL, // without ?sslmode=require
ssl: { ca: readFileSync(process.env.DB_CA_PATH!, 'utf8') },`,
        },
      ],
    },
    {
      heading: "Use the private network",
      blocks: [
        "If your Droplet and the database are in the same region and VPC, they can talk without going over the public internet. In Connection Details switch from Public network to VPC network and copy that host. It starts with `private-`.",
        "The certificate covers both names, so nothing else changes. I checked this on a real cluster. Don’t put the IP address in `DB_HOST`: use the name, because that is what the certificate is checked against and the address can change.",
        "To see which address the name leads to, run this on the server. It should start with `10.`:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "getent hosts private-your-cluster.db.ondigitalocean.com",
        },
      ],
    },
    {
      heading: "Limit who can connect",
      blocks: [
        "A database without trusted sources accepts connections from anywhere, and only the password protects it. Under Network Access add:",
        {
          type: "list",
          items: [
            "**Your Droplet**, chosen by name and not by IP address.",
            "**Your own IP address**, only while you need it.",
          ],
        },
        "Home IP addresses change. After a year the list is full of old ones that now belong to someone else, so remove them when you are done. For occasional access, an SSH tunnel through the server is cleaner:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "ssh -L 5433:private-your-cluster.db.ondigitalocean.com:25060 deploy@your-server",
        },
        "Now your database tool can connect to `localhost:5433`. The name `localhost` is not in the certificate, so choose “verify CA” there instead of “verify full”.",
      ],
    },
    {
      heading: "Give each app its own user",
      blocks: [
        "Don’t run the app as `doadmin`. Create a database and a user for each app in the control panel, under Users & Databases. A new user usually hits this error on the first migration:",
        {
          type: "code",
          label: "Error",
          language: "text",
          code: "permission denied for schema public",
        },
        "Since PostgreSQL 15, ordinary users can’t create tables in `public` until you allow it. Connect to the **new database** as `doadmin` and run:",
        {
          type: "code",
          label: "SQL",
          language: "sql",
          code: `GRANT USAGE, CREATE ON SCHEMA public TO shop;

-- other users on this cluster can't open this database
REVOKE CONNECT ON DATABASE shop FROM PUBLIC;
GRANT CONNECT ON DATABASE shop TO shop;`,
        },
        'By default every user on the cluster can connect to every database, which matters when two projects share one cluster. After these three lines the other app gets `permission denied for database "shop"`.',
      ],
    },
    {
      heading: "Don’t run out of connections",
      blocks: [
        "Small databases allow few connections. These are [the limits from DigitalOcean](https://docs.digitalocean.com/products/databases/postgresql/details/limits/):",
        {
          type: "table",
          head: ["Database memory", "Connections"],
          rows: [
            ["1 GB", "22"],
            ["2 GB", "47"],
            ["4 GB", "97"],
          ],
        },
        "The `pg` driver opens up to 10 for each process. Two apps with two PM2 processes each can ask for 40, and on the smallest plan some requests then fail:",
        {
          type: "code",
          label: "Error 53300",
          language: "text",
          code: "remaining connection slots are reserved for roles with the SUPERUSER attribute",
        },
        "You see it only under load, which is the worst time to find out. Count it in advance:",
        {
          type: "code",
          label: "Rule",
          language: "text",
          code: "apps × processes × poolSize + a few for migrations and your own tools < limit",
        },
        "With 22 connections and four processes, a `poolSize` of 4 is safe. That sounds small, but one connection can serve many short queries each second. In my test 30 queries went through a pool of 5 without an error. They just waited for their turn.",
        "If you need more processes, add a [connection pool](https://docs.digitalocean.com/products/databases/postgresql/how-to/manage-connection-pools/) in the control panel. It is PgBouncer in transaction mode, so keep migrations and anything with advisory locks or `LISTEN` on the direct connection.",
      ],
    },
    {
      heading: "Check that it works",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "Start the app with the correct `DB_CA_PATH`. It should connect.",
            "Point `DB_CA_PATH` to another certificate. The app has to **fail**. If it still connects, the check is off somewhere.",
            "Run the query below through the app’s connection. It should return `true`.",
            "Try to connect from a phone hotspot. It should time out, because that address is not a trusted source.",
          ],
        },
        {
          type: "code",
          label: "SQL",
          language: "sql",
          code: "SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid();",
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
              "Is rejectUnauthorized: false ever fine?",
              "Only for a throwaway test with no real data or passwords. On a private network the risk is smaller, but the correct setting is one line, so there is no reason to skip it.",
            ],
            [
              "Where do I put the certificate on Vercel or another host without files?",
              "Save its text in an environment variable and pass it straight to `ssl: { ca: process.env.DB_CA }`. If the host removes line breaks, store it as base64 and decode it.",
            ],
            [
              "Does this work with Prisma or plain pg?",
              "The `ssl` option here belongs to `pg`, so it works the same with plain `pg` and with tools that use it. Prisma has its own settings for the certificate, but the idea is the same.",
            ],
            [
              "What happens during database maintenance?",
              "Open connections are dropped and the pool makes new ones. In my test the next query after a dropped connection worked. A query that was running at that moment fails, so important work should be safe to repeat.",
            ],
          ],
        },
      ],
    },
  ],
  published: "2026-12-26",
  updated: "2026-12-26",
};
