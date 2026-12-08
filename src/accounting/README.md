# Node.js Accounting System - Migration from COBOL

## Overview

This is a Node.js implementation of the original COBOL Student Account Management System. The application preserves the original business logic, data flow, and menu structure while modernizing the codebase for continued development.

**Directory:** `/workspaces/37-modernize/src/accounting/`

---

## Architecture

The application follows a **three-layer architecture** identical to the original COBOL implementation:

```
┌─────────────────────────────────────────┐
│   MainProgram (User Interface)          │
│   - Menu display and user input         │
│   - Menu loop control                   │
│   - Option routing                      │
└──────────────┬──────────────────────────┘
               │ Calls Operations
               │
         ┌─────▼──────────────────────────┐
         │   Operations (Business Logic)   │
         │   - TOTAL (view balance)        │
         │   - CREDIT (deposit)            │
         │   - DEBIT (withdraw)            │
         │   - Validation & calculations   │
         └─────┬──────────────────────────┘
               │ Uses DataProgram
               │
         ┌─────▼──────────────────────────┐
         │   DataProgram (Storage)         │
         │   - read() → current balance    │
         │   - write() → persist balance   │
         └────────────────────────────────┘
```

### Layer Descriptions

| Layer | Purpose | Equivalent COBOL | Methods |
|-------|---------|---|---|
| **MainProgram** | User interface and flow control | main.cob | `displayMenu()`, `processChoice()`, `run()` |
| **Operations** | Business logic and calculations | operations.cob | `processOperation()`, `viewBalance()`, `creditAccount()`, `debitAccount()` |
| **DataProgram** | Persistent storage management | data.cob | `read()`, `write()`, `reset()` |

---

## Installation & Setup

### Prerequisites

- Node.js >= 16.0.0
- npm (comes with Node.js)

### Install Dependencies

```bash
cd /workspaces/37-modernize/src/accounting
npm install
```

This installs:
- **prompt-sync** (v4.2.0) - For interactive terminal input

### Verify Installation

```bash
node --version  # Should show v16.0.0 or higher
npm --version   # Should show 8.0.0 or higher
ls -la node_modules  # Should contain prompt-sync
```

---

## Running the Application

### Method 1: Direct Execution

```bash
cd /workspaces/37-modernize/src/accounting
npm start
```

### Method 2: Watch Mode (Development)

```bash
npm run dev
```

This automatically restarts the application when you make code changes.

### Method 3: Debug in VS Code

1. Open VS Code with the workspace
2. Go to **Run → Start Debugging** (or press `F5`)
3. Select one of the debug configurations:
   - **Accounting System - Node.js** (Standard run)
   - **Accounting System - Debug Mode** (With debugger attached)
   - **Accounting System - Watch Mode** (Auto-restart on changes)

---

## Debug Configuration

A `.vscode/launch.json` file has been created with three debug configurations:

### Configuration 1: Standard Node.js
```json
{
  "name": "Accounting System - Node.js",
  "type": "node",
  "request": "launch",
  "program": "${workspaceFolder}/src/accounting/index.js",
  "console": "integratedTerminal"
}
```
- Runs the application in integrated terminal
- Breaks on uncaught exceptions
- Useful for testing and manual debugging

### Configuration 2: Debug Mode
```json
{
  "name": "Accounting System - Debug Mode",
  "type": "node",
  "request": "launch",
  "program": "${workspaceFolder}/src/accounting/index.js",
  "protocol": "inspector"
}
```
- Enables Inspector protocol debugging
- Allows setting breakpoints in VS Code
- Useful for step-by-step debugging

### Configuration 3: Watch Mode
```json
{
  "name": "Accounting System - Watch Mode",
  "type": "node",
  "request": "launch",
  "program": "${workspaceFolder}/src/accounting/index.js",
  "runtimeArgs": ["--watch"]
}
```
- Automatically restarts application on file changes
- Useful for development with hot reload
- Preserves debugger connection across restarts

