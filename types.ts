export interface Player {
  id: string;
  name: string;
  balance: number;
  color: string;
}

export enum TransactionType {
  TRANSFER = 'TRANSFER',
  BANK_PAY = 'BANK_PAY',
  BANK_RECEIVE = 'BANK_RECEIVE',
  PASS_GO = 'PASS_GO',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  fromId?: string; // undefined if Bank
  toId?: string;   // undefined if Bank
  timestamp: number;
  description?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
