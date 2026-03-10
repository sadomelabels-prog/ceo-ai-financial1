import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

async function seed() {
  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Get or create a test user
    const [users] = await connection.query('SELECT id FROM users LIMIT 1');
    let userId;

    if (users.length > 0) {
      userId = users[0].id;
      console.log(`Using existing user with ID: ${userId}`);
    } else {
      // Create a test user
      const [result] = await connection.query(
        'INSERT INTO users (openId, name, email, loginMethod, role) VALUES (?, ?, ?, ?, ?)',
        ['test-user-001', 'Test Business Owner', 'test@example.com', 'demo', 'admin']
      );
      userId = result.insertId;
      console.log(`Created test user with ID: ${userId}`);
    }

    // Clear existing transactions and compliance events for this user
    await connection.query('DELETE FROM transactions WHERE userId = ?', [userId]);
    await connection.query('DELETE FROM complianceEvents WHERE userId = ?', [userId]);

    // Insert dummy transactions
    const transactions = [
      // Income transactions
      { type: 'income', category: 'Sales', amount: 50000, description: 'Client Project A', date: new Date('2026-03-01') },
      { type: 'income', category: 'Sales', amount: 35000, description: 'Client Project B', date: new Date('2026-03-05') },
      { type: 'income', category: 'Consulting', amount: 15000, description: 'Consulting Services', date: new Date('2026-03-08') },
      { type: 'income', category: 'Sales', amount: 42000, description: 'Client Project C', date: new Date('2026-03-10') },
      
      // Expense transactions
      { type: 'expense', category: 'Salaries', amount: 25000, description: 'Monthly salaries', date: new Date('2026-03-01') },
      { type: 'expense', category: 'Office Rent', amount: 8000, description: 'Office rent', date: new Date('2026-03-01') },
      { type: 'expense', category: 'Utilities', amount: 2500, description: 'Electricity and water', date: new Date('2026-03-05') },
      { type: 'expense', category: 'Software', amount: 3000, description: 'Software licenses', date: new Date('2026-03-07') },
      { type: 'expense', category: 'Marketing', amount: 5000, description: 'Digital marketing', date: new Date('2026-03-10') },
      { type: 'expense', category: 'Supplies', amount: 1500, description: 'Office supplies', date: new Date('2026-03-12') },
      { type: 'expense', category: 'Travel', amount: 4000, description: 'Client meeting travel', date: new Date('2026-03-15') },
    ];

    for (const tx of transactions) {
      await connection.query(
        'INSERT INTO transactions (userId, type, category, amount, description, transactionDate) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, tx.type, tx.category, tx.amount * 100, tx.description, tx.date]
      );
    }

    console.log(`✓ Inserted ${transactions.length} dummy transactions`);

    // Insert dummy compliance events
    const complianceEvents = [
      {
        title: 'VAT Return Submission',
        description: 'Monthly VAT return due to SARS',
        dueDate: new Date('2026-04-15'),
        category: 'sars',
      },
      {
        title: 'Provisional Tax Payment',
        description: 'Quarterly provisional tax payment',
        dueDate: new Date('2026-04-30'),
        category: 'sars',
      },
      {
        title: 'Annual Tax Return Filing',
        description: 'Annual income tax return submission',
        dueDate: new Date('2026-06-30'),
        category: 'sars',
      },
      {
        title: 'CIPC Annual Return',
        description: 'Annual return filing with CIPC',
        dueDate: new Date('2026-05-31'),
        category: 'cipc',
      },
      {
        title: 'Director Changes Update',
        description: 'Update director information if applicable',
        dueDate: new Date('2026-07-15'),
        category: 'cipc',
      },
      {
        title: 'Financial Statements Review',
        description: 'Review and finalize financial statements',
        dueDate: new Date('2026-05-15'),
        category: 'other',
      },
    ];

    for (const event of complianceEvents) {
      await connection.query(
        'INSERT INTO complianceEvents (userId, title, description, dueDate, category, completed) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, event.title, event.description, event.dueDate, event.category, 0]
      );
    }

    console.log(`✓ Inserted ${complianceEvents.length} dummy compliance events`);
    console.log('\n✓ Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seed();
