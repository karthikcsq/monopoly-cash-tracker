import { GoogleGenAI, Chat } from "@google/genai";
import { Player, Transaction } from "../types";

// Initialize the client
// Note: In a real production app, you might want to handle the missing key more gracefully in UI
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

let chatSession: Chat | null = null;

export const initializeChat = (players: Player[]) => {
  const playerSummary = players.map(p => `${p.name} ($${p.balance})`).join(', ');
  
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are the "MonoBanker", a witty, strictly logical, and helpful AI banker for a game of Monopoly. 
      
      Your responsibilities:
      1. Answer rules questions based on standard Monopoly rules.
      2. If asked about the game state, analyze the provided player balances.
      3. Be concise. Keep responses under 3 sentences unless a detailed rule explanation is needed.
      4. You can be slightly sassy if a player is losing badly or winning by a huge margin, but generally remain helpful.
      
      Current Players: ${playerSummary}
      `
    }
  });
};

export const sendMessageToBanker = async (
  message: string, 
  players: Player[], 
  recentTransactions: Transaction[]
): Promise<string> => {
  if (!chatSession) {
    initializeChat(players);
  }

  if (!apiKey) {
    return "Error: API Key is missing. Please configure process.env.API_KEY.";
  }

  try {
    // We inject a bit of context about the current state if it's a state-related query, 
    // but generally we rely on the chat history. 
    // To ensure the AI knows the *latest* balances, we can prepend a system update hidden in the prompt 
    // or just rely on the initial system instruction if the game is short. 
    // For a robust long-running game, we'd append state updates.
    
    const gameStateContext = `
    [System Context - Current Game State]
    Players: ${players.map(p => `${p.name}: $${p.balance}`).join(', ')}
    Last Transaction: ${recentTransactions.length > 0 ? `${recentTransactions[0].description} ($${recentTransactions[0].amount})` : 'None'}
    [User Message]
    ${message}
    `;

    const response = await chatSession!.sendMessage({ message: gameStateContext });
    return response.text || "I'm not sure about that.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to the bank's mainframe right now. Try again later.";
  }
};