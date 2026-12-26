import type { PostSource } from "../blogs";

export const nestjsVpsDeploy: PostSource = {
  slug: "deploy-nestjs-vps-github-actions-pm2-nginx",
  title: "Deploy NestJS to a VPS With GitHub Actions, PM2 and Nginx",
  excerpt:
    "Two APIs on one server, HTTPS, deploys that drop no requests and a server that comes back on its own after a restart.",
  category: "DevOps",
  seoTitle: "Deploy NestJS to a VPS: GitHub Actions, PM2, Nginx, SSL",
  seoDescription:
    "Deploy NestJS to an Ubuntu VPS with GitHub Actions, PM2 cluster mode and Nginx. Zero downtime, a check before each release, HTTPS, DNS on Vercel and rollback.",
  keywords: [
    "deploy NestJS",
    "NestJS PM2",
    "NestJS Nginx",
    "GitHub Actions deploy VPS",
    "zero downtime deployment",
  ],
  related: [
    "nestjs-digitalocean-postgres-ssl",
    "nestjs-bullmq-one-job-at-a-time-in-order",
  ],
  preview: {
    label: "deploy.sh",
    language: "bash",
    code: `# start the new release next to the old one
PORT=4999 node dist/main.js &
candidate=$!

if ! is_live 4999; then
  echo "The old one keeps running" >&2
  exit 1
fi`,
  },
  intro:
    "One small server can run several NestJS APIs for a few dollars a month. The hard part is not starting them, but what comes later: a deploy without dropped requests, a broken release that must not take the API down, and a server that restarts one day.",
  versions: "NestJS 12, Node.js 24, PM2 7, Nginx, Ubuntu 24.04",
  needs: [
    "An Ubuntu server that you can reach with an SSH key",
    "A domain",
    "A NestJS API in a GitHub repository, with `package-lock.json`",
    "A database. If it is on DigitalOcean, see [how to connect to it safely](/blog/nestjs-digitalocean-postgres-ssl)",
  ],
  sections: [
    {
      heading: "How it fits together",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "You push to `main`. GitHub Actions runs the tests and builds the app.",
            "The build goes to the server, into its own folder.",
            "The new release starts on a spare port. If it doesn’t answer, the deploy stops and the old one keeps running.",
            "PM2 replaces the processes one by one.",
          ],
        },
        "On the server it looks like this:",
        {
          type: "code",
          label: "/home/deploy",
          language: "text",
          code: `shop-api/
  current -> releases/9f2c1ab
  releases/
    9f2c1ab/
    71d0e44/
  shared/
    .env`,
        },
        "`current` is only a link. To go back to the old version you move the link, without a new build.",
        "I build on GitHub and not on the server, because `npm run build` can use up all the memory on a 1 or 2 GB machine and take the running API down with it.",
      ],
    },
    {
      heading: "Prepare the server",
      blocks: [
        "Create a separate user for the apps, then install Nginx, Certbot and a firewall:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `sudo adduser --disabled-password deploy
sudo apt install nginx certbot python3-certbot-nginx

sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable`,
        },
        "Allow OpenSSH **before** you turn the firewall on, or you will lock yourself out. Add the public key for deploys to `/home/deploy/.ssh/authorized_keys`.",
        "Install Node.js 24 for the whole system, for example from NodeSource, and then PM2 with `sudo npm install -g pm2`.",
        {
          type: "note",
          text: "I avoid `nvm` on servers. Commands sent over SSH and services started by the system don’t load it, so you get `node: command not found` in the deploy even though it works when you log in.",
        },
        "As the `deploy` user, create the folders and the `.env` file. `chmod 600` means only this user can read it:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `mkdir -p ~/shop-api/releases ~/shop-api/shared
nano ~/shop-api/shared/.env
chmod 600 ~/shop-api/shared/.env`,
        },
      ],
    },
    {
      heading: "Prepare the NestJS app",
      blocks: [
        {
          type: "code",
          label: "main.ts",
          language: "ts",
          code: `import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule);

// finish running requests before the old process stops
app.enableShutdownHooks();
// read the visitor's address from the header that Nginx sets
app.set('trust proxy', 'loopback');

// only Nginx on this server can reach the app
await app.listen(Number(process.env.PORT ?? 4000), '127.0.0.1');

// tells PM2 that the old process can go
process.send?.('ready');`,
        },
        "Each line here has a job during a deploy or behind Nginx. The address `127.0.0.1` is easy to forget: without it the API listens on the public address too, and only the firewall protects it.",
        "The health check asks the database as well, and says which release is answering:",
        {
          type: "code",
          label: "health.controller.ts",
          language: "ts",
          code: `import { Controller, Get } from '@nestjs/common';
import { basename } from 'node:path';
import { DataSource } from 'typeorm';

// "current" is a link, and this is the name of the folder behind it
const release = basename(process.cwd());

@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  async check() {
    await this.dataSource.query('SELECT 1');
    return { status: 'ok', release };
  }
}`,
        },
        {
          type: "code",
          label: "ecosystem.config.cjs",
          language: "js",
          code: `module.exports = {
  apps: [
    {
      name: 'shop-api',
      cwd: '/home/deploy/shop-api/current',
      script: 'dist/main.js',
      exec_mode: 'cluster',
      instances: 2,
      wait_ready: true,
      listen_timeout: 15000,
      kill_timeout: 10000,
    },
  ],
};`,
        },
        "Two processes in `cluster` mode are what makes a deploy without downtime possible, even on a server with one core. In `fork` mode, which is the default, `pm2 reload` is just a restart. Under the same traffic I got 300 errors out of 500 requests with `fork`, and none with `cluster`.",
        {
          type: "note",
          text: "With two processes, each `@Cron` job runs twice. Move such work to [a queue](/blog/nestjs-bullmq-one-job-at-a-time-in-order) or to a separate process with one instance. Count your database connections too, because each process has its own pool.",
        },
      ],
    },
    {
      heading: "Write the deploy script",
      blocks: [
        {
          type: "code",
          label: "scripts/deploy.sh",
          language: "bash",
          code: `#!/usr/bin/env bash
