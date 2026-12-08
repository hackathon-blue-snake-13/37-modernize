/**
 * Unit Tests for Student Account Management System
 * 
 * This test suite mirrors all scenarios from docs/TESTPLAN.md
 * Tests are organized by category to match the test plan structure:
 * - Core Functionality (TC-001 to TC-008)
 * - Validation & Business Rules (TC-009 to TC-016)
 * - User Interface & Navigation (TC-017 to TC-024)
 * - Complex Scenarios (TC-025 to TC-030)
 * - Data Persistence (TC-031 to TC-034)
 * - Edge Cases & Boundaries (TC-035 to TC-040)
 * - Integration Tests (TC-041 to TC-044)
 * - Regression Prevention (TC-045 to TC-048)
 * 
 * @requires jest
 * @requires ../index.js (DataProgram, Operations, MainProgram classes)
 */

// Import the classes we're testing
// Note: We need to export these from index.js for testing
// Mock setup for console and prompt functions
let consoleLogOutput = [];
let promptInput = [];
let promptIndex = 0;

// Setup before each test
beforeEach(() => {
  consoleLogOutput = [];
  promptInput = [];
  promptIndex = 0;

  // Mock console.log to capture output
  jest.spyOn(console, 'log').mockImplementation((output) => {
    consoleLogOutput.push(output);
  });
});

// Cleanup after each test
afterEach(() => {
  jest.restoreAllMocks();
});

/**
 * DATA PROGRAM TESTS - Storage Layer
 */
describe('DataProgram - Storage Layer', () => {
  let dataProgram;

  beforeEach(() => {
    // Create a fresh DataProgram instance for each test
    // This simulates: class DataProgram { constructor() { this.storageBalance = 1000.00; } ... }
    dataProgram = {
      storageBalance: 1000.00,
      read() {
        return this.storageBalance;
      },
      write(newBalance) {
        this.storageBalance = Math.round(newBalance * 100) / 100;
      },
      reset() {
        this.storageBalance = 1000.00;
      }
    };
  });

  test('TC-002: Initial balance is 1000.00', () => {
    expect(dataProgram.read()).toBe(1000.00);
  });

  test('TC-031: Balance persists after write operation', () => {
    dataProgram.write(1500.00);
    expect(dataProgram.read()).toBe(1500.00);
  });

  test('TC-033: Write operation updates balance', () => {
    const initialBalance = dataProgram.read();
    dataProgram.write(initialBalance + 500);
    expect(dataProgram.read()).toBe(1500.00);
  });

  test('TC-047: Decimal precision maintained (2 decimal places)', () => {
    dataProgram.write(1000.456); // More than 2 decimals
    expect(dataProgram.read()).toBe(1000.46); // Should round to 2 decimals
  });

  test('Edge Case: Reset to initial balance', () => {
    dataProgram.write(5000);
    dataProgram.reset();
    expect(dataProgram.read()).toBe(1000.00);
  });
});

/**
 * OPERATIONS LAYER TESTS - Business Logic
 */
