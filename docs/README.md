# Student Account Management System - COBOL Documentation

## Overview

This document provides comprehensive documentation for the Student Account Management System, a COBOL-based application designed to manage student account operations including balance inquiries, credit transactions, and debit transactions. The system is built with a modular architecture consisting of three main COBOL programs.

## System Architecture

The Student Account Management System follows a layered architecture pattern:

```
┌─────────────────────────────────────────┐
│   MainProgram (main.cob)                │
│   - User Interface Layer                │
│   - Menu-driven interface               │
└──────────────┬──────────────────────────┘
               │
               ├──────────────────────────┐
               │                          │
               ▼                          ▼
      ┌────────────────────┐   ┌──────────────────────┐
      │  Operations        │   │  DataProgram         │
      │  (operations.cob)  │───│  (data.cob)          │
      │  - Business Logic  │   │  - Data Storage      │
      │  - Calculations    │   │  - Persistence       │
      └────────────────────┘   └──────────────────────┘
```

---

## COBOL Files Documentation

### 1. **main.cob** - MainProgram (User Interface Layer)

**Purpose:**
- Serves as the primary entry point and user interface for the Account Management System
- Provides an interactive menu-driven interface for student account operations
- Orchestrates program flow and delegates operations to the Operations module

**Key Functions:**

| Function | Description |
|----------|-------------|
| **Main Menu Display** | Displays a user-friendly menu with available options |
| **User Input Handling** | Accepts user choices (1-4) for different operations |
| **Program Flow Control** | Uses EVALUATE statement to route user input to appropriate operations |
| **Program Loop** | Implements a PERFORM UNTIL loop to allow multiple operations until user exits |
| **Graceful Exit** | Displays exit message and terminates program cleanly |

**Program Flow:**
1. Display formatted menu banner with available options
2. Accept user choice (numeric input 1-4)
3. Evaluate choice and call appropriate operation:
   - **Choice 1**: View current account balance
   - **Choice 2**: Credit (deposit) funds to account
   - **Choice 3**: Debit (withdraw) funds from account
   - **Choice 4**: Exit the program
4. Invalid choices display error message and return to menu
5. Loop continues until user selects option 4 (Exit)

**Working Storage Variables:**
- `USER-CHOICE` (PIC 9): Numeric input from user (1-4)
- `CONTINUE-FLAG` (PIC X(3)): Controls program loop ('YES' or 'NO')

**Key Business Rules:**
- Only numeric input 1-4 is accepted; other inputs trigger error message
- Menu repeats automatically after each operation
- User can perform unlimited operations until explicitly choosing to exit

---

### 2. **operations.cob** - Operations (Business Logic Layer)

**Purpose:**
- Contains all business logic for account operations
- Processes three types of transactions: balance inquiries, credits, and debits
- Implements validation rules and transaction constraints
- Communicates with the Data layer to persist changes

**Key Functions:**

| Operation Type | Description | Validation |
|----------------|-------------|-----------|
| **TOTAL** | Retrieve and display current account balance | Calls DataProgram to read current balance |
| **CREDIT** | Add funds (deposit) to student account | Accepts numeric amount; updates storage |
| **DEBIT** | Withdraw funds from student account | Validates sufficient funds before allowing withdrawal |

**Detailed Operation Logic:**

#### Balance Inquiry (TOTAL)
```
1. Call DataProgram with 'READ' operation
2. Retrieve current balance from storage
3. Display balance to user
```

#### Credit Operation (CREDIT)
```
1. Prompt user to enter credit amount
2. Accept numeric amount input
3. Call DataProgram to read current balance
4. Add amount to balance
5. Call DataProgram to write updated balance back to storage
6. Display new balance to user
```

#### Debit Operation (DEBIT)
```
1. Prompt user to enter debit amount
2. Accept numeric amount input
3. Call DataProgram to read current balance
4. Validate: Check if balance >= requested amount
5. If valid:
   - Subtract amount from balance
   - Call DataProgram to write updated balance
   - Display new balance
6. If insufficient funds:
   - Display error message
   - Do NOT modify balance
```

**Working Storage Variables:**
- `OPERATION-TYPE` (PIC X(6)): Type of operation to perform
- `AMOUNT` (PIC 9(6)V99): Transaction amount (up to 9,999.99)
- `FINAL-BALANCE` (PIC 9(6)V99): Current account balance

