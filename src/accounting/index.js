#!/usr/bin/env node

/**
 * Student Account Management System - Node.js Implementation
 * 
 * This application is a Node.js port of the original COBOL accounting system.
 * It preserves the original business logic, data flow, and menu structure.
 * 
 * Architecture:
 * - DataProgram: Manages persistent account balance (in-memory storage)
 * - Operations: Implements business logic for TOTAL, CREDIT, DEBIT operations
 * - MainProgram: Provides user interface and menu-driven interaction
 * 
 * Data Flow:
 * User Input → MainProgram (UI) → Operations (Logic) → DataProgram (Storage)
 */

import PromptSync from 'prompt-sync';

// Initialize interactive prompt
const prompt = PromptSync({ sigint: true });

// ============================================================================
// DATA PROGRAM LAYER - Persistent Storage
// ============================================================================

/**
 * DataProgram: Manages account balance storage and retrieval
 * Equivalent to COBOL's DataProgram module
 */
class DataProgram {
  constructor() {
    // Initialize storage balance (PIC 9(6)V99 in COBOL)
    // Initial balance: 1000.00
    this.storageBalance = 1000.00;
  }

  /**
   * Read the current balance from storage
   * Equivalent to COBOL: IF OPERATION-TYPE = 'READ'
   * 
   * @returns {number} Current account balance
   */
  read() {
    return this.storageBalance;
  }

  /**
   * Write updated balance to storage
   * Equivalent to COBOL: IF OPERATION-TYPE = 'WRITE'
   * 
   * @param {number} newBalance - The balance to persist
   */
  write(newBalance) {
    // Ensure balance is stored with 2 decimal precision
    this.storageBalance = Math.round(newBalance * 100) / 100;
  }

  /**
   * Reset balance to initial value (for testing purposes)
   * Not in original COBOL but useful for Node.js testing
   */
  reset() {
    this.storageBalance = 1000.00;
  }
}

// ============================================================================
// OPERATIONS LAYER - Business Logic
// ============================================================================

/**
 * Operations: Implements business logic for account operations
 * Equivalent to COBOL's Operations module
 * 
 * Supported operations:
 * - TOTAL: Retrieve and display current balance
 * - CREDIT: Add funds to account
 * - DEBIT: Withdraw funds from account (with validation)
 */
class Operations {
  constructor(dataProgram) {
    this.dataProgram = dataProgram;
  }

  /**
   * Process account operation based on operation type
   * Equivalent to COBOL: EVALUATE OPERATION-TYPE
   * 
   * @param {string} operationType - Type of operation: 'TOTAL', 'CREDIT', or 'DEBIT'
   */
  processOperation(operationType) {
    switch (operationType.trim().toUpperCase()) {
      case 'TOTAL':
        this.viewBalance();
        break;
      case 'CREDIT':
        this.creditAccount();
        break;
      case 'DEBIT':
        this.debitAccount();
        break;
      default:
        console.log('Invalid operation type');
    }
  }

  /**
   * TOTAL Operation: View current account balance
   * Equivalent to COBOL:
   * - CALL 'DataProgram' USING 'READ'
   * - DISPLAY "Current balance: " balance
   */
  viewBalance() {
    // Read from DataProgram (READ operation)
    const balance = this.dataProgram.read();
    console.log(`Current balance: ${balance.toFixed(2)}`);
  }

  /**
   * CREDIT Operation: Deposit funds to account
   * Equivalent to COBOL:
   * - Accept amount input
   * - READ current balance
   * - ADD amount to balance
   * - WRITE updated balance
   * - DISPLAY confirmation
   * 
   * Business Rules:
   * - Credit amount must be numeric
   * - Unlimited credit amount (no upper limit validation)
   * - Balance updated immediately
   */
  creditAccount() {
    // Prompt for credit amount
    console.log('Enter credit amount: ');
    const amountInput = prompt();

    // Parse amount (must be numeric)
    const amount = parseFloat(amountInput);

    if (isNaN(amount)) {
      console.log('Invalid amount. Please enter a numeric value.');
      return;
    }

    // Read current balance from DataProgram
    let finalBalance = this.dataProgram.read();

    // Add amount to balance (arithmetic operation)
    finalBalance = finalBalance + amount;

    // Write updated balance back to storage
    this.dataProgram.write(finalBalance);

    // Display confirmation
    console.log(`Amount credited. New balance: ${finalBalance.toFixed(2)}`);
  }