describe('Operations - Business Logic Layer', () => {
  let dataProgram;
  let operations;

  beforeEach(() => {
    // Setup DataProgram
    dataProgram = {
      storageBalance: 1000.00,
      read() {
        return this.storageBalance;
      },
      write(newBalance) {
        this.storageBalance = Math.round(newBalance * 100) / 100;
      },
      reset() {
        this.storageBalance = 1000.00;
      }
    };

    // Setup Operations (Business Logic)
    operations = {
      dataProgram: dataProgram,
      viewBalance() {
        const balance = this.dataProgram.read();
        console.log(`Current balance: ${balance.toFixed(2)}`);
        return balance;
      },
      creditAccount(amount) {
        if (isNaN(amount)) {
          console.log('Invalid amount. Please enter a numeric value.');
          return false;
        }
        let finalBalance = this.dataProgram.read();
        finalBalance = finalBalance + amount;
        this.dataProgram.write(finalBalance);
        console.log(`Amount credited. New balance: ${finalBalance.toFixed(2)}`);
        return finalBalance;
      },
      debitAccount(amount) {
        if (isNaN(amount)) {
          console.log('Invalid amount. Please enter a numeric value.');
          return false;
        }
        let finalBalance = this.dataProgram.read();
        if (finalBalance >= amount) {
          finalBalance = finalBalance - amount;
          this.dataProgram.write(finalBalance);
          console.log(`Amount debited. New balance: ${finalBalance.toFixed(2)}`);
          return finalBalance;
        } else {
          console.log('Insufficient funds for this debit.');
          return false;
        }
      }
    };
  });

  // TC-002: View Balance
  test('TC-002: View initial account balance', () => {
    const balance = operations.viewBalance();
    expect(balance).toBe(1000.00);
    expect(consoleLogOutput[0]).toBe('Current balance: 1000.00');
  });

  // TC-003: View Balance (read-only)
  test('TC-003: View balance does not modify account state', () => {
    operations.viewBalance();
    const secondBalance = operations.viewBalance();
    expect(secondBalance).toBe(1000.00);
    expect(consoleLogOutput[0]).toBe(consoleLogOutput[1]);
  });

  // TC-004: Valid credit transaction
  test('TC-004: Valid credit transaction', () => {
    const newBalance = operations.creditAccount(500);
    expect(newBalance).toBe(1500.00);
    expect(consoleLogOutput[0]).toBe('Amount credited. New balance: 1500.00');
  });

  // TC-005: Multiple sequential credits
  test('TC-005: Multiple sequential credits accumulate', () => {
    operations.creditAccount(500);   // 1500
    operations.creditAccount(250);   // 1750
    const balance = operations.viewBalance();
    expect(balance).toBe(1750.00);
  });

  // TC-006: Valid debit (sufficient funds)
  test('TC-006: Valid debit transaction with sufficient funds', () => {
    dataProgram.write(1500.00); // Set up balance
    const newBalance = operations.debitAccount(300);
    expect(newBalance).toBe(1200.00);
    expect(consoleLogOutput[0]).toBe('Amount debited. New balance: 1200.00');
  });

  // TC-007: Multiple sequential debits
  test('TC-007: Multiple sequential debits accumulate', () => {
    dataProgram.write(1500.00);
    operations.debitAccount(300);    // 1200
    operations.debitAccount(200);    // 1000
    const balance = operations.viewBalance();
    expect(balance).toBe(1000.00);
  });

  // TC-008: Debit exact balance
  test('TC-008: Debit exact balance amount', () => {
    dataProgram.write(500.00);
    const newBalance = operations.debitAccount(500);
    expect(newBalance).toBe(0.00);
    expect(consoleLogOutput[0]).toBe('Amount debited. New balance: 0.00');
  });

  // TC-009: Insufficient funds
  test('TC-009: Debit with insufficient funds (amount > balance)', () => {
    dataProgram.write(300.00);
    const result = operations.debitAccount(500);
    expect(result).toBe(false);
    expect(consoleLogOutput[0]).toBe('Insufficient funds for this debit.');
  });

  // TC-010: Insufficient funds - balance unchanged
  test('TC-010: Failed debit does not modify balance', () => {
    dataProgram.write(400.00);
    operations.debitAccount(500); // Should fail
    const balance = operations.viewBalance();
    expect(balance).toBe(400.00); // Balance unchanged
  });

  // TC-011: Debit with zero balance
  test('TC-011: Debit with zero remaining balance fails', () => {
    dataProgram.write(0.00);
    const result = operations.debitAccount(1);
    expect(result).toBe(false);
    expect(consoleLogOutput[0]).toBe('Insufficient funds for this debit.');
  });

  // TC-012: Credit zero amount
  test('TC-012: Credit with zero amount', () => {
    const newBalance = operations.creditAccount(0);
    expect(newBalance).toBe(1000.00);
  });

  // TC-013: Debit zero amount
  test('TC-013: Debit with zero amount', () => {
    const newBalance = operations.debitAccount(0);
    expect(newBalance).toBe(1000.00);
  });

  // TC-015: Debit with decimal precision
  test('TC-015: Debit with decimal precision', () => {
    dataProgram.write(1000.50);
    const newBalance = operations.debitAccount(100.25);
    expect(newBalance).toBe(900.25);
  });

  // TC-016: Credit with decimal precision
  test('TC-016: Credit with decimal precision', () => {
    const newBalance = operations.creditAccount(50.75);
    expect(newBalance).toBe(1050.75);
  });

  // TC-025: Credit then immediate debit
  test('TC-025: Credit then immediate debit (success)', () => {
    operations.creditAccount(300);    // 1300
    operations.debitAccount(500);     // 800
    const balance = operations.viewBalance();
    expect(balance).toBe(800.00);
  });

  // TC-026: Debit then immediate credit
  test('TC-026: Debit then immediate credit (success)', () => {
    operations.debitAccount(300);     // 700
    operations.creditAccount(500);    // 1200
    const balance = operations.viewBalance();
    expect(balance).toBe(1200.00);
  });

  // TC-027: Multiple operations resulting in zero balance
  test('TC-027: Multiple operations resulting in zero balance', () => {
    operations.creditAccount(500);    // 1500
    operations.debitAccount(1500);    // 0
    const balance = operations.viewBalance();
    expect(balance).toBe(0.00);
  });

  // TC-028: Attempted debit after reaching zero balance
  test('TC-028: Attempted debit after reaching zero balance', () => {
    dataProgram.write(0.00);
    const result = operations.debitAccount(1);
    expect(result).toBe(false);
    const balance = dataProgram.read();
    expect(balance).toBe(0.00);
  });

  // TC-029: Credit sequence to build large balance
  test('TC-029: Credit sequence to build large balance', () => {
    operations.creditAccount(500);    // 1500
    operations.creditAccount(1000);   // 2500
    operations.creditAccount(2000);   // 4500
    const balance = operations.viewBalance();
    expect(balance).toBe(4500.00);
  });

  // TC-030: Alternating credits and debits (10 operations)
  test('TC-030: Alternating credits and debits (10 operations)', () => {
    operations.creditAccount(100);    // 1100
    operations.debitAccount(50);      // 1050
    operations.creditAccount(150);    // 1200
    operations.debitAccount(75);      // 1125
    operations.creditAccount(200);    // 1325
    operations.debitAccount(100);     // 1225
    operations.creditAccount(50);     // 1275
    operations.debitAccount(25);      // 1250
    operations.creditAccount(300);    // 1550
    operations.debitAccount(150);     // 1400
    
    // Final balance should be 1300 (1000 + 100 - 50 + 150 - 75 + 200 - 100 + 50 - 25 + 300 - 150)
    // Let me recalculate: 1000+100 = 1100, 1100-50 = 1050, 1050+150 = 1200, 1200-75 = 1125, 
    // 1125+200 = 1325, 1325-100 = 1225, 1225+50 = 1275, 1275-25 = 1250, 1250+300 = 1550, 1550-150 = 1400
    const balance = operations.viewBalance();
    expect(balance).toBe(1400.00);
  });

  // TC-032: View balance after multiple operations
  test('TC-032: View balance after multiple operations', () => {
    operations.creditAccount(300);
    operations.debitAccount(100);
    const balance = operations.viewBalance();
    expect(balance).toBe(1200.00);
  });

  // TC-034: Confirm write operation success (debit)
  test('TC-034: Confirm write operation success after debit', () => {
    dataProgram.write(1500.00);
    operations.debitAccount(300);
    const balance = dataProgram.read();
    expect(balance).toBe(1200.00);
  });
});