---

## Usage Guide

### Main Menu

```
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4):
```

### Option 1: View Balance
- Displays current account balance
- Does not modify the account
- Initial balance: $1,000.00

**Example:**
```
Enter your choice (1-4): 1
Current balance: 1000.00
```

### Option 2: Credit Account (Deposit)
- Adds funds to the account
- Accepts positive numeric amounts
- No upper limit on amount

**Example:**
```
Enter your choice (1-4): 2
Enter credit amount: 500
Amount credited. New balance: 1500.00
```

### Option 3: Debit Account (Withdraw)
- Withdraws funds from account
- Validates sufficient funds before debit
- Prevents overdrafts

**Example (Success):**
```
Enter your choice (1-4): 3
Enter debit amount: 300
Amount debited. New balance: 1200.00
```

**Example (Insufficient Funds):**
```
Enter your choice (1-4): 3
Enter debit amount: 2000
Insufficient funds for this debit.
```

### Option 4: Exit
- Cleanly terminates the application
- Displays goodbye message

---

## Code Structure

### File: `src/accounting/index.js`

The application is organized into three classes representing the three-layer architecture:

#### 1. DataProgram Class (Lines ~20-70)
```javascript
class DataProgram {
  constructor()      // Initialize with balance 1000.00
  read()            // Return current balance
  write(newBalance) // Update and persist balance
  reset()           // Reset to initial value
}
```

**Key Properties:**
- `storageBalance` (number): Current account balance with 2 decimal precision

**Preserves from COBOL:**
- Initial balance of 1000.00
- 2 decimal place precision (PIC 9(6)V99)
- Atomic read/write operations

#### 2. Operations Class (Lines ~75-240)
```javascript
class Operations {
  constructor(dataProgram)       // Link to data layer
  processOperation(operationType) // Route operation
  viewBalance()                   // TOTAL operation
  creditAccount()                 // CREDIT operation
  debitAccount()                  // DEBIT operation
}
```

**Business Logic Preserved:**
- Balance inquiry without state change
- Unlimited credit deposits
- Debit validation (insufficient funds check)
- Proper error messages

#### 3. MainProgram Class (Lines ~245-340)
```javascript
class MainProgram {
  constructor(operations)   // Link to operations layer
  displayMenu()             // Show menu options
  processChoice(choice)     // Route user selection
  run()                     // Main application loop
}
```

**Features:**
- Menu-driven interface
- Input validation (1-4 options only)
- Continuous loop until exit
- Error handling for invalid input

#### 4. Application Initialization (Lines ~345-370)
```javascript
function initializeApplication() {
  // Create layers bottom-up
  // Run main program loop
}

initializeApplication(); // Start app
```

---

## Business Rules Implemented

| Rule | Implementation | COBOL Equivalent |
|------|---|---|
| Initial balance | `storageBalance = 1000.00` in DataProgram constructor | `VALUE 1000.00` |
| View balance (read-only) | `read()` method returns balance without modification | `IF OPERATION-TYPE = 'READ'` |
| Credit always succeeds | No validation, just add amount | `ADD AMOUNT TO FINAL-BALANCE` |
| Debit validates funds | `if (finalBalance >= amount)` check before subtract | `IF FINAL-BALANCE >= AMOUNT` |
| Prevent overdraft | Reject debit if insufficient funds, don't update balance | `ELSE DISPLAY "Insufficient funds"` |
| Decimal precision | `Math.round(value * 100) / 100` | `PIC 9(6)V99` |
| Atomic operations | Each operation completes fully or not at all | COBOL PERFORM logic |

---

## Mapping: COBOL to Node.js

### MainProgram (main.cob → MainProgram class)