**Key Business Rules:**

| Rule | Description | Impact |
|------|-------------|--------|
| **Insufficient Funds Check** | Debit operations fail if balance < requested amount | Prevents overdrafts |
| **Amount Validation** | Amounts must be numeric decimals | Invalid entries require re-entry |
| **Balance Persistence** | All balance changes are written back to storage | Ensures data consistency |
| **Maximum Amount** | Transactions limited to 9,999.99 (PIC 9(6)V99 format) | System constraint |
| **Initial Balance** | Default account balance is 1,000.00 | Student startup balance |

---

### 3. **data.cob** - DataProgram (Data Storage Layer)

**Purpose:**
- Manages persistent storage of student account balance
- Provides a data access layer between business logic and storage
- Implements READ and WRITE operations for account balance
- Encapsulates all data-related concerns

**Key Functions:**

| Function | Operation Type | Description |
|----------|---|-------------|
| **Read Balance** | 'READ' | Retrieves current balance from storage |
| **Write Balance** | 'WRITE' | Persists updated balance to storage |

**Data Access Pattern:**

The DataProgram uses a **parameter-based interface** for data operations:

```
READ Operation:
├─ Receives: PASSED-OPERATION = 'READ'
├─ Retrieves: STORAGE-BALANCE
└─ Returns: BALANCE parameter with current value

WRITE Operation:
├─ Receives: PASSED-OPERATION = 'WRITE', BALANCE value
├─ Updates: STORAGE-BALANCE = BALANCE
└─ Returns: Control to caller
```

**Working Storage Variables:**
- `STORAGE-BALANCE` (PIC 9(6)V99): The persistent account balance (initialized to 1,000.00)
- `OPERATION-TYPE` (PIC X(6)): Identifies the operation to perform

**Linkage Section Variables:**
- `PASSED-OPERATION` (PIC X(6)): Operation type passed from caller
- `BALANCE` (PIC 9(6)V99): Balance value to read or write

**Key Business Rules:**
- Initial balance for all new student accounts is 1,000.00
- All balance values stored with 2 decimal places precision
- Data is maintained in memory (WORKING-STORAGE) during program execution
- Each READ reflects the most recent WRITE operation

---

## Business Rules and Constraints

### Account Management Rules

1. **Account Initialization**
   - All student accounts start with a balance of 1,000.00
   - Accounts are created automatically when the program runs

2. **Transaction Rules**
   - **Credits (Deposits)**: Unlimited amount accepted (up to 9,999.99 per transaction)
   - **Debits (Withdrawals)**: Only allowed if balance >= requested amount
   - **Balance Inquiry**: Available without restrictions, does not modify balance

3. **Data Integrity**
   - Balance is always persisted after modifications
   - Balance cannot go negative
   - All transactions are immediate (no queuing or pending states)

4. **User Access**
   - Single-user, single-student account system per execution
   - User can perform unlimited transactions in one session
   - Program terminates when user selects exit option

### Validation Rules

| Validation | Rule | Error Handling |
|-----------|------|---|
| **Menu Choice** | Input must be 1-4 | Display error; repeat menu |
| **Debit Amount** | Amount must be <= balance | Display insufficient funds error; no debit |
| **Credit Amount** | Must be positive numeric | Accept numeric input up to 9,999.99 |
| **Data Format** | All amounts are PIC 9(6)V99 | 2 decimal place precision enforced |

---

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                     MainProgram                              │
│                   (User Interface)                           │
└─────────────┬──────────────────────────────────────────────┘
              │
              │ Calls: Operations 'TOTAL' | 'CREDIT' | 'DEBIT'
              │
         ┌────▼─────────────────────────────────────────────────┐
         │          Operations                                   │
         │       (Business Logic)                                │
         ├─────────────────────────────────────────────────────┤
         │  TOTAL:  Read balance & display                      │
         │  CREDIT: Accept amount → Add to balance             │
         │  DEBIT:  Accept amount → Validate → Subtract        │
         └────┬─────────────────────────────────────────────────┘
              │
              │ Calls: DataProgram 'READ' | 'WRITE'
              │
         ┌────▼─────────────────────────────────────────────────┐
         │          DataProgram                                  │
         │       (Data Storage)                                  │
         ├─────────────────────────────────────────────────────┤
         │  READ:  Return STORAGE-BALANCE                       │
         │  WRITE: Update STORAGE-BALANCE                       │
         └─────────────────────────────────────────────────────┘
              │
              └──► STORAGE-BALANCE (Persistent Account Balance)
