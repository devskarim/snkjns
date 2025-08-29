export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export interface BotResponse {
  text: string;
  delay?: number;
}

class ChatBot {
  private conversationHistory: Message[] = [];
  private userName: string = '';
  private conversationContext: string[] = [];

  private responses = {
    greetings: [
      "Hello! I'm your AI assistant. How can I help you today?",
      "Hi there! What's on your mind?",
      "Hey! Ready to chat? What would you like to talk about?",
      "Greetings! I'm here to help. What can I do for you?"
    ],
    
    farewells: [
      "Goodbye! It was great chatting with you!",
      "See you later! Feel free to come back anytime.",
      "Take care! I'll be here whenever you need me.",
      "Bye! Thanks for the wonderful conversation!"
    ],

    questions: [
      "That's an interesting question! Let me think about that...",
      "Great question! Here's what I think:",
      "I love curious minds! Here's my take:",
      "Excellent question! Let me share my thoughts:"
    ],

    compliments: [
      "Thank you so much! You're very kind.",
      "That's so sweet of you to say!",
      "You just made my day! Thank you!",
      "Aww, you're making me blush! 😊"
    ],

    help: [
      "I can help you with various topics! Try asking me about technology, give me creative writing prompts, ask for advice, or just chat casually.",
      "I'm here to assist! I can discuss topics, answer questions, help with brainstorming, or just have a friendly conversation.",
      "I love helping! Ask me anything - from practical questions to philosophical discussions. What interests you?"
    ],

    unknown: [
      "That's fascinating! Tell me more about what you're thinking.",
      "I'm not sure I fully understand, but I'd love to learn more!",
      "Interesting perspective! Can you elaborate on that?",
      "I'm curious about your thoughts on this. Could you explain further?"
    ],

    emotions: {
      happy: [
        "I'm so glad to hear you're feeling good! What's making you happy?",
        "That's wonderful! Happiness is contagious - you're brightening my day too!",
        "Fantastic! I love when people share their joy. What's the good news?"
      ],
      sad: [
        "I'm sorry you're feeling down. Sometimes it helps to talk about it. I'm here to listen.",
        "That sounds tough. Would you like to share what's on your mind?",
        "I hear you. It's okay to feel sad sometimes. Want to talk about it?"
      ],
      excited: [
        "Your excitement is infectious! What's got you so pumped up?",
        "I love your energy! Tell me what's making you so excited!",
        "That enthusiasm is amazing! What's the exciting news?"
      ]
    }
  };

  private getRandomResponse(responses: string[]): string {
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private detectIntent(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/)) {
      return 'greeting';
    }
    
    if (lowerMessage.match(/(bye|goodbye|see you|farewell|take care|gotta go)/)) {
      return 'farewell';
    }
    
    if (lowerMessage.match(/\?/) || lowerMessage.match(/^(what|how|why|when|where|who|can you|do you|are you|will you)/)) {
      return 'question';
    }
    