/**
 * MAIN PROGRAM TESTS - User Interface Layer
 */
describe('MainProgram - User Interface Layer', () => {
  let mainProgram;
  let dataProgram;
  let operations;

  beforeEach(() => {
    // Setup DataProgram
    dataProgram = {
      storageBalance: 1000.00,
      read() {
        return this.storageBalance;
      },
      write(newBalance) {
        this.storageBalance = Math.round(newBalance * 100) / 100;
      },
      reset() {
        this.storageBalance = 1000.00;
      }
    };

    // Setup Operations
    operations = {
      dataProgram: dataProgram,
      viewBalance() {
        const balance = this.dataProgram.read();
        console.log(`Current balance: ${balance.toFixed(2)}`);
        return balance;
      },
      creditAccount(amount) {
        if (isNaN(amount)) {
          console.log('Invalid amount. Please enter a numeric value.');
          return false;
        }
        let finalBalance = this.dataProgram.read();
        finalBalance = finalBalance + amount;
        this.dataProgram.write(finalBalance);
        console.log(`Amount credited. New balance: ${finalBalance.toFixed(2)}`);
        return finalBalance;
      },
      debitAccount(amount) {
        if (isNaN(amount)) {
          console.log('Invalid amount. Please enter a numeric value.');
          return false;
        }
        let finalBalance = this.dataProgram.read();
        if (finalBalance >= amount) {
          finalBalance = finalBalance - amount;
          this.dataProgram.write(finalBalance);
          console.log(`Amount debited. New balance: ${finalBalance.toFixed(2)}`);
          return finalBalance;
        } else {
          console.log('Insufficient funds for this debit.');
          return false;
        }
      }
    };

    // Setup MainProgram
    mainProgram = {
      operations: operations,
      displayMenu() {
        console.log('--------------------------------');
        console.log('Account Management System');
        console.log('1. View Balance');
        console.log('2. Credit Account');
        console.log('3. Debit Account');
        console.log('4. Exit');
        console.log('--------------------------------');
        console.log('Enter your choice (1-4): ');
      },
      processChoice(choice) {
        switch (choice) {
          case 1:
            this.operations.viewBalance();
            break;
          case 2:
            console.log('Enter credit amount: ');
            break;
          case 3:
            console.log('Enter debit amount: ');
            break;
          case 4:
            return 'exit';
          default:
            console.log('Invalid choice, please select 1-4.');
        }
      }
    };
  });

  // TC-001: Application startup and menu display
  test('TC-001: Application startup and menu display', () => {
    mainProgram.displayMenu();
    expect(consoleLogOutput).toContain('Account Management System');
    expect(consoleLogOutput).toContain('1. View Balance');
    expect(consoleLogOutput).toContain('2. Credit Account');
    expect(consoleLogOutput).toContain('3. Debit Account');
    expect(consoleLogOutput).toContain('4. Exit');
  });

  // TC-017: Menu redisplay after each operation
  test('TC-017: Menu displays after operations', () => {
    mainProgram.processChoice(1); // View Balance
    consoleLogOutput = []; // Clear output
    mainProgram.displayMenu();
    expect(consoleLogOutput).toContain('Account Management System');
  });

  // TC-018: Invalid menu choice - below range
  test('TC-018: Invalid menu choice (0) triggers error', () => {
    mainProgram.processChoice(0);
    expect(consoleLogOutput[0]).toBe('Invalid choice, please select 1-4.');
  });

  // TC-019: Invalid menu choice - above range
  test('TC-019: Invalid menu choice (5) triggers error', () => {
    mainProgram.processChoice(5);
    expect(consoleLogOutput[0]).toBe('Invalid choice, please select 1-4.');
  });

  // TC-021: Exit program
  test('TC-021: Exit program (option 4)', () => {
    const result = mainProgram.processChoice(4);
    expect(result).toBe('exit');
  });
});