```

---

## Usage Example

### Scenario: Student Account Operations

```
Run MainProgram
  ↓
Display Menu
  ↓
User enters: 2 (Credit)
  ↓
Operations calls DataProgram with 'READ'
  ↓
Current balance retrieved: 1000.00
  ↓
User prompted: "Enter credit amount: "
  ↓
User enters: 500
  ↓
New balance calculated: 1000.00 + 500.00 = 1500.00
  ↓
Operations calls DataProgram with 'WRITE' (1500.00)
  ↓
Display: "Amount credited. New balance: 1500.00"
  ↓
Menu repeats for next operation
```

---

## Technical Specifications

### Data Types Used

| Data Type | Picture | Purpose | Range |
|-----------|---------|---------|-------|
| Numeric Decimal | PIC 9(6)V99 | Account balance, amounts | 0.00 to 999,999.99 |
| Character String | PIC X(6) | Operation type identifiers | Up to 6 characters |
| Numeric Integer | PIC 9 | Menu choice selection | 0 to 9 |

### COBOL Constructs Used

- **IDENTIFICATION DIVISION**: Program identification and structure
- **DATA DIVISION**: Variable declarations (WORKING-STORAGE, LINKAGE sections)
- **PROCEDURE DIVISION**: Program logic and operations
- **PERFORM UNTIL**: Loop construct for menu repetition
- **EVALUATE-WHEN**: Conditional branching for menu selection
- **CALL**: Inter-program communication
- **ACCEPT/DISPLAY**: User input/output operations
- **ARITHMETIC**: ADD, SUBTRACT operations on numeric fields

---

## Program Execution Flow

```
START
  │
  └─► MainProgram
       │
       ├─► PERFORM UNTIL CONTINUE-FLAG = 'NO'
       │   │
       │   ├─► Display Menu
       │   │
       │   ├─► ACCEPT USER-CHOICE
       │   │
       │   ├─► EVALUATE USER-CHOICE
       │   │   ├─ WHEN 1: CALL Operations 'TOTAL'
       │   │   ├─ WHEN 2: CALL Operations 'CREDIT'
       │   │   ├─ WHEN 3: CALL Operations 'DEBIT'
       │   │   └─ WHEN 4: MOVE 'NO' to CONTINUE-FLAG
       │   │
       │   └─► (Loop back to Display Menu)
       │
       └─► STOP RUN
            │
            └─► EXIT
