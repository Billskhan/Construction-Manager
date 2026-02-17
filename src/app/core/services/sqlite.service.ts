import { Injectable, signal } from '@angular/core';
import initSqlJs from 'sql.js';

@Injectable({ providedIn: 'root' })
export class SQLiteService {

  private db: any;
  private _database: any;
private isInitializing = false;
  readonly ready = signal(false);

  async init(): Promise<void> {
    if (this.db) return;

    console.log('⏳ Initializing SQL.js...');

    const SQL = await initSqlJs({
      locateFile: (file: string) => `assets/${file}`,
    });

//    this.db = new SQL.Database();
const saved = localStorage.getItem('construction-db');

if (saved) {
  const bytes = Uint8Array.from(atob(saved), c => c.charCodeAt(0));
  this.db = new SQL.Database(bytes);
} else {
  this.db = new SQL.Database();
}

    // ✅ Build compatibility layer ONCE
    this._database = {
    run: (sql: string, params: any[] = []) => {
      // Use db.run directly (keeps SQLite context)
      this.db.run(sql, params);

      // Now safely read last inserted id
      const res = this.db.exec(
        'SELECT last_insert_rowid() as id'
      );

      const lastId = res[0]?.values?.[0]?.[0];

      // Persist AFTER reading id
      if (!this.isInitializing) {
        this.persist();
      }

      return { changes: { lastId } };
    },

      query: (sql: string, params: any[] = []) => {
        const stmt = this.db.prepare(sql, params);
        const rows: any[] = [];

        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }

        stmt.free();
        return { values: rows };
      },

      execute: (sql: string) => {
        this.db.exec(sql);
      }
    };
this.isInitializing = true;
    await this.createTables();
    this.isInitializing = false;
this.persist();
    this.ready.set(true);
    console.log('✅ SQL.js initialized');
    // DEBUG ONLY
(window as any).sqlite = this;
  }

private persist() {
  if (this.isInitializing) return;

  const data = this.db.export();
  const blob = new Blob([data]);
  const reader = new FileReader();

  reader.onloadend = () => {
    const base64 = reader.result as string;
    localStorage.setItem('construction-db', base64.split(',')[1]);
  };

  reader.readAsDataURL(blob);
}



  // ✅ THIS now behaves exactly like Capacitor
  get database() {
    return this._database;
  }
// 🔥 BACKWARD COMPATIBILITY FOR YOUR WHOLE APP

async query(sql: string, params: any[] = []) {
  return this.database.query(sql, params);
}

