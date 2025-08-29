export default function TypingIndicator() {
  return (
    <div className="flex w-full mb-4 justify-start animate-in slide-in-from-bottom-2 fade-in duration-300">
      <div className="flex max-w-[80%] items-end space-x-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold mb-1">
          AI
        </div>
        
        <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-200">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
          </div>
        </div>
      </div>
    </div>
  );
}