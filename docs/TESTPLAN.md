# Student Account Management System - Test Plan

## Overview

This test plan documents comprehensive test cases for the Student Account Management System COBOL application. It covers all critical business logic, validation rules, edge cases, and error scenarios to ensure quality and correctness of the system before migration to Node.js.

**System Under Test:** Student Account Management System (COBOL)  
**Test Environment:** Compiled COBOL executable (`accountsystem`)  
**Test Date:** 2026-12-08

---

## Test Cases

### Core Functionality Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Application startup and menu display | Application compiled and executable | 1. Run `./accountsystem` 2. Verify menu displays | Menu displays with options 1-4 (View Balance, Credit Account, Debit Account, Exit) | | | |
| TC-002 | View initial account balance | Application running, menu displayed | 1. Select option 1 (View Balance) | Display "Current balance: 1000.00" | | | Initial balance per business logic |
| TC-003 | View balance does not modify account state | Account has balance of 1000.00 | 1. Select option 1 2. Note balance 3. Select option 1 again | Both displays show "Current balance: 1000.00" (unchanged) | | | Read-only operation |
| TC-004 | Valid credit transaction | Account balance: 1000.00 | 1. Select option 2 (Credit) 2. Enter amount: 500 | Display "Amount credited. New balance: 1500.00" | | | Standard credit operation |
| TC-005 | Multiple sequential credits | Account balance: 1000.00 | 1. Credit 500 (balance = 1500) 2. Credit 250 (balance = 1750) 3. View balance | Display "Current balance: 1750.00" | | | Accumulating transactions |
| TC-006 | Valid debit transaction (sufficient funds) | Account balance: 1500.00 | 1. Select option 3 (Debit) 2. Enter amount: 300 | Display "Amount debited. New balance: 1200.00" | | | Standard debit operation |
| TC-007 | Multiple sequential debits | Account balance: 1500.00 | 1. Debit 300 (balance = 1200) 2. Debit 200 (balance = 1000) 3. View balance | Display "Current balance: 1000.00" | | | Accumulating debit transactions |
| TC-008 | Debit with exact balance amount | Account balance: 500.00 | 1. Select option 3 (Debit) 2. Enter amount: 500 | Display "Amount debited. New balance: 0.00" | | | Debit entire balance |

---

### Validation and Business Rules Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-009 | Debit with insufficient funds (amount > balance) | Account balance: 300.00 | 1. Select option 3 (Debit) 2. Enter amount: 500 | Display "Insufficient funds for this debit." Balance remains 300.00 | | | Critical validation - prevent overdraft |
| TC-010 | Debit with insufficient funds - verify balance unchanged | Account balance: 400.00 | 1. Attempt debit of 500 (should fail) 2. View balance | Display "Current balance: 400.00" (unchanged after failed debit) | | | Data integrity check |
| TC-011 | Debit with zero remaining balance | Account balance: 0.00 | 1. Select option 3 (Debit) 2. Enter amount: 1 | Display "Insufficient funds for this debit." | | | Edge case - zero balance |
| TC-012 | Credit with zero amount | Account balance: 1000.00 | 1. Select option 2 (Credit) 2. Enter amount: 0 | Display "Amount credited. New balance: 1000.00" | | | Zero-amount credit acceptance |
| TC-013 | Debit with zero amount | Account balance: 1000.00 | 1. Select option 3 (Debit) 2. Enter amount: 0 | Display "Amount debited. New balance: 1000.00" | | | Zero-amount debit acceptance |
| TC-014 | Credit with large amount | Account balance: 1000.00 | 1. Select option 2 (Credit) 2. Enter amount: 9999.99 | Display "Amount credited. New balance: 11000.00" (note: may exceed maximum displayable value) | | | Maximum precision test (PIC 9(6)V99) |
| TC-015 | Debit with decimal precision | Account balance: 1000.50 | 1. Select option 3 (Debit) 2. Enter amount: 100.25 | Display "Amount debited. New balance: 900.25" | | | Decimal precision handling |
| TC-016 | Credit with decimal precision | Account balance: 1000.00 | 1. Select option 2 (Credit) 2. Enter amount: 50.75 | Display "Amount credited. New balance: 1050.75" | | | Decimal precision handling |

---

