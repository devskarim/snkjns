import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Users, LogOut } from 'lucide-react';
import { Message, sendMessage, getMessages, subscribeToMessages, getRoomMembers } from '@/lib/supabase';
import { signOutPhone, type PhoneAuthUser } from '@/lib/phone-auth';
import { formatUzbekPhone } from '@/lib/phone-auth';
import { type Language, useTranslation } from '@/lib/i18n';
import LanguageSwitcher from './LanguageSwitcher';

interface ChatRoomProps {
  user: PhoneAuthUser;
  roomId: string;
  roomName: string;
  language: Language;
  onLanguageChange: (language: Language) => void;
  onSignOut: () => void;
}

interface ChatUser {
  id: string;
  phone: string;
  username?: string;
  status: 'online' | 'offline' | 'away';
}

export default function ChatRoom({ user, roomId, roomName, language, onLanguageChange, onSignOut }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomMembers, setRoomMembers] = useState<ChatUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = useTranslation(language);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadMessages();
    loadRoomMembers();
    
    // Subscribe to new messages
    const subscription = subscribeToMessages(roomId, (message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [roomId]);

  const loadMessages = async () => {
    try {
      const data = await getMessages(roomId);
      setMessages(data);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const loadRoomMembers = async () => {
    try {
      const members = await getRoomMembers(roomId);
      // Convert to ChatUser format
      const chatUsers: ChatUser[] = members.map(m => ({
        id: m.user?.id || '',
        phone: m.user?.username || '', // Using username field to store phone
        username: m.user?.username,
        status: (m.user?.status as 'online' | 'offline' | 'away') || 'offline'
      }));
      setRoomMembers(chatUsers);
    } catch (error) {
      console.error('Error loading room members:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isLoading) return;

    setIsLoading(true);
    try {
      await sendMessage(newMessage.trim(), roomId, user.id);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutPhone();
      onSignOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getPhoneInitials = (phone: string) => {
    const formatted = formatUzbekPhone(phone);
    const parts = formatted.split(' ');
    return parts.length >= 2 ? parts[1] : phone.slice(-2);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  const getUserDisplayName = (phone: string) => {
    return formatUzbekPhone(phone);
  };

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarFallback className="bg-white text-blue-600 font-bold">
                  {getPhoneInitials(user.phone)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold">{getUserDisplayName(user.phone)}</h2>
                <p className="text-sm opacity-90">
                  {language === 'uz' ? 'Onlayn' : 
                   language === 'ru' ? 'Онлайн' : 
                   'Online'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-white hover:bg-white/20"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
          <LanguageSwitcher 
            currentLanguage={language} 
            onLanguageChange={onLanguageChange} 
          />
        </div>

        {/* Room Info */}
        <div className="p-4 border-b">
          <div className="flex items-center space-x-2 mb-2">
            <Users className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-800">{roomName}</h3>
          </div>
          <p className="text-sm text-gray-600">
            {roomMembers.length} {t.members} {t.online.toLowerCase()}
          </p>
        </div>

        {/* Members List */}
        <div className="flex-1 overflow-hidden">
          <div className="p-4">
            <h4 className="font-medium text-gray-700 mb-3">
              {language === 'uz' ? 'Onlayn a\'zolar' :
               language === 'ru' ? 'Участники онлайн' :
               'Online Members'}
            </h4>
            <ScrollArea className="h-full">
              <div className="space-y-2">
                {roomMembers.map((member) => (
                  <div key={member.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50">
                    <div className="relative">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                          {getPhoneInitials(member.phone)}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(member.status)}`}></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {getUserDisplayName(member.phone)}
                        {member.id === user.id && <span className="text-gray-500"> ({t.you})</span>}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {language === 'uz' ? 
                          (member.status === 'online' ? 'onlayn' : member.status === 'away' ? 'band' : 'oflayn') :
                         language === 'ru' ?
                          (member.status === 'online' ? 'онлайн' : member.status === 'away' ? 'отошёл' : 'офлайн') :
                          member.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="p-4 border-b bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800">{roomName}</h1>
              <p className="text-sm text-gray-600">
                {roomMembers.filter(m => m.status === 'online').length} {t.online}
              </p>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
              {t.connected}
            </Badge>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwnMessage = message.user_id === user.id;
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 fade-in duration-300`}
                >
                  <div className={`flex max-w-[70%] ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2`}>
                    {!isOwnMessage && (
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs bg-gradient-to-br from-gray-500 to-gray-600 text-white">
                          {getPhoneInitials(message.user?.username || 'XX')}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`px-4 py-2 rounded-2xl ${
                        isOwnMessage
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-md'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md'
                      } shadow-sm`}
                    >
                      {!isOwnMessage && (
                        <p className="text-xs font-medium mb-1 opacity-70">
                          {getUserDisplayName(message.user?.username || 'Unknown')}
                        </p>
                      )}
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                      <p className={`text-xs mt-1 opacity-70 ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
                        {new Date(message.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="p-4 border-t bg-white">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={t.typeMessage}
              disabled={isLoading}
              className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
            <Button
              type="submit"
              disabled={!newMessage.trim() || isLoading}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}