set -euo pipefail

release="$1"
app="$HOME/shop-api"

# the answer must come from this release, not from an older one
is_live() {
  for _ in {1..10}; do
    if curl -fs --max-time 3 "http://127.0.0.1:$1/health" | grep -q "$release"; then
      return 0
    fi
    sleep 2
  done
  return 1
}

cd "$app/releases/$release"
ln -sfn "$app/shared/.env" .env
npm ci --omit=dev
npm run migration:run

# start the new release next to the old one, before anyone uses it
PORT=4999 node dist/main.js &
candidate=$!
trap 'kill "$candidate" 2>/dev/null || true' EXIT

if ! is_live 4999; then
  echo "Release $release does not start, the old one keeps running" >&2
  exit 1
fi
kill "$candidate"

# switch the link, then replace the processes one by one
ln -sfn "$PWD" "$app/current"
pm2 startOrReload "$app/current/ecosystem.config.cjs"
is_live 4000
pm2 save

# keep the five newest releases
ls -1dt "$app"/releases/* | tail -n +6 | xargs -r rm -rf
echo "Release $release is live"`,
        },
        "The part in the middle is the most useful. My first version switched to the new release and went back if the check failed. With a release that crashed at start, the API was down for most of a minute. Now the new release has to answer on port 4999 first. When I repeated the test with the same broken release, not one request failed.",
        "Migrations run while the old version is still working, so the old code has to work with the new tables. Add a column in one release and remove the old one in a later release. Going back to an old version doesn’t undo migrations.",
      ],
    },
    {
      heading: "Deploy from GitHub Actions",
      blocks: [
        {
          type: "code",
          label: ".github/workflows/deploy.yml",
          language: "yaml",
          code: `name: Deploy

on:
  push:
    branches: [main]

concurrency:
  group: production
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      SERVER: deploy@\${{ vars.SERVER_HOST }}
      RELEASE: \${{ github.sha }}
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: npm

      - run: npm ci
      - run: npm test
      - run: npm run build

      - name: Set up SSH
        run: |
          install -d -m 700 ~/.ssh
          echo "\${{ secrets.SSH_PRIVATE_KEY }}" > ~/.ssh/id_ed25519
          echo "\${{ vars.SSH_KNOWN_HOSTS }}" > ~/.ssh/known_hosts
          chmod 600 ~/.ssh/id_ed25519

      - name: Upload the release
        run: |
          tar -czf - dist scripts package.json package-lock.json ecosystem.config.cjs |
            ssh "$SERVER" "mkdir -p shop-api/releases/$RELEASE && tar -xzf - -C shop-api/releases/$RELEASE"

      - name: Deploy
        run: ssh "$SERVER" "bash shop-api/releases/$RELEASE/scripts/deploy.sh $RELEASE"`,
        },
        "In the repository settings, under Secrets and variables, add:",
        {
          type: "table",
          head: ["Name", "Type", "Value"],
          rows: [
            [
              "`SSH_PRIVATE_KEY`",
              "Secret",
              "A key used only for deploys, without a passphrase",
            ],
            ["`SERVER_HOST`", "Variable", "The address of the server"],
            [
              "`SSH_KNOWN_HOSTS`",
              "Variable",
              "The output of `ssh-keyscan your-server`",
            ],
          ],
        },
        "Many guides turn off the host check with `StrictHostKeyChecking=no`. Then the deploy trusts any server that answers. With `SSH_KNOWN_HOSTS` it talks only to yours. Compare the key once with the one your own computer already knows.",
        "The `migration:run` script in `package.json` should use the built files, for example `typeorm migration:run -d dist/data-source.js`, because the server has no TypeScript.",
      ],
    },
    {
      heading: "Already deploying with git pull?",
      blocks: [
        "Many small APIs run from a clone on the server, and a deploy means logging in to run `git pull`, install, build, migrate and restart. You can automate exactly that without release folders. I did it for an API that already worked this way, and a deploy now takes about 45 seconds.",
        {
          type: "code",
          label: "scripts/deploy.sh",
          language: "bash",
          code: `#!/usr/bin/env bash
set -Eeuo pipefail

is_live() {
  for _ in {1..15}; do
    curl -fs --max-time 3 -o /dev/null "http://127.0.0.1:$1/health" && return 0
    sleep 2
  done
  return 1
}

go_back() {
  trap - ERR
  echo "Deploy failed, going back to $previous" >&2
  kill "$candidate" 2>/dev/null || true
  git reset --hard "$previous"
  npm ci
  npm run build
  pm2 reload shop-api
  exit 1
}

# bash reads a whole function first, so git can replace this file safely
main() {
  cd "$HOME/shop-api"

  # GitHub sends the commit, and it must be one from main
  commit="\${SSH_ORIGINAL_COMMAND:-}"
  if [[ ! "$commit" =~ ^[0-9a-f]{40}$ ]]; then
    echo "Expected a full commit hash" >&2
    exit 1
  fi
  git fetch origin main
  git merge-base --is-ancestor "$commit" origin/main

  previous="$(git rev-parse HEAD)"
  candidate=""
  trap go_back ERR
  git reset --hard "$commit"
  npm ci
  npm run build
  npm run migration:run

  # try the new version before anyone uses it
  PORT=4999 node dist/main.js &
  candidate=$!
  is_live 4999
  kill "$candidate"

  pm2 reload shop-api
  is_live 4000
  echo "$commit is live"
}

main
exit`,
        },
        "If any step fails, the server goes back to the previous commit. I tried it with a broken build and with a version that crashes at start, and no request failed. For that you need the PM2 config from above. Without `wait_ready` and a clean shutdown, a few requests failed.",
        "In the workflow, remove the upload and the old deploy step, and send only the commit:",
        {
          type: "code",
          label: ".github/workflows/deploy.yml",
          language: "yaml",
          code: `- name: Deploy
  run: ssh "$SERVER" "$GITHUB_SHA"`,
        },
        "Why not just `git pull`? Someone can push again while your deploy is running. Then `git pull` takes the newer commit, whose tests haven’t finished yet. With the hash, only the commit that passed goes live.",
        "This version also lets you limit the key. Change its line in `authorized_keys` to this:",
        {
          type: "code",
          label: "/home/deploy/.ssh/authorized_keys",
          language: "text",
          code: 'restrict,command="bash $HOME/shop-api/scripts/deploy.sh" ssh-ed25519 AAAA... github-actions',
        },
        "Now the key can only start this script. Whatever is sent over SSH arrives as text in `SSH_ORIGINAL_COMMAND`, and the script accepts only a commit from `main`. I asked the server to run `whoami` with that key, and it started the deploy script instead. If the key leaks, nobody can log in with it.",
        {
          type: "note",
          text: "Get the script to the server with one last `git pull` before the first automatic deploy. And stop editing code on the server, because `git reset --hard` removes such changes. The `.env` file stays, as long as git ignores it.",
        },
        "The price is that the build runs on the server and uses its memory, and going back needs a new build. For a new project I would start with release folders.",
      ],
    },
    {
      heading: "Point the domain to the server",
      blocks: [
        "A common setup is the website on Vercel and the API on your own server, both under one domain: `shop.com` and `api.shop.com`. You need one record for the API:",
        {
          type: "table",
          head: ["Type", "Name", "Value"],
          rows: [["`A`", "`api`", "The IP address of your server"]],
        },
        "The question is where to add it. You may have bought the domain in one place and moved its DNS to another. Then changes at the registrar do nothing. Ask who is in charge:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "dig +short NS shop.com",
        },
        {
          type: "table",
          head: ["Answer", "Add the record in"],
          rows: [
            ["`ns1.vercel-dns.com`", "Vercel, under Domains"],
            ["`dns1.registrar-servers.com`", "Namecheap, under Advanced DNS"],
            ["Something else", "The company in that name"],
          ],
        },
        "Always ask about the main domain, without `api`. Then check that the record works:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "dig +short api.shop.com",
        },
      ],
    },
    {
      heading: "Set up Nginx and HTTPS",
      blocks: [
        "Nginx receives all traffic and sends it to the right app by its domain:",
        {
          type: "code",
          label: "/etc/nginx/sites-available/shop-api",
          language: "nginx",
          code: `server {
    listen 80;
    server_name api.shop.com;

    # uploads larger than 1 MB get a 413 without this
    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`,
        },
        "For the second API, copy the file and change `server_name` and the port. Then turn both on:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `sudo ln -s /etc/nginx/sites-available/shop-api /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

sudo certbot --nginx -d api.shop.com
sudo certbot renew --dry-run`,
        },
        "Certbot adds the certificate to the config and renews it on its own. The last command checks that renewal will work. When you shut down an API, also remove its Nginx file and its certificate, or Certbot will keep trying to renew it.",
        "Thanks to `trust proxy`, `req.ip` is the visitor’s real address and not `127.0.0.1`. You need that for rate limiting. I also sent a fake `X-Forwarded-For` header, and the app still saw the real address.",
      ],
    },
    {
      heading: "Survive a server restart",
      blocks: [
        "This is the step most people miss, and you notice it only months later. PM2 restarts an app that crashes, but nothing starts PM2 itself after the server restarts. As the `deploy` user run:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "pm2 startup",
        },
        "It prints a command that starts with `sudo`. [Copy it and run it](https://pm2.keymetrics.io/docs/usage/startup/) from a user that can use `sudo`. Then, as `deploy`, save the list of apps:",
        { type: "code", label: "Terminal", language: "bash", code: "pm2 save" },
        "Now test it while nobody is using the server:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `sudo reboot
# a minute later
curl https://api.shop.com/health`,
        },
        "Without this step my test server came back with a 502. With it, the API answered a few seconds after the restart. Ubuntu needs a restart for kernel updates now and then, so it will happen sooner or later.",
        "PM2 logs grow without a limit, so also run `pm2 install pm2-logrotate`.",
      ],
    },
    {
      heading: "Go back to an old version",
      blocks: [
        "If a problem shows up after the deploy, move the link and reload:",
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: `cd ~/shop-api
ls -1t releases
ln -sfn ~/shop-api/releases/71d0e44 current
pm2 reload shop-api`,
        },
        "It takes a few seconds and drops no requests.",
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
              "`pm2 startup` was never run",
              "All APIs stay down after a restart",
            ],
            ["`fork` mode", "Errors on every deploy"],
            [
              "Only checking that the process runs",
              "A release that can’t reach the database counts as healthy",
            ],
            [
              "A plain `git pull` in the deploy",
              "A commit whose tests haven’t finished can go live",
            ],
            [
              "Building on a small server",
              "The build takes the memory from the running API",
            ],
            [
              "DNS record at the wrong company",
              "Nothing changes, no matter how long you wait",
            ],
            ["No `client_max_body_size`", "Uploads over 1 MB fail with a 413"],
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
              "Why not Docker?",
              "Docker is a good choice, especially if your apps need different versions of Node.js or a larger team works on them. For one or two Node.js apps on a small server, PM2 has fewer parts to learn and look after.",
            ],
            [
              "How many APIs fit on one server?",
              "It depends on memory. In my test a small NestJS process used about 135 MB. With two processes for each API, a 2 GB server has room for a few of them.",
            ],
            [
              "Do WebSockets work with this setup?",
              "They need two more headers in Nginx, `Upgrade` and `Connection`, together with `proxy_http_version 1.1`. Socket.IO in cluster mode also needs sticky sessions.",
            ],
            [
              "Why is there a 502 Bad Gateway?",
              "Nginx works, but the app doesn’t answer. Check `pm2 ls`, then `pm2 logs`, and see if the port in Nginx is the same as in `.env`.",
            ],
          ],
        },
      ],
    },
  ],
  published: "2026-12-26",
  updated: "2026-12-26",
};