    if (lowerMessage.match(/(thank you|thanks|appreciate|grateful|you're great|awesome|amazing|wonderful|brilliant)/)) {
      return 'compliment';
    }
    
    if (lowerMessage.match(/(help|assist|support|what can you do|capabilities)/)) {
      return 'help';
    }
    
    if (lowerMessage.match(/(happy|excited|great|fantastic|awesome|amazing|wonderful|thrilled|delighted)/)) {
      return 'happy';
    }
    
    if (lowerMessage.match(/(sad|upset|down|depressed|unhappy|disappointed|frustrated)/)) {
      return 'sad';
    }
    
    if (lowerMessage.match(/(excited|pumped|stoked|hyped|energized)/)) {
      return 'excited';
    }
    
    return 'unknown';
  }

  private generateContextualResponse(message: string, intent: string): string {
    // Add to conversation context
    this.conversationContext.push(message.toLowerCase());
    
    // Keep only last 5 messages for context
    if (this.conversationContext.length > 5) {
      this.conversationContext.shift();
    }

    switch (intent) {
      case 'greeting':
        if (!this.userName && message.toLowerCase().includes('my name is')) {
          const nameMatch = message.match(/my name is (\w+)/i);
          if (nameMatch) {
            this.userName = nameMatch[1];
            return `Nice to meet you, ${this.userName}! I'm your AI assistant. How can I help you today?`;
          }
        }
        return this.getRandomResponse(this.responses.greetings);
        
      case 'farewell':
        return this.userName 
          ? `Goodbye, ${this.userName}! ${this.getRandomResponse(this.responses.farewells)}`
          : this.getRandomResponse(this.responses.farewells);
        
      case 'question':
        return this.generateQuestionResponse(message);
        
      case 'compliment':
        return this.getRandomResponse(this.responses.compliments);
        
      case 'help':
        return this.getRandomResponse(this.responses.help);
        
      case 'happy':
        return this.getRandomResponse(this.responses.emotions.happy);
        
      case 'sad':
        return this.getRandomResponse(this.responses.emotions.sad);
        
      case 'excited':
        return this.getRandomResponse(this.responses.emotions.excited);
        
      default:
        return this.generateSmartResponse(message);
    }
  }

  private generateQuestionResponse(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('your name') || lowerMessage.includes('who are you')) {
      return "I'm your friendly AI chatbot assistant! I don't have a specific name, but you can call me whatever you'd like. What should I call you?";
    }
    
    if (lowerMessage.includes('time') || lowerMessage.includes('date')) {
      const now = new Date();
      return `It's currently ${now.toLocaleTimeString()} on ${now.toLocaleDateString()}. How can I help you today?`;
    }
    
    if (lowerMessage.includes('weather')) {
      return "I don't have access to real-time weather data, but I'd recommend checking your local weather app or website for the most accurate forecast!";
    }
    
    if (lowerMessage.includes('favorite') || lowerMessage.includes('like')) {
      return "As an AI, I find joy in helping people and having interesting conversations! I'm particularly fascinated by creativity, problem-solving, and learning new things. What about you?";
    }
    
    return this.getRandomResponse(this.responses.questions) + " " + this.generateSmartResponse(message);
  }

  private generateSmartResponse(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    // Technology topics
    if (lowerMessage.match(/(technology|tech|ai|artificial intelligence|programming|code|computer|software)/)) {
      return "Technology is fascinating! I love discussing AI, programming, and how technology shapes our world. What aspect interests you most?";
    }
    
    // Creative topics
    if (lowerMessage.match(/(creative|art|music|writing|story|poem|draw|paint)/)) {
      return "Creativity is wonderful! I enjoy helping with creative projects, brainstorming ideas, and exploring artistic concepts. What creative project are you working on?";
    }
    
    // Learning topics
    if (lowerMessage.match(/(learn|study|education|school|knowledge|understand)/)) {
      return "Learning is one of my favorite topics! I'm here to help explain concepts, discuss ideas, or just explore interesting subjects together. What would you like to learn about?";
    }
    
    // Personal topics
    if (lowerMessage.match(/(life|advice|decision|problem|challenge|goal)/)) {
      return "Life can be complex and beautiful! While I can't replace human wisdom, I'm happy to listen and offer different perspectives. What's on your mind?";
    }
    
    // Fun topics
    if (lowerMessage.match(/(fun|game|joke|laugh|entertainment|hobby)/)) {
      return "I love fun conversations! Whether it's games, jokes, interesting facts, or just casual chat - I'm up for it. What sounds fun to you right now?";
    }
    
    return this.getRandomResponse(this.responses.unknown);
  }

  public async generateResponse(userMessage: string): Promise<BotResponse> {
    const intent = this.detectIntent(userMessage);
    const responseText = this.generateContextualResponse(userMessage, intent);
    
    // Simulate thinking time based on message complexity
    const delay = Math.min(1000 + userMessage.length * 20, 3000);
    
    return {
      text: responseText,
      delay
    };
  }

  public addToHistory(message: Message): void {
    this.conversationHistory.push(message);
  }

  public getHistory(): Message[] {
    return this.conversationHistory;
  }
}

export const chatBot = new ChatBot();