async run(sql: string, params: any[] = []):
  Promise<{ changes: { lastId: number } }> {
  return this.database.run(sql, params);
}

  private async createTables() {
    const queries = [
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        phone TEXT,
        role TEXT,
        isActive INTEGER,
        createdAt TEXT
      );`,

      `CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        location TEXT,
        status TEXT,
        startDate TEXT,
        endDate TEXT,
        description TEXT,
        projectManager TEXT,
        plotSize TEXT,
        cashAmount REAL,
        financedAmount REAL,
        createdBy INTEGER,
        createdAt TEXT
      );`,
      
      `CREATE TABLE IF NOT EXISTS stages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER,
        name TEXT,
        sequence INTEGER,
        budget REAL,
        isActive INTEGER,
        UNIQUE(projectId, name)
      );`,
      `
      CREATE TABLE IF NOT EXISTS substages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        stageId INTEGER NOT NULL,
        name TEXT NOT NULL,
        sequence INTEGER,
        budget REAL,
        isActive INTEGER DEFAULT 1,
        UNIQUE(stageId, name)
      );
      `,
       
      `CREATE TABLE IF NOT EXISTS stage_templates (
        id INTEGER PRIMARY KEY,
        name TEXT,
        defaultSequence INTEGER
      );`
      ,
      `CREATE TABLE IF NOT EXISTS vendors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        addressLine1 TEXT,
        addressLine2 TEXT,
        city TEXT,
        contactPerson1 TEXT,
        contactNumber1 TEXT,
        contactPerson2 TEXT,
        contactNumber2 TEXT,
        dealsIn TEXT,
        vendorType TEXT,
        isPublic INTEGER DEFAULT 0,
        createdBy INTEGER,
        createdAt TEXT
      );`
      ,
      `CREATE TABLE IF NOT EXISTS project_vendors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER,
        vendorId INTEGER,
        isActive INTEGER DEFAULT 1,
        UNIQUE(projectId, vendorId)
        );`,
      
        `CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          projectId INTEGER,
          stageId INTEGER,
          subStageId INTEGER,
          vendorId INTEGER,
          contractId INTEGER,
          date TEXT,
          entryType TEXT,
          paymentMode TEXT,
          totalAmount REAL,
          creditAmount REAL,
          comments TEXT,
          createdBy INTEGER,
          createdAt TEXT,
          receiptNo TEXT
        );
      `,
      `CREATE TABLE IF NOT EXISTS transaction_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transactionId INTEGER,
        category TEXT,
        subCategory TEXT,
        itemName TEXT,
        quantity REAL,
        unit TEXT,
        length REAL,
        rate REAL,
        carriage REAL,
        amount REAL
      );`,
      `CREATE TABLE IF NOT EXISTS acknowledgements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transactionId INTEGER,
        status TEXT,
        method TEXT,
        acknowledgedAt TEXT,
        remarks TEXT
      );`,
      `CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        transactionId INTEGER,
        title TEXT,
        message TEXT,
        isRead INTEGER,
        createdAt TEXT
      );`
    ,
    `
        CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transactionId INTEGER,
        milestoneId INTEGER,
        amount REAL,
        paymentMode TEXT,
        paidAt TEXT,
        remarks TEXT,
        createdBy INTEGER,
        createdAt TEXT
      );
    `,
    
    `CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projectId INTEGER NOT NULL,
      vendorId INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      totalAmount REAL NOT NULL,
      startDate TEXT,
      endDate TEXT,
      createdBy INTEGER,
      createdAt TEXT
    );`,
      `CREATE TABLE IF NOT EXISTS contract_milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contractId INTEGER NOT NULL,
      stageId INTEGER,
      title TEXT NOT NULL,
      percentage REAL,
      plannedAmount REAL NOT NULL,
      dueDate TEXT,
      isCompleted INTEGER DEFAULT 0
    );`,


    ];

    for (const q of queries) {
      this.db.exec(q);
    }
// ✅ CREATE INDEXES (Performance Optimization)

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_contracts_project
  ON contracts(projectId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_contracts_vendor
  ON contracts(vendorId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_milestones_contract
  ON contract_milestones(contractId);
`);
this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_transactions_stage
  ON transactions(stageId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_transactions_project
  ON transactions(projectId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_transactions_vendor
  ON transactions(vendorId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_transactions_date
  ON transactions(date);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_payments_transaction
  ON payments(transactionId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_substages_stage
  ON substages(stageId);
`);

this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_transactions_substage
  ON transactions(subStageId);
`);












//this.persist();






    // ✅ Seed stage templates only once (App Configuration)
const checkStmt = this.db.prepare(
  `SELECT COUNT(*) as count FROM stage_templates`
);

checkStmt.step();
const count = checkStmt.getAsObject().count as number;
checkStmt.free();

if (count === 0) {
  console.log('🌱 Seeding stage templates...');

  this.db.exec(`
    INSERT INTO stage_templates (name, defaultSequence) VALUES
    ('Pre-Construction', 0),
    ('Excavation', 1),
    ('PCC', 2),
    ('RCC', 3),
    ('Brick Work', 4),
    ('Plaster', 5),
    ('Electrical', 6),
    ('Plumbing', 7),
    ('Paint', 8);
  `);

  //this.persist(); // important: save to localStorage
}
// Seed default substages if empty
const subCheck = this.db.prepare(
  `SELECT COUNT(*) as count FROM substages`
);

subCheck.step();
const subCount = subCheck.getAsObject().count as number;
subCheck.free();

if (subCount === 0) {
  console.log('🌱 Seeding substages...');

  // Example static seeding
  this.db.exec(`

    INSERT INTO substages (stageId, name, sequence)
SELECT id,
  CASE name
    WHEN 'Pre-Construction' THEN 'Setup'
    WHEN 'Excavation' THEN 'Digging'
    WHEN 'RCC' THEN 'Slab Casting'
    ELSE 'General'
  END,
  1
FROM stages;

  `);

  //this.persist();
}

  }
}