### User Interface and Navigation Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-017 | Menu redisplay after each operation | Application running | 1. Select option 1 2. After display, observe menu state | Menu displays again ready for next operation | | | Continuous operation capability |
| TC-018 | Invalid menu choice - below range | Application running, menu displayed | 1. Select option 0 | Display "Invalid choice, please select 1-4." Menu redisplays | | | Validation of input bounds |
| TC-019 | Invalid menu choice - above range | Application running, menu displayed | 1. Select option 5 | Display "Invalid choice, please select 1-4." Menu redisplays | | | Validation of input bounds |
| TC-020 | Invalid menu choice - non-numeric | Application running, menu displayed | 1. Enter non-numeric input (e.g., 'A') | Display "Invalid choice, please select 1-4." Menu redisplays | | | Type validation |
| TC-021 | Exit program (option 4) | Application running, menu displayed | 1. Select option 4 | Display "Exiting the program. Goodbye!" and program terminates | | | Graceful exit |
| TC-022 | Menu after credit operation | Credit operation completed | Menu should redisplay after credit confirmation | Menu displays with options 1-4 available | | | Proper flow control |
| TC-023 | Menu after debit operation (success) | Debit operation succeeded | Menu should redisplay after debit confirmation | Menu displays with options 1-4 available | | | Proper flow control |
| TC-024 | Menu after debit operation (failure) | Debit operation failed (insufficient funds) | Menu should redisplay after error message | Menu displays with options 1-4 available | | | Proper error recovery |

---

### Complex Transaction Scenarios

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-025 | Credit then immediate debit (success) | Account balance: 1000.00 | 1. Credit 300 (balance = 1300) 2. Debit 500 (balance = 800) 3. View balance | Display "Current balance: 800.00" | | | Sequential different operations |
| TC-026 | Debit then immediate credit (success) | Account balance: 1000.00 | 1. Debit 300 (balance = 700) 2. Credit 500 (balance = 1200) 3. View balance | Display "Current balance: 1200.00" | | | Sequential different operations |
| TC-027 | Multiple operations resulting in zero balance | Account balance: 1000.00 | 1. Credit 500 (balance = 1500) 2. Debit 1500 (balance = 0) 3. View balance | Display "Current balance: 0.00" | | | Zero balance state |
| TC-028 | Attempted debit after reaching zero balance | Account balance: 0.00 | 1. Try to debit 1 | Display "Insufficient funds for this debit." Balance remains 0.00 | | | Protection at zero balance |
| TC-029 | Credit sequence to build large balance | Account balance: 1000.00 | 1. Credit 500 2. Credit 1000 3. Credit 2000 4. View balance | Display "Current balance: 4500.00" | | | Large balance accumulation |
| TC-030 | Alternating credits and debits (10 operations) | Account balance: 1000.00 | Perform alternating: Credit 100, Debit 50, Credit 150, Debit 75, Credit 200, Debit 100, Credit 50, Debit 25, Credit 300, Debit 150. Final balance = 1300 | Display "Current balance: 1300.00" after final view | | | Stress test with many operations |

---

### Data Persistence and State Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-031 | Balance persists within session | Account balance: 1000.00 | 1. Credit 500 2. Exit to menu 3. View balance 4. Credit again 250 5. View balance | All operations reflect persistent balance: 1000→1500→1750 | | | In-memory persistence |
| TC-032 | View balance after multiple operations | Started: 1000, Credit: 300, Debit: 100 | 1. Perform operations 2. View balance | Display "Current balance: 1200.00" reflecting all operations | | | Cumulative state tracking |
| TC-033 | Confirm write operation success (credit) | Account balance: 1000.00 | 1. Credit 500 2. Immediately view balance | New balance 1500.00 appears (no delay or inconsistency) | | | Write operation confirmation |
| TC-034 | Confirm write operation success (debit) | Account balance: 1500.00 | 1. Debit 300 2. Immediately view balance | New balance 1200.00 appears (no delay or inconsistency) | | | Write operation confirmation |

---

### Edge Cases and Boundary Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-035 | Maximum numeric value entry (9999.99) | Account balance: 1000.00 | 1. Credit 9999.99 | Balance updates to 11000.00 (note: exceeds PIC 9(6) max) | | | Maximum displayable amount per COBOL spec |
| TC-036 | Minimum numeric value (0.01) | Account balance: 1000.00 | 1. Credit 0.01 | Display "Amount credited. New balance: 1000.01" | | | Minimum denomination |
| TC-037 | Very small debit amount | Account balance: 1000.00 | 1. Debit 0.01 | Display "Amount debited. New balance: 999.99" | | | Minimum withdrawal |
| TC-038 | Negative input handling (credit) | Application running | 1. Select option 2 (Credit) 2. Enter negative amount | Behavior depends on COBOL input handling (may reject or convert to positive) | | | Unexpected input format |
| TC-039 | Negative input handling (debit) | Application running | 1. Select option 3 (Debit) 2. Enter negative amount | Behavior depends on COBOL input handling (may reject or convert to positive) | | | Unexpected input format |
| TC-040 | Non-integer decimal value (credit) | Account balance: 1000.00 | 1. Credit 123.456 (more than 2 decimals) | System handles based on PIC 9(6)V99 precision (may round or truncate) | | | Precision beyond 2 decimals |

---

