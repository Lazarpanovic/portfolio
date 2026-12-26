import type { PostSource } from "../blogs";

export const typeormMssqlParameters: PostSource = {
  slug: "typeorm-mssql-2100-parameters-error",
  title: "Fix the 2100 Parameters Error in TypeORM and SQL Server",
  excerpt:
    "Why SQL Server refuses your insert or IN query, how many rows really fit, and four ways around it with the time each one took.",
  category: "Databases",
  seoTitle: "Fix “Too Many Parameters” (2100) in TypeORM and SQL Server",
  seoDescription:
    "The server supports a maximum of 2100 parameters: why TypeORM hits it on insert, save and In(), and how to fix it with chunks, OPENJSON or a bulk insert.",
  keywords: [
    "TypeORM MSSQL",
    "2100 parameters",
    "too many parameters",
    "SQL Server bulk insert",
    "OPENJSON",
  ],
  related: [
    "nestjs-bullmq-one-job-at-a-time-in-order",
    "how-i-handle-user-sessions-in-nestjs",
  ],
  preview: {
    label: "chunk.ts",
    code: `const MAX_PARAMETERS = 2000;
const MAX_ROWS = 1000;

export const rowsPerInsert = (columns: number) =>
  Math.min(
    MAX_ROWS,
    Math.floor(MAX_PARAMETERS / columns),
  );`,
  },
  intro:
    "Your code works with test data. Then someone imports a bigger file and SQL Server answers that the request has too many parameters. Here is where the limit comes from and which fix fits which case.",
  versions: "TypeORM 1.1, mssql 12, SQL Server 2022",
  needs: [
    "A project with TypeORM and SQL Server or Azure SQL",
    "A query that fails with error 8003",
  ],
  sections: [
    {
      heading: "What the error means",
      blocks: [
        {
          type: "code",
          label: "Error 8003",
          language: "text",
          code: `The incoming request has too many parameters.
The server supports a maximum of 2100 parameters.
Reduce the number of parameters and resend the request.`,
        },
        "SQL Server takes [at most 2,100 parameters](https://learn.microsoft.com/en-us/sql/sql-server/maximum-capacity-specifications-for-sql-server) in one request. TypeORM sends every value as a parameter, which is what protects you from SQL injection. So the values add up fast:",
        {
          type: "list",
          items: [
            "`insert` with 500 products and 5 columns is 2,500 parameters.",
            "`In(ids)` with 3,000 IDs is 3,000 parameters.",
            "`save` needs parameters for the rows, and also for the query that checks which rows already exist.",
          ],
        },
        {
          type: "note",
          text: "The real limit is **2,098**. The driver runs your query through `sp_executesql`, and the query text and the parameter list take two places. In my test `In()` worked with 2,098 IDs and failed with 2,099.",
        },
      ],
    },
    {
      heading: "Which fix to use",
      blocks: [
        {
          type: "table",
          head: ["You want to", "Use"],
          rows: [
            ["Insert up to a few thousand rows", "Chunks in a transaction"],
            ["Insert tens of thousands of rows", "A bulk insert"],
            ["Insert or update with `save`", "The `chunk` option"],
            [
              "Find rows by a long list of IDs",
              "Chunks, or `OPENJSON` if you also sort or page",
            ],
          ],
        },
      ],
    },
    {
      heading: "Insert in chunks",
      blocks: [
        "The size of a chunk depends on the number of columns, so a fixed number like 1,000 will fail sooner or later. This helper calculates it:",
        {
          type: "code",
          label: "chunk.ts",
          language: "ts",
          code: `// SQL Server allows 2,100 parameters in one request, and the driver uses two.
// Rounding down leaves room for a few other conditions in the same query.
const MAX_PARAMETERS = 2000;
// One INSERT ... VALUES takes at most 1,000 rows.
const MAX_ROWS = 1000;

/** How many rows fit in one INSERT when each row has this many columns. */
export const rowsPerInsert = (columns: number) =>
  Math.min(MAX_ROWS, Math.floor(MAX_PARAMETERS / columns));

export function chunk<T>(items: T[], size = MAX_PARAMETERS): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}`,
        },
        "The second limit is easy to miss. A table with one or two columns stays under 2,100 parameters, but one `INSERT ... VALUES` still accepts [no more than 1,000 rows](https://learn.microsoft.com/en-us/sql/t-sql/queries/table-value-constructor-transact-sql).",
        "I use this small entity in the examples:",
        {
          type: "code",
          label: "product.entity.ts",
          language: "ts",
          code: `import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 40 })
  sku: string;

  @Column({ type: 'nvarchar', length: 200 })
  name: string;

  @Column({ type: 'int' })
  stock: number;

  @Column({ type: 'bit' })
  active: boolean;
}`,
        },
        "TypeORM knows how many columns the entity has, so nobody has to update a number when you add one:",
        {
          type: "code",
          label: "products.service.ts",
          language: "ts",
          code: `async insertAll(products: Product[]) {
  const { columns } = this.dataSource.getMetadata(Product);

  await this.dataSource.transaction(async (manager) => {
    for (const rows of chunk(products, rowsPerInsert(columns.length))) {
      await manager.insert(Product, rows);
    }
  });
}`,
        },
        "The transaction matters. Without it, an error in the fifth chunk leaves the first four in the table. When I put a duplicate ID at the end of the list, nothing was saved, which is what you want.",
      ],
    },
    {
      heading: "Use the chunk option with save",
      blocks: [
        "`save` has the solution built in:",
        {
          type: "code",
          label: "products.service.ts",
          language: "ts",
          code: `async saveAll(products: Product[]) {
  await this.dataSource.manager.save(Product, products, { chunk: 300 });
}`,
        },
        "All chunks run in one transaction, so here too you get everything or nothing. Choose a number so that rows times columns stays under 2,000.",
        {
          type: "note",
          text: "`save` is slow for updates, because it sends one `UPDATE` for each changed row. 10,000 existing rows took about 12 seconds in my test. If you only add new rows, use `insert`.",
        },
      ],
    },
    {
      heading: "Bulk insert for large imports",
      blocks: [
        "For big imports skip parameters completely. The `mssql` package can send rows as a stream, the same way the `bcp` tool does. TypeORM already uses this package, so you can borrow its connection pool:",
        {
          type: "code",
          label: "products.service.ts",
          language: "ts",
          code: `import mssql from 'mssql';
import type { SqlServerDriver } from 'typeorm/driver/sqlserver/SqlServerDriver.js';

async bulkInsert(products: Product[]) {
  const table = new mssql.Table('products');
  table.columns.add('id', mssql.Int, { nullable: false });
  table.columns.add('sku', mssql.VarChar(40), { nullable: false });
  table.columns.add('name', mssql.NVarChar(200), { nullable: false });
  table.columns.add('stock', mssql.Int, { nullable: false });
  table.columns.add('active', mssql.Bit, { nullable: false });

  for (const { id, sku, name, stock, active } of products) {
    table.rows.add(id, sku, name, stock, active);
  }

  // the connection pool TypeORM already uses
  const pool = (this.dataSource.driver as SqlServerDriver).master;
  await new mssql.Request(pool).bulk(table);
}`,
        },
        "Install the types with `npm install -D @types/mssql`. The column types and `nullable` have to match the table.",
        "These are the times from my laptop, with SQL Server in Docker and 5 columns:",
        {
          type: "table",
          head: ["Rows", "insert in chunks", "Bulk insert"],
          rows: [
            ["10,000", "1.8 s", "0.04 s"],
            ["100,000", "17 s", "0.4 s"],
          ],
        },
        "Your numbers will differ, but the gap will stay large. The price is that TypeORM does not see these rows: no `@BeforeInsert`, no subscribers and no default values from the entity. It also uses its own connection, so it is not part of a TypeORM transaction.",
      ],
    },
    {
      heading: "Find rows by many IDs",
      blocks: [
        "For a simple lookup, split the IDs and join the results:",
        {
          type: "code",
          label: "products.service.ts",
          language: "ts",
          code: `async findByIds(ids: number[]) {
  const found: Product[] = [];

  for (const part of chunk([...new Set(ids)])) {
    found.push(
      ...(await this.dataSource.manager.findBy(Product, { id: In(part) })),
    );
  }

  return found;
}`,
        },
        "The `Set` removes duplicates. Otherwise the same ID in two chunks returns the same row twice.",
        "Chunks stop working when you need `ORDER BY`, paging or a count, because each chunk knows only about its own rows. In that case send all IDs as **one** parameter and let SQL Server open the list:",
        {
          type: "code",
          label: "products.service.ts",
          language: "ts",
          code: `  findActiveByIds(ids: number[]) {
    return this.dataSource
      .getRepository(Product)
      .createQueryBuilder('product')
      .where('product.active = 1')
      .andWhere(
        'product.id IN (SELECT CAST(value AS int) FROM OPENJSON(:ids))',
        { ids: JSON.stringify(ids) },
      )
      .orderBy('product.name')
      .take(50)
      .getMany();
  }`,
        },
        "[`OPENJSON`](https://learn.microsoft.com/en-us/sql/t-sql/functions/openjson-transact-sql) needs SQL Server 2016 or newer and database compatibility level 130 or higher. With 10,000 IDs this query took 44 ms, and the values are still parameters, so it is safe from SQL injection.",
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
              "A fixed chunk of 1,000 rows",
              "Works for two columns, fails for three",
            ],
            [
              "A chunk of exactly 2,100 IDs",
              "Fails, because only 2,098 are free",
            ],
            [
              "Chunks without a transaction",
              "Half of the import stays after an error",
            ],
            [
              "Forgetting other conditions",
              "`WHERE` values in the same query count too",
            ],
            [
              "Building the `IN` list as text",
              "It passes the limit and opens the door to SQL injection",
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
              "Can I raise the limit of 2100 parameters?",
              "No. It is fixed in SQL Server and is the same in Azure SQL.",
            ],
            [
              "Does PostgreSQL have this problem?",
              "Yes, but much later. Its limit is 65,535 parameters in one query, so you meet it only with large inserts.",
            ],
            [
              "Does this happen in Prisma or Entity Framework too?",
              "The limit is in SQL Server, so any tool that sends values as parameters can reach it. Some split the work for you, some don’t.",
            ],
            [
              "Should I run the chunks in parallel?",
              "Not inside a transaction, because a transaction uses one connection. One after another is also easier on the database.",
            ],
          ],
        },
      ],
    },
  ],
  published: "2026-12-26",
  updated: "2026-12-26",
};
