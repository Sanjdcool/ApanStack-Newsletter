// scripts/export-supabase.mjs
// Exports all data from Supabase and imports into local PostgreSQL
// Uses raw pg client to avoid Prisma version issues

import pg from 'pg';
const { Client } = pg;

const SUPABASE_URL = "postgresql://postgres.imenwgqxtlwxmbtadkri:Aadya%409112021@aws-1-ap-south-1.pooler.supabase.com:5432/postgres";
const LOCAL_URL = "postgresql://postgres:aadya@localhost:5432/letterstack";

async function run() {
  const source = new Client({ connectionString: SUPABASE_URL });
  const target = new Client({ connectionString: LOCAL_URL });

  try {
    console.log("Connecting to Supabase...");
    await source.connect();
    console.log("Connected to Supabase ✓");

    console.log("Connecting to local PostgreSQL...");
    await target.connect();
    console.log("Connected to local ✓");

    // Get all tables with row counts
    const { rows: tables } = await source.query(`
      SELECT t.tablename 
      FROM pg_tables t 
      WHERE t.schemaname = 'public' 
        AND t.tablename != '_prisma_migrations'
      ORDER BY t.tablename
    `);

    console.log(`\nFound ${tables.length} tables\n`);

    // Check which tables have data
    const tablesWithData = [];
    for (const { tablename } of tables) {
      const { rows } = await source.query(`SELECT COUNT(*) as cnt FROM "${tablename}"`);
      const count = parseInt(rows[0].cnt);
      if (count > 0) {
        tablesWithData.push({ name: tablename, count });
        console.log(`  ${tablename}: ${count} rows`);
      }
    }

    if (tablesWithData.length === 0) {
      console.log("No data found in Supabase!");
      return;
    }

    console.log(`\n${tablesWithData.length} tables with data. Starting export...\n`);

    // Disable FK constraints during import
    await target.query("SET session_replication_role = 'replica';");

    // Clear local tables first (in case of re-run)
    for (const { name } of tablesWithData.reverse()) {
      await target.query(`DELETE FROM "${name}"`);
    }
    tablesWithData.reverse(); // restore order

    // Export & import each table
    for (const { name, count } of tablesWithData) {
      try {
        // Get all columns for this table from source
        const { rows: colInfo } = await source.query(`
          SELECT column_name FROM information_schema.columns 
          WHERE table_schema = 'public' AND table_name = $1 
          ORDER BY ordinal_position
        `, [name]);
        const srcCols = colInfo.map(c => c.column_name);

        // Get columns that exist in local table too
        const { rows: localColInfo } = await target.query(`
          SELECT column_name FROM information_schema.columns 
          WHERE table_schema = 'public' AND table_name = $1 
          ORDER BY ordinal_position
        `, [name]);
        const localCols = new Set(localColInfo.map(c => c.column_name));

        // Only transfer columns that exist in both
        const commonCols = srcCols.filter(c => localCols.has(c));

        if (commonCols.length === 0) {
          console.log(`  ⚠ ${name}: no matching columns, skipping`);
          continue;
        }

        const colList = commonCols.map(c => `"${c}"`).join(', ');

        // Fetch all rows
        const { rows: data } = await source.query(`SELECT ${colList} FROM "${name}"`);

        if (data.length === 0) continue;

        // Build batch INSERT
        let inserted = 0;
        const batchSize = 100;

        for (let i = 0; i < data.length; i += batchSize) {
          const batch = data.slice(i, i + batchSize);
          const values = [];
          const placeholders = [];

          batch.forEach((row, batchIdx) => {
            const rowPlaceholders = [];
            commonCols.forEach((col, colIdx) => {
              const paramIdx = batchIdx * commonCols.length + colIdx + 1;
              rowPlaceholders.push(`$${paramIdx}`);
              values.push(row[col]);
            });
            placeholders.push(`(${rowPlaceholders.join(', ')})`);
          });

          await target.query(
            `INSERT INTO "${name}" (${colList}) VALUES ${placeholders.join(', ')} ON CONFLICT DO NOTHING`,
            values
          );
          inserted += batch.length;
        }

        console.log(`  ✓ ${name}: ${inserted} rows imported`);
      } catch (err) {
        console.log(`  ✗ ${name}: ${err.message}`);
      }
    }

    // Re-enable FK constraints
    await target.query("SET session_replication_role = 'origin';");

    console.log("\n✓ Export complete!");

  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    await source.end();
    await target.end();
  }
}

run();