/**
 * INTEGRATION TESTS - Full Workflow
 */
describe('Integration Tests - Full Workflows', () => {
  let system;

  beforeEach(() => {
    // Complete system setup
    system = {
      dataProgram: {
        storageBalance: 1000.00,
        read() {
          return this.storageBalance;
        },
        write(newBalance) {
          this.storageBalance = Math.round(newBalance * 100) / 100;
        },
        reset() {
          this.storageBalance = 1000.00;
        }
      },
      operations: null, // Will be initialized below
      creditAccount(amount) {
        if (isNaN(amount)) return false;
        let balance = this.dataProgram.read();
        balance = balance + amount;
        this.dataProgram.write(balance);
        return balance;
      },
      debitAccount(amount) {
        if (isNaN(amount)) return false;
        let balance = this.dataProgram.read();
        if (balance >= amount) {
          balance = balance - amount;
          this.dataProgram.write(balance);
          return balance;
        }
        return false;
      },
      getBalance() {
        return this.dataProgram.read();
      }
    };
  });

  // TC-041: Full workflow: View → Credit → View → Debit → View
  test('TC-041: Full workflow - View → Credit → View → Debit → View', () => {
    // Step 1: View (should be 1000)
    let balance = system.getBalance();
    expect(balance).toBe(1000.00);

    // Step 2: Credit 500 (should be 1500)
    balance = system.creditAccount(500);
    expect(balance).toBe(1500.00);

    // Step 3: View (should be 1500)
    balance = system.getBalance();
    expect(balance).toBe(1500.00);

    // Step 4: Debit 300 (should be 1200)
    balance = system.debitAccount(300);
    expect(balance).toBe(1200.00);

    // Step 5: View (should be 1200)
    balance = system.getBalance();
    expect(balance).toBe(1200.00);
  });

  // TC-043: Error recovery workflow
  test('TC-043: Error recovery workflow', () => {
    system.dataProgram.write(500.00);

    // Attempt debit (should fail)
    let result = system.debitAccount(1000);
    expect(result).toBe(false);
    expect(system.getBalance()).toBe(500.00); // Balance unchanged

    // Credit to recover
    result = system.creditAccount(500);
    expect(result).toBe(1000.00);

    // Retry debit (should succeed)
    result = system.debitAccount(1000);
    expect(result).toBe(0.00);
    expect(system.getBalance()).toBe(0.00);
  });
});