| COBOL | Node.js | Purpose |
|------|---------|---------|
| `PERFORM UNTIL CONTINUE-FLAG = 'NO'` | `while (this.continueFlag)` | Main loop |
| `DISPLAY` menu | `console.log()` | Display text |
| `ACCEPT USER-CHOICE` | `prompt()` | Get user input |
| `EVALUATE USER-CHOICE` | `switch (choice)` | Route options |
| `CALL 'Operations'` | `this.operations.processOperation()` | Delegate to operations |
| `MOVE 'NO' TO CONTINUE-FLAG` | `this.continueFlag = false` | Signal exit |

### Operations (operations.cob → Operations class)

| COBOL | Node.js | Purpose |
|------|---------|---------|
| `IF OPERATION-TYPE = 'TOTAL'` | `case 'TOTAL':` | View balance |
| `IF OPERATION-TYPE = 'CREDIT'` | `case 'CREDIT':` | Credit funds |
| `IF OPERATION-TYPE = 'DEBIT'` | `case 'DEBIT':` | Debit funds |
| `CALL 'DataProgram' USING 'READ'` | `this.dataProgram.read()` | Fetch balance |
| `ADD AMOUNT TO FINAL-BALANCE` | `finalBalance = finalBalance + amount` | Add amount |
| `IF FINAL-BALANCE >= AMOUNT` | `if (finalBalance >= amount)` | Validate funds |
| `SUBTRACT AMOUNT FROM FINAL-BALANCE` | `finalBalance = finalBalance - amount` | Deduct amount |
| `CALL 'DataProgram' USING 'WRITE'` | `this.dataProgram.write()` | Save balance |

### DataProgram (data.cob → DataProgram class)

| COBOL | Node.js | Purpose |
|------|---------|---------|
| `01 STORAGE-BALANCE` | `this.storageBalance` | Balance variable |
| `IF OPERATION-TYPE = 'READ'` | `read()` method | Retrieve balance |
| `IF OPERATION-TYPE = 'WRITE'` | `write(newBalance)` method | Persist balance |
| `VALUE 1000.00` | Constructor initialization | Initial value |
| `GOBACK` | Method return | Control flow |

---

## Data Flow Comparison

### COBOL Data Flow
```
User Input
  ↓
MainProgram (Display menu, Accept choice)
  ↓
Operations (Based on choice)
  ├─ TOTAL: Call DataProgram READ → Display balance
  ├─ CREDIT: Accept amount → READ → Calculate → WRITE
  └─ DEBIT: Accept amount → READ → Validate → WRITE (if valid)
  ↓
DataProgram (Manage STORAGE-BALANCE)
  ↓
Back to MainProgram (Repeat menu)
```

### Node.js Data Flow (Identical)
```
User Input
  ↓
MainProgram.run() (displayMenu, processChoice)
  ↓
Operations.processOperation() (Based on choice)
  ├─ TOTAL: dataProgram.read() → console.log balance
  ├─ CREDIT: Accept amount → read() → Calculate → write()
  └─ DEBIT: Accept amount → read() → Validate → write() (if valid)
  ↓
DataProgram (Manage storageBalance)
  ↓
Back to MainProgram (Repeat menu)
```

---

## Testing

### Manual Testing

1. **Start the application:**
   ```bash
   npm start
   ```

2. **Test View Balance:**
   - Enter: `1`
   - Expected: "Current balance: 1000.00"

3. **Test Credit:**
   - Enter: `2`
   - Enter amount: `500`
   - Expected: "Amount credited. New balance: 1500.00"

4. **Test Debit (Success):**
   - Enter: `3`
   - Enter amount: `300`
   - Expected: "Amount debited. New balance: 1200.00"

5. **Test Debit (Insufficient Funds):**
   - Enter: `3`
   - Enter amount: `2000`
   - Expected: "Insufficient funds for this debit."

6. **Test Exit:**
   - Enter: `4`
   - Expected: "Exiting the program. Goodbye!" and program terminates

### Test Cases from TESTPLAN.md