  /**
   * DEBIT Operation: Withdraw funds from account
   * Equivalent to COBOL:
   * - Accept amount input
   * - READ current balance
   * - VALIDATE: IF balance >= amount
   *   - SUBTRACT amount from balance
   *   - WRITE updated balance
   *   - DISPLAY confirmation
   * - ELSE
   *   - DISPLAY error message
   *   - DO NOT modify balance
   * 
   * Business Rules:
   * - Debit amount must be numeric
   * - Balance must be >= requested amount (prevent overdraft)
   * - Balance unchanged if validation fails
   * - Error message if insufficient funds
   */
  debitAccount() {
    // Prompt for debit amount
    console.log('Enter debit amount: ');
    const amountInput = prompt();

    // Parse amount (must be numeric)
    const amount = parseFloat(amountInput);

    if (isNaN(amount)) {
      console.log('Invalid amount. Please enter a numeric value.');
      return;
    }

    // Read current balance from DataProgram
    let finalBalance = this.dataProgram.read();

    // Validation: Check if sufficient funds available
    // Equivalent to COBOL: IF FINAL-BALANCE >= AMOUNT
    if (finalBalance >= amount) {
      // Subtract amount from balance (arithmetic operation)
      finalBalance = finalBalance - amount;

      // Write updated balance back to storage
      this.dataProgram.write(finalBalance);

      // Display confirmation
      console.log(`Amount debited. New balance: ${finalBalance.toFixed(2)}`);
    } else {
      // Insufficient funds error
      // COBOL: ELSE DISPLAY "Insufficient funds for this debit."
      console.log('Insufficient funds for this debit.');
      // Note: Balance is NOT modified when debit fails (data integrity)
    }
  }
}

// ============================================================================
// MAIN PROGRAM LAYER - User Interface
// ============================================================================

/**
 * MainProgram: Provides user interface and menu-driven interaction
 * Equivalent to COBOL's MainProgram module
 * 
 * Menu Options:
 * 1. View Balance (TOTAL operation)
 * 2. Credit Account (CREDIT operation)
 * 3. Debit Account (DEBIT operation)
 * 4. Exit Program
 * 
 * Flow:
 * - Display menu
 * - Accept user choice
 * - Evaluate choice and call appropriate operation
 * - Loop until user selects exit (option 4)
 */
class MainProgram {
  constructor(operations) {
    this.operations = operations;
    this.continueFlag = true; // Equivalent to COBOL: CONTINUE-FLAG = 'YES'
  }

  /**
   * Display the main menu
   * Equivalent to COBOL: DISPLAY menu options
   */
  displayMenu() {
    console.log('--------------------------------');
    console.log('Account Management System');
    console.log('1. View Balance');
    console.log('2. Credit Account');
    console.log('3. Debit Account');
    console.log('4. Exit');
    console.log('--------------------------------');
    console.log('Enter your choice (1-4): ');
  }

  /**
   * Process user menu choice
   * Equivalent to COBOL: EVALUATE USER-CHOICE
   * 
   * @param {number} choice - User's menu selection (1-4)
   */
  processChoice(choice) {
    switch (choice) {
      case 1:
        // View Balance (TOTAL operation)
        this.operations.processOperation('TOTAL');
        break;
      case 2:
        // Credit Account (CREDIT operation)
        this.operations.processOperation('CREDIT');
        break;
      case 3:
        // Debit Account (DEBIT operation)
        this.operations.processOperation('DEBIT');
        break;
      case 4:
        // Exit Program
        this.continueFlag = false;
        break;
      default:
        // Invalid choice
        console.log('Invalid choice, please select 1-4.');
    }
  }

  /**
   * Main program loop
   * Equivalent to COBOL: PERFORM UNTIL CONTINUE-FLAG = 'NO'
   * 
   * Flow:
   * - Display menu
   * - Accept user choice
   * - Process choice
   * - Loop until exit selected
   */
  run() {
    // PERFORM UNTIL loop in COBOL
    while (this.continueFlag) {
      this.displayMenu();

      // Accept user choice (must be numeric 1-4)
      const choiceInput = prompt();
      const choice = parseInt(choiceInput, 10);

      // Process the choice
      this.processChoice(choice);
    }

    // Display exit message and terminate
    console.log('Exiting the program. Goodbye!');
  }
}

// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

/**
 * Initialize and run the application
 * 
 * Architecture Layers (bottom-up):
 * 1. DataProgram - Persistent storage layer
 * 2. Operations - Business logic layer
 * 3. MainProgram - User interface layer
 * 
 * This preserves the original COBOL architecture:
 * MainProgram → Operations → DataProgram → Storage
 */
function initializeApplication() {
  // Create data storage layer
  const dataProgram = new DataProgram();

  // Create business logic layer
  const operations = new Operations(dataProgram);

  // Create user interface layer
  const mainProgram = new MainProgram(operations);

  // Run the application main loop
  mainProgram.run();
}

// Start the application
initializeApplication();