```

---

## Maintenance and Support

### Common Issues and Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Insufficient funds error on debit | Balance < requested amount | Enter smaller debit amount |
| Menu doesn't respond | Program awaits input | Enter numeric value 1-4 |
| Balance not updating | Debit validation failed | Verify sufficient funds |

### Future Enhancement Opportunities

1. **Transaction History**: Log all transactions with timestamps
2. **Multiple Accounts**: Support multiple student accounts with account IDs
3. **Interest Calculation**: Auto-calculate interest on account balance
4. **Security**: Add PIN/password protection for sensitive operations
5. **Reporting**: Generate account statements and transaction summaries
6. **Data Persistence**: Store balance in file or database instead of memory
7. **Error Handling**: Enhanced validation and error recovery mechanisms

---

## Summary

The Student Account Management System is a straightforward, well-structured COBOL application that demonstrates:
- **Modularity**: Three separate programs with distinct responsibilities
- **Clear Data Flow**: Information flows from UI → Logic → Storage
- **Business Logic Implementation**: Validation rules and transaction constraints
- **User-Friendly Interface**: Menu-driven operation for ease of use

This system provides a foundation for student account management and can be extended with additional features as business requirements evolve.

---

## Sequence Diagrams - Data Flow Visualization

### Complete Application Flow (All Operations)

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram

    User->>MainProgram: Run Program
    MainProgram->>MainProgram: Initialize (CONTINUE-FLAG='YES')
    
    loop Until User Exits (CONTINUE-FLAG='NO')
        MainProgram->>User: Display Menu (Options 1-4)
        User->>MainProgram: Enter Choice
        
        alt Choice = 1 (View Balance)
            MainProgram->>Operations: CALL Operations 'TOTAL'
            Operations->>DataProgram: CALL DataProgram 'READ'
            DataProgram->>DataProgram: Retrieve STORAGE-BALANCE
            DataProgram-->>Operations: Return Balance
            Operations->>User: Display "Current balance: [amount]"
            Operations-->>MainProgram: GOBACK
            
        else Choice = 2 (Credit Account)
            MainProgram->>Operations: CALL Operations 'CREDIT'
            Operations->>User: Display "Enter credit amount: "
            User->>Operations: Input Amount
            Operations->>DataProgram: CALL DataProgram 'READ'
            DataProgram->>DataProgram: Retrieve STORAGE-BALANCE
            DataProgram-->>Operations: Return Balance
            Operations->>Operations: ADD Amount TO Balance
            Operations->>DataProgram: CALL DataProgram 'WRITE' (new balance)
            DataProgram->>DataProgram: Update STORAGE-BALANCE
            DataProgram-->>Operations: Confirm Write
            Operations->>User: Display "Amount credited. New balance: [amount]"
            Operations-->>MainProgram: GOBACK
            
        else Choice = 3 (Debit Account)
            MainProgram->>Operations: CALL Operations 'DEBIT'
            Operations->>User: Display "Enter debit amount: "
            User->>Operations: Input Amount
            Operations->>DataProgram: CALL DataProgram 'READ'
            DataProgram->>DataProgram: Retrieve STORAGE-BALANCE
            DataProgram-->>Operations: Return Balance
            
            alt Balance >= Amount
                Operations->>Operations: SUBTRACT Amount FROM Balance
                Operations->>DataProgram: CALL DataProgram 'WRITE' (new balance)
                DataProgram->>DataProgram: Update STORAGE-BALANCE
                DataProgram-->>Operations: Confirm Write
                Operations->>User: Display "Amount debited. New balance: [amount]"
            else Insufficient Funds
                Operations->>User: Display "Insufficient funds for this debit."
            end
            Operations-->>MainProgram: GOBACK
            
        else Choice = 4 (Exit)
            MainProgram->>MainProgram: MOVE 'NO' TO CONTINUE-FLAG
        else Invalid Choice
            MainProgram->>User: Display "Invalid choice, please select 1-4."
        end
    end
    
    MainProgram->>User: Display "Exiting the program. Goodbye!"
    MainProgram->>MainProgram: STOP RUN
```

### Operation 1: View Balance (TOTAL)

```mermaid
sequenceDiagram
    participant User
    participant MainProgram as Main<br/>(UI)
    participant Operations as Operations<br/>(Logic)
    participant DataProgram as DataProgram<br/>(Storage)
    participant Storage as STORAGE-<br/>BALANCE

    User->>MainProgram: Select Option 1
    MainProgram->>Operations: CALL 'TOTAL'
    activate Operations
    Operations->>DataProgram: CALL DataProgram<br/>USING 'READ'
    activate DataProgram
    DataProgram->>Storage: Read Current Balance
    Storage-->>DataProgram: Return 1000.00
    DataProgram-->>Operations: BALANCE = 1000.00
    deactivate DataProgram
    Operations->>User: Display "Current balance: 1000.00"
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>MainProgram: Return to Menu
```

### Operation 2: Credit Account (CREDIT)

```mermaid
sequenceDiagram
    participant User
    participant MainProgram as Main<br/>(UI)
    participant Operations as Operations<br/>(Logic)
    participant DataProgram as DataProgram<br/>(Storage)
    participant Storage as STORAGE-<br/>BALANCE

    User->>MainProgram: Select Option 2
    MainProgram->>Operations: CALL 'CREDIT'
    activate Operations
    
    Operations->>User: Display "Enter credit amount:"
    User->>Operations: Input 500.00
    Operations->>Operations: AMOUNT = 500.00
    
    Operations->>DataProgram: CALL DataProgram<br/>USING 'READ'
    activate DataProgram
    DataProgram->>Storage: Read Current Balance
    Storage-->>DataProgram: Return 1000.00
    DataProgram-->>Operations: BALANCE = 1000.00
    deactivate DataProgram
    
    Operations->>Operations: ADD 500.00 TO BALANCE<br/>FINAL-BALANCE = 1500.00
    
    Operations->>DataProgram: CALL DataProgram<br/>USING 'WRITE', 1500.00
    activate DataProgram
    DataProgram->>Storage: Write Updated Balance
    Storage->>Storage: STORAGE-BALANCE = 1500.00
    DataProgram-->>Operations: Confirm Write
    deactivate DataProgram
    
    Operations->>User: Display "Amount credited.<br/>New balance: 1500.00"
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>MainProgram: Return to Menu
```

