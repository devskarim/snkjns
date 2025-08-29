import { Message } from '@/lib/chatbot';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: Message;
  isLatest?: boolean;
}

export default function ChatMessage({ message, isLatest }: ChatMessageProps) {
  const isUser = message.sender === 'user';
  
  return (
    <div
      className={cn(
        'flex w-full mb-4 animate-in slide-in-from-bottom-2 fade-in duration-500',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div className="flex max-w-[80%] items-end space-x-2">
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold mb-1">
            AI
          </div>
        )}
        
        <div
          className={cn(
            'px-4 py-3 rounded-2xl shadow-sm',
            isUser
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-md'
              : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md',
            isLatest && 'animate-pulse-once'
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.text}
          </p>
          <div
            className={cn(
              'text-xs mt-1 opacity-70',
              isUser ? 'text-blue-100' : 'text-gray-500'
            )}
          >
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        </div>
        
        {isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-sm font-bold mb-1">
            U
          </div>
        )}
      </div>
    </div>
  );
}