All 48 test cases from `/workspaces/37-modernize/docs/TESTPLAN.md` are applicable to this Node.js implementation, as the business logic is identical to the COBOL original.

---

## Debugging

### Setting Breakpoints

1. Open `src/accounting/index.js` in VS Code
2. Click on the line number to set a breakpoint
3. Press `F5` or **Run → Start Debugging**
4. Select a debug configuration
5. The debugger will pause at breakpoints

### Common Breakpoints

- **Line 83:** DataProgram read() - Track balance reads
- **Line 93:** DataProgram write() - Track balance updates
- **Line 165:** creditAccount() - Debug credit operations
- **Line 211:** debitAccount() - Debug debit operations
- **Line 263:** processChoice() - Debug menu routing

### Debug Console

Use the **Debug Console** (VS Code) to inspect values:

```javascript
// Log balance at any point
console.log('Current balance:', this.dataProgram.read());

// Inspect operation parameters
console.log('Processing operation:', operationType);
```

---

## Extending the Application

### Add Transaction History

```javascript
class DataProgram {
  constructor() {
    this.storageBalance = 1000.00;
    this.transactions = []; // Add this
  }

  write(newBalance) {
    this.transactions.push({
      timestamp: new Date(),
      balance: newBalance
    });
    this.storageBalance = Math.round(newBalance * 100) / 100;
  }
}
```

### Add Multi-Account Support

```javascript
class AccountManager {
  constructor() {
    this.accounts = new Map();
  }

  createAccount(accountId) {
    this.accounts.set(accountId, new DataProgram());
  }

  getAccount(accountId) {
    return this.accounts.get(accountId);
  }
}
```

### Add Logging

```javascript
class Operations {
  constructor(dataProgram) {
    this.dataProgram = dataProgram;
    this.logger = console; // Or use winston/pino
  }

  creditAccount() {
    this.logger.log(`[${new Date().toISOString()}] Credit operation initiated`);
    // ... rest of logic
  }
}
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "prompt-sync not found" | Run `npm install` in src/accounting directory |
| "Cannot find module" | Delete node_modules and package-lock.json, run `npm install` again |
| Debugger not stopping at breakpoints | Ensure breakpoint is set, run with Debug Mode configuration |
| Input not appearing in terminal | Make sure you're using "integratedTerminal" in launch.json |
| Application hangs waiting for input | Press Ctrl+C to interrupt and try again |

---

## Performance Notes

- **Memory Usage:** Minimal; only one balance value in memory (~50 bytes)
- **Response Time:** Instant; no network or database calls
- **Scalability:** Current implementation suitable for single-user CLI; for multi-user, migrate to Express.js REST API

---

## Next Steps

This Node.js implementation is ready for:

1. **REST API Migration:** Wrap in Express.js endpoints
   ```javascript
   app.get('/balance', (req, res) => operations.viewBalance());
   app.post('/credit', (req, res) => operations.creditAccount(req.body.amount));
   app.post('/debit', (req, res) => operations.debitAccount(req.body.amount));
   ```

2. **Database Integration:** Replace in-memory storage with PostgreSQL/MongoDB
   ```javascript
   const balance = await db.getBalance(accountId);
   await db.updateBalance(accountId, newBalance);
   ```

3. **Testing Framework:** Add Jest tests based on TESTPLAN.md test cases
   ```javascript
   describe('Debit Operation', () => {
     test('TC-009: Insufficient funds rejection', () => { ... });
   });
   ```

4. **Logging & Monitoring:** Add structured logging
   ```javascript
   logger.info('Debit processed', { accountId, amount, newBalance });
   ```

---

## Summary

This Node.js implementation successfully modernizes the COBOL Student Account Management System while preserving:

✅ Original business logic and validation rules  
✅ Three-layer architecture  
✅ Menu-driven user interface  
✅ Data flow and operations  
✅ Error handling and state management  

The application is ready for further development, testing, and migration to a modern web-based platform.
