import type { PostSource } from "../blogs";

export const nestjsQueueOrder: PostSource = {
  slug: "nestjs-bullmq-one-job-at-a-time-in-order",
  title: "NestJS and BullMQ: One Job at a Time, in Order",
  excerpt:
    "Send changes to an ERP or CRM one by one, across all your servers, and keep the order when the other side is down.",
  category: "NestJS",
  seoTitle: "NestJS BullMQ: Process Jobs One at a Time, in Order",
  seoDescription:
    "Concurrency 1 is not enough with two servers. Build a strict FIFO queue in NestJS with BullMQ: global concurrency, retries that keep order and safe restarts.",
  keywords: [
    "NestJS BullMQ",
    "BullMQ FIFO",
    "BullMQ global concurrency",
    "BullMQ retry order",
    "ERP integration",
  ],
  related: [
    "typeorm-mssql-2100-parameters-error",
    "how-i-handle-user-sessions-in-nestjs",
  ],
  preview: {
    label: "erp.service.ts",
    code: `async onApplicationBootstrap() {
  await this.queue.waitUntilReady();
  // one job at a time across all servers
  await this.queue.setGlobalConcurrency(1);
}

async pushOrder(orderId: string) {
  await this.queue.add('order', { orderId });
}`,
  },
  intro:
    "Many ERP and CRM systems don’t like parallel requests, and they need changes in the right order. This guide builds a queue in NestJS that sends one change at a time, no matter how many servers you run, and doesn’t lose its place when the other system goes down.",
  versions: "NestJS 12, BullMQ 6, ioredis 6, Redis",
  needs: [
    "A NestJS API",
    "Redis, with `maxmemory-policy` set to `noeviction` so it never throws jobs away",
    "An `OrdersService` with `findById`, or any other data you want to send",
  ],
  sections: [
    {
      heading: "Why concurrency 1 is not enough",
      blocks: [
        "The usual advice is to set `concurrency: 1`. That limit belongs to one worker. With two servers you have two workers, and both send at the same time.",
        "Retries are the second trap. When a job fails and waits for its `backoff`, the queue goes on with the next one. I added six jobs and made the second one fail once. This is the order in which they arrived:",
        {
          type: "code",
          label: "Order of arrival",
          language: "text",
          code: "c0  c2  c3  c4  c5  c1",
        },
        "If `c1` creates a customer and `c2` creates an order for that customer, `c2` fails as well. Without `backoff` the result was the same.",
        "So we need three things:",
        {
          type: "list",
          items: [
            "**One limit for all servers**, kept in Redis.",
            "**Retries inside the job**, so it keeps its place in line.",
            "**A safe restart**, so a deploy or a crash doesn’t skip or lose a job.",
          ],
        },
      ],
    },
    {
      heading: "Install and connect",
      blocks: [
        {
          type: "code",
          label: "Terminal",
          language: "bash",
          code: "npm install @nestjs/bullmq bullmq ioredis",
        },
        "BullMQ 6 no longer installs `ioredis` for you. Without it the app stops with “could not load the optional ioredis package”.",
        {
          type: "code",
          label: "redis.ts",
          language: "ts",
          code: `export const redis = {
  host: process.env.REDIS_HOST ?? 'localhost',
  port: Number(process.env.REDIS_PORT ?? 6379),
};`,
        },
        {
          type: "code",
          label: "app.module.ts",
          language: "ts",
          code: `import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ErpModule } from './erp/erp.module.js';
import { redis } from './redis.js';

@Module({
  imports: [
    BullModule.forRoot({ connection: redis }),
    ErpModule,
  ],
})
export class AppModule {}`,
        },
        {
          type: "note",
          text: "Imports in this guide end in `.js` because NestJS 12 projects use ES modules. In an older CommonJS project, leave the ending out.",
        },
      ],
    },
    {
      heading: "Register the queue",
      blocks: [
        {
          type: "code",
          label: "erp/erp.queue.ts",
          language: "ts",
          code: `export const ERP_QUEUE = 'erp';

export type ErpJob = { orderId: string };`,
        },
        {
          type: "code",
          label: "erp/erp.module.ts",
          language: "ts",
          code: `import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { redis } from '../redis.js';
import { ErpClient } from './erp.client.js';
import { ErpProcessor } from './erp.processor.js';
import { ERP_QUEUE } from './erp.queue.js';
import { ErpService } from './erp.service.js';

@Module({
  imports: [
    OrdersModule,
    BullModule.registerQueue({
      name: ERP_QUEUE,
      // fail at once when Redis is down, instead of leaving the request hanging
      connection: { ...redis, enableOfflineQueue: false },
      defaultJobOptions: { removeOnComplete: 1000, removeOnFail: false },
    }),
  ],
  providers: [ErpClient, ErpProcessor, ErpService],
  exports: [ErpService],
})
export class ErpModule {}`,
        },
        "`enableOfflineQueue: false` is there for your users. By default, [`add` waits until Redis is back](https://docs.bullmq.io/patterns/failing-fast-when-redis-is-down), so a request hangs with no error. With this option it fails at once and you can answer with a 503.",
      ],
    },
    {
      heading: "Set one limit for all servers",
      blocks: [
        {
          type: "code",
          label: "erp/erp.service.ts",
          language: "ts",
          code: `import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ERP_QUEUE, type ErpJob } from './erp.queue.js';

@Injectable()
export class ErpService implements OnApplicationBootstrap {
  constructor(@InjectQueue(ERP_QUEUE) private readonly queue: Queue<ErpJob>) {}

  async onApplicationBootstrap() {
    await this.queue.waitUntilReady();
    // one job at a time across all servers, not only in this process
    await this.queue.setGlobalConcurrency(1);
  }

  async pushOrder(orderId: string) {
    await this.queue.add('order', { orderId });
  }
}`,
        },
        "[`setGlobalConcurrency`](https://docs.bullmq.io/guide/queues/global-concurrency) saves the limit in Redis, where every worker reads it. Setting it again on each start changes nothing.",
        "The job carries only the ID. The worker reads the order when its turn comes, so the ERP always gets the latest state and not a copy from ten minutes ago.",
      ],
    },
    {
      heading: "Write the worker",
      blocks: [
        {
          type: "code",
          label: "erp/erp.processor.ts",
          language: "ts",
          code: `import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { OrdersService } from '../orders/orders.service.js';
import { redis } from '../redis.js';
import { ErpClient } from './erp.client.js';
import { ERP_QUEUE, type ErpJob } from './erp.queue.js';

@Processor(ERP_QUEUE, {
  // workers should wait for Redis, so they keep the normal connection
  connection: redis,
  concurrency: 1,
  maxStalledCount: 3,
})
export class ErpProcessor extends WorkerHost {
  private readonly logger = new Logger(ErpProcessor.name);

  constructor(
    private readonly orders: OrdersService,
    private readonly erp: ErpClient,
  ) {
    super();
  }

  async process(job: Job<ErpJob>) {
    // read the order now, so the ERP gets its latest state
    const order = await this.orders.findById(job.data.orderId);
    await this.erp.putOrder(order.id, order);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<ErpJob> | undefined, error: Error) {
    this.logger.error(\`Order \${job?.data.orderId} not sent: \${error.message}\`);
  }
}`,
        },
        "The worker has its own `connection` without `enableOfflineQueue: false`. A worker should wait patiently for Redis, while a web request should not.",
      ],
    },
    {
      heading: "Retry without losing the place in line",
      blocks: [
        "The retry is a plain loop in the client. While it waits, the job stays active and holds the only free place, so nothing can pass it.",
        {
          type: "code",
          label: "erp/erp.client.ts",
          language: "ts",
          code: `import { Injectable } from '@nestjs/common';
import { setTimeout as sleep } from 'node:timers/promises';
import { UnrecoverableError } from 'bullmq';

const DELAYS = [1_000, 5_000, 15_000, 30_000];

@Injectable()
export class ErpClient {
  /** Retries here, so the job keeps its place in line while it waits. */
  async putOrder(id: string, order: unknown) {
    for (let attempt = 0; ; attempt++) {
      const response = await this.send(id, order);
      if (response?.ok) return;

      const status = response?.status ?? 0;
      const temporary = status === 0 || status === 429 || status >= 500;
      if (!temporary) {
        throw new UnrecoverableError(\`ERP refused order \${id}: \${status}\`);
      }

      const delay = DELAYS[attempt];
      if (delay === undefined) {
        throw new Error(\`ERP is not available, last status \${status}\`);
      }

      const retryAfter = Number(response?.headers.get('retry-after')) || 0;
      await sleep(Math.max(delay, retryAfter * 1000));
    }
  }

  private async send(id: string, order: unknown) {
    try {
      return await fetch(\`\${process.env.ERP_URL}/orders/\${id}\`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(order),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      return null; // no connection or no answer in time
    }
  }
}`,
        },
        "It treats answers in three ways:",
        {
          type: "table",
          head: ["Answer", "What we do"],
          rows: [
            [
              "No answer, `429` or `5xx`",
              "Wait and try again. `Retry-After` is respected when it is a number of seconds",
            ],
            [
              "Other errors, such as `400` or `422`",
              "Stop at once. The same data will be refused every time",
            ],
            [
              "Still down after five tries",
              "The job goes to the failed list and the next one starts",
            ],
          ],
        },
        "The request is a `PUT` with your own ID on purpose. If the ERP saves the order but the answer gets lost, the same order is sent again. A `PUT` writes over it, while a `POST` could create a second one. If your ERP only has `POST`, look for an external ID or an idempotency key in its documentation.",
        {
          type: "note",
          text: "Waiting has a price: while one job retries, all the others wait too. That is what strict order means. If only the changes of one customer have to be in order, a queue for each group of customers is faster.",
        },
      ],
    },
    {
      heading: "Survive deploys and crashes",
      blocks: [
        {
          type: "code",
          label: "main.ts",
          language: "ts",
          code: `import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
app.enableShutdownHooks();
await app.listen(Number(process.env.PORT ?? 4000));`,
        },
        "`enableShutdownHooks` lets the worker finish its current job before the server stops. The rest stay in Redis for the next one.",
        "If the server dies in the middle, BullMQ notices that nobody renews the lock on the job and [puts it back](https://docs.bullmq.io/guide/jobs/stalled). I killed the process with `kill -9`, and the same job ran again first, about 60 seconds later, followed by the others in order. `maxStalledCount: 3` lets this happen up to three times before the job counts as failed. The default is one.",
        "One gap is left: the order is saved in your database, but Redis is down and `pushOrder` fails. Keep a column such as `erp_synced_at` on the order, clear it on each change and set it after a successful send. A small job every few minutes can then add whatever is still empty.",
      ],
    },
    {
      heading: "Check that it works",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "Start the API twice on different ports, with the same Redis.",
            "Add 40 orders and log the start and end of each request. No two should overlap.",
            "Let the ERP answer `503` for one order. The orders behind it should wait.",
            "Stop Redis and add an order. You should get an error at once.",
            "Kill one server with `kill -9` during a request. The other one should pick the job up after about a minute.",
          ],
        },
        "I ran these checks against a fake ERP that counts parallel requests. The highest number was one, and the order was right every time.",
      ],
    },
    {
      heading: "Common mistakes",
      blocks: [
        {
          type: "table",
          head: ["Mistake", "What happens"],
          rows: [
            ["Only `concurrency: 1`", "Two servers send two requests at once"],
            [
              "`attempts` and `backoff` when order matters",
              "A failed job ends up behind the newer ones",
            ],
            ["The whole order inside the job", "Old data overwrites new data"],
            [
              "Nobody looks at failed jobs",
              "An order is missing in the ERP and the customer tells you first",
            ],
            [
              "Redis that also works as a cache with eviction",
              "Jobs disappear when memory runs out",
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
              "Is BullMQ first in, first out by default?",
              "Jobs start in the order they were added. With several workers they can finish in a different order, and a retry sends a job to the back.",
            ],
            [
              "Can I use the rate limiter instead?",
              "It solves a different problem. `limiter` controls how many jobs start in a period of time, not how many run together. You can use both.",
            ],
            [
              "What is the difference between Bull and BullMQ?",
              "BullMQ is the newer version from the same authors. Bull only gets fixes, so use BullMQ for new projects.",
            ],
            [
              "How do I run a failed job again?",
              "Call `job.retry()` or use a dashboard such as Bull Board. The worker reads the order from the database again, so it sends the current state.",
            ],
          ],
        },
      ],
    },
  ],
  published: "2026-12-26",
  updated: "2026-12-26",
};