### Integration Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-041 | Full workflow: View → Credit → View → Debit → View | Application running | 1. View balance (1000) 2. Credit 500 (1500) 3. View balance (1500) 4. Debit 300 (1200) 5. View balance (1200) | Each step produces expected values in sequence | | | Complete user journey |
| TC-042 | Program flow with repeated operations | Application running | Execute 50 valid transactions in sequence (mix of credits and debits) | All transactions process correctly with running balance | | | Stability over extended use |
| TC-043 | Error recovery workflow | Account balance: 500.00 | 1. Try debit 1000 (fail) 2. Credit 500 (success) 3. Try debit 1000 (succeed) 4. View balance | 1. Error message, balance unchanged (500) 2. Balance = 1000 3. Balance = 0 4. Display 0 | | | Proper error handling and recovery |
| TC-044 | Menu responsiveness across operations | Multiple operations completed | After each operation, verify menu displays immediately | Menu displays without delay or state issues | | | UI responsiveness |

---

### Regression Prevention Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-045 | Account doesn't reset between operations | Performed multiple operations | 1. Perform credit 2. Perform debit 3. Perform credit 4. View balance | Balance reflects all operations (no reset between steps) | | | State continuity |
| TC-046 | Insufficient funds check still active after credit | Credited 500 to reach 1500 | 1. Try to debit 2000 | Display insufficient funds message, balance unchanged | | | Validation doesn't degrade |
| TC-047 | Decimal precision maintained throughout | Multiple operations with decimals | Perform: Credit 123.45, Debit 23.45, Credit 50.50 | Precision maintained: 1000+123.45-23.45+50.50=1150.50 | | | No precision loss |
| TC-048 | Menu never becomes unresponsive | Multiple invalid inputs followed by valid input | 1. Enter 5 2. Enter 'A' 3. Enter 10 4. Enter 1 | After each invalid input, menu redisplays; option 1 works normally | | | Input validation resilience |

---

## Test Execution Summary

| Category | Total Tests | Pass | Fail | Blocked | Pass Rate |
|----------|-------------|------|------|---------|-----------|
| Core Functionality | 8 | | | | |
| Validation & Business Rules | 8 | | | | |
| User Interface & Navigation | 8 | | | | |
| Complex Scenarios | 6 | | | | |
| Data Persistence & State | 4 | | | | |
| Edge Cases & Boundaries | 6 | | | | |
| Integration Tests | 4 | | | | |
| Regression Prevention | 4 | | | | |
| **TOTAL** | **48** | | | | |

---

## Critical Business Rules Validated

| Business Rule | Test Cases | Validation Method |
|---------------|-----------|---|
| Initial balance is 1000.00 | TC-002 | Verify startup balance |
| Credits always succeed (no limit) | TC-004, TC-005, TC-029 | Perform multiple credits, verify accumulation |
| Debits only succeed if balance ≥ amount | TC-006, TC-009, TC-011 | Test sufficient and insufficient funds scenarios |
| Balance cannot go negative | TC-009, TC-010 | Attempt overdraft, verify rejection |
| All amounts have 2 decimal precision | TC-015, TC-016, TC-040, TC-047 | Test decimal transactions |
| Operations are atomic (all-or-nothing) | TC-010, TC-034 | Verify failed transactions don't partially update |
| Menu loops until exit selected | TC-021, TC-022, TC-023, TC-024 | Perform operations and verify menu reappears |
| Read operations don't modify state | TC-003 | View balance multiple times, verify unchanged |

---

## Notes for Node.js Migration

When migrating this test plan to Node.js unit and integration tests:

1. **API Endpoints to Create:**
   - `GET /account/balance` - View current balance
   - `POST /account/credit` - Credit funds (request body: amount)
   - `POST /account/debit` - Debit funds (request body: amount)
   - `POST /account/reset` - Reset to initial state (for testing)

2. **Test Framework Recommendation:** Jest or Mocha
   - Each TC can become an individual test case
   - Use test fixtures for pre-conditions
   - Mock database layer for state management

3. **Data Models:**
   - Account model with balance field (decimal/number with 2 decimals)
   - Transaction model for audit trail (optional enhancement)
   - Error response schema for validation failures

4. **HTTP Status Codes:**
   - 200 - Success
   - 400 - Invalid input / Insufficient funds
   - 500 - Server error

5. **Response Format Example:**
   ```json
   {
     "success": true,
     "balance": 1000.00,
     "message": "Current balance: 1000.00",
     "timestamp": "2026-12-08T03:50:00Z"
   }
   ```

---

## Test Execution Instructions

### Manual Testing:
1. Compile the COBOL application: `cobc -x src/cobol/main.cob src/cobol/operations.cob src/cobol/data.cob -o accountsystem`
2. Run the application: `./accountsystem`
3. Follow test steps for each test case
4. Record Actual Result and Status in the table above
5. Document any defects in Comments column

### Automated Testing (Node.js):
```bash
npm test  # Run all test cases
npm test -- --testNamePattern="TC-001"  # Run specific test
```

---

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Test Plan Author | Copilot | 2026-12-08 | |
| Business Stakeholder | | | |
| QA Lead | | | |
| Development Lead | | | |

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-08 | Copilot | Initial test plan creation |