### Operation 3: Debit Account (DEBIT)

```mermaid
sequenceDiagram
    participant User
    participant MainProgram as Main<br/>(UI)
    participant Operations as Operations<br/>(Logic)
    participant DataProgram as DataProgram<br/>(Storage)
    participant Storage as STORAGE-<br/>BALANCE

    User->>MainProgram: Select Option 3
    MainProgram->>Operations: CALL 'DEBIT'
    activate Operations
    
    Operations->>User: Display "Enter debit amount:"
    User->>Operations: Input 300.00
    Operations->>Operations: AMOUNT = 300.00
    
    Operations->>DataProgram: CALL DataProgram<br/>USING 'READ'
    activate DataProgram
    DataProgram->>Storage: Read Current Balance
    Storage-->>DataProgram: Return 1500.00
    DataProgram-->>Operations: BALANCE = 1500.00
    deactivate DataProgram
    
    alt BALANCE >= AMOUNT (1500.00 >= 300.00)
        Operations->>Operations: SUBTRACT 300.00 FROM BALANCE<br/>FINAL-BALANCE = 1200.00
        
        Operations->>DataProgram: CALL DataProgram<br/>USING 'WRITE', 1200.00
        activate DataProgram
        DataProgram->>Storage: Write Updated Balance
        Storage->>Storage: STORAGE-BALANCE = 1200.00
        DataProgram-->>Operations: Confirm Write
        deactivate DataProgram
        
        Operations->>User: Display "Amount debited.<br/>New balance: 1200.00"
    else Insufficient Funds
        Operations->>User: Display "Insufficient funds<br/>for this debit."
        Note over Storage: STORAGE-BALANCE<br/>remains unchanged
    end
    
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>MainProgram: Return to Menu
```

### Debit Failure Scenario (Insufficient Funds)

```mermaid
sequenceDiagram
    participant User
    participant MainProgram as Main<br/>(UI)
    participant Operations as Operations<br/>(Logic)
    participant DataProgram as DataProgram<br/>(Storage)
    participant Storage as STORAGE-<br/>BALANCE

    User->>MainProgram: Select Option 3
    MainProgram->>Operations: CALL 'DEBIT'
    activate Operations
    
    Operations->>User: Display "Enter debit amount:"
    User->>Operations: Input 2000.00
    Operations->>Operations: AMOUNT = 2000.00
    
    Operations->>DataProgram: CALL DataProgram<br/>USING 'READ'
    activate DataProgram
    DataProgram->>Storage: Read Current Balance
    Storage-->>DataProgram: Return 1200.00
    DataProgram-->>Operations: BALANCE = 1200.00
    deactivate DataProgram
    
    Operations->>Operations: Check: BALANCE >= AMOUNT?<br/>(1200.00 >= 2000.00) = FALSE
    
    Operations->>User: ❌ Display "Insufficient funds<br/>for this debit."
    Note over Storage: ⚠️ No WRITE operation<br/>Balance remains 1200.00
    
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>MainProgram: Return to Menu
```

---

## Data Flow Summary

| Operation | Data Flow | Validation | Result |
|-----------|-----------|-----------|--------|
| **View Balance** | User → Main → Ops → Data → Storage → User | None | Display current balance |
| **Credit** | User → Main → Ops → Data → Storage ← Ops ← User | Numeric input | Balance increases, persist |
| **Debit** | User → Main → Ops → Data → Storage ← Ops ← User | Sufficient funds check | Balance decreases if valid; no change if insufficient |

The sequence diagrams above illustrate:
- **Sequential operations**: Each step waits for the previous one to complete
- **Data retrieval and updates**: READ operations fetch current state; WRITE operations persist changes
- **Validation logic**: Debit operations include conditional checks before modifying storage
- **Error handling**: Invalid operations return error messages without modifying state
- **Layered architecture**: Clear separation between UI, business logic, and data storage