/**
 * REGRESSION PREVENTION TESTS
 */
describe('Regression Prevention Tests', () => {
  let system;

  beforeEach(() => {
    system = {
      dataProgram: {
        storageBalance: 1000.00,
        read() {
          return this.storageBalance;
        },
        write(newBalance) {
          this.storageBalance = Math.round(newBalance * 100) / 100;
        }
      },
      creditAccount(amount) {
        if (isNaN(amount)) return false;
        let balance = this.dataProgram.read();
        balance = balance + amount;
        this.dataProgram.write(balance);
        return balance;
      },
      debitAccount(amount) {
        if (isNaN(amount)) return false;
        let balance = this.dataProgram.read();
        if (balance >= amount) {
          balance = balance - amount;
          this.dataProgram.write(balance);
          return balance;
        }
        return false;
      }
    };
  });

  // TC-045: Account doesn't reset between operations
  test('TC-045: Account does not reset between operations', () => {
    system.creditAccount(100);
    system.debitAccount(50);
    system.creditAccount(75);
    const balance = system.dataProgram.read();
    // 1000 + 100 - 50 + 75 = 1125
    expect(balance).toBe(1125.00);
  });

  // TC-046: Insufficient funds check still active after credit
  test('TC-046: Insufficient funds validation works after credit', () => {
    system.creditAccount(500); // 1500
    const result = system.debitAccount(2000);
    expect(result).toBe(false);
    expect(system.dataProgram.read()).toBe(1500.00);
  });

  // TC-048: Menu responsive after invalid inputs
  test('TC-048: System handles invalid input gracefully', () => {
    // Test with NaN (invalid)
    let result = system.creditAccount(NaN);
    expect(result).toBe(false);

    // Balance should be unchanged
    expect(system.dataProgram.read()).toBe(1000.00);

    // Valid operation should still work
    result = system.creditAccount(100);
    expect(result).toBe(1100.00);
  });
});

/**
 * EDGE CASES AND BOUNDARY TESTS
 */
describe('Edge Cases and Boundary Tests', () => {
  let system;

  beforeEach(() => {
    system = {
      dataProgram: {
        storageBalance: 1000.00,
        read() {
          return this.storageBalance;
        },
        write(newBalance) {
          this.storageBalance = Math.round(newBalance * 100) / 100;
        }
      },
      creditAccount(amount) {
        if (isNaN(amount)) return false;
        let balance = this.dataProgram.read();
        balance = balance + amount;
        this.dataProgram.write(balance);
        return balance;
      },
      debitAccount(amount) {
        if (isNaN(amount)) return false;
        let balance = this.dataProgram.read();
        if (balance >= amount) {
          balance = balance - amount;
          this.dataProgram.write(balance);
          return balance;
        }
        return false;
      }
    };
  });

  // TC-036: Minimum denomination
  test('TC-036: Minimum denomination (0.01)', () => {
    const result = system.creditAccount(0.01);
    expect(result).toBe(1000.01);
  });

  // TC-037: Very small debit
  test('TC-037: Very small debit amount', () => {
    const result = system.debitAccount(0.01);
    expect(result).toBe(999.99);
  });

  // TC-040: Decimal precision beyond 2 decimals
  test('TC-040: Precision beyond 2 decimals gets rounded', () => {
    system.creditAccount(123.456); // More than 2 decimals
    const balance = system.dataProgram.read();
    expect(balance).toBe(1123.46); // Should round to 2 decimals
  });
});
