import { useState, useEffect } from 'react';
import { onPhoneAuthStateChange, type PhoneAuthUser } from '@/lib/phone-auth';
import { createRoom, getRooms, joinRoom, type Room } from '@/lib/supabase';
import { type Language, getStoredLanguage, setStoredLanguage, useTranslation } from '@/lib/i18n';
import PhoneAuthForm from '@/components/PhoneAuthForm';
import ChatRoom from '@/components/ChatRoom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Plus, Users } from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function ChatApp() {
  const [user, setUser] = useState<PhoneAuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentRoom, setCurrentRoom] = useState<{ id: string; name: string } | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [language, setLanguage] = useState<Language>(getStoredLanguage());

  const t = useTranslation(language);

  useEffect(() => {
    const { data: { subscription } } = onPhoneAuthStateChange((user) => {
      setUser(user);
      setIsLoading(false);
      if (user) {
        loadRooms(user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    setStoredLanguage(newLanguage);
  };

  const loadRooms = async (userId: string) => {
    try {
      const userRooms = await getRooms(userId);
      setRooms(userRooms);
      
      // Auto-join general room or create it
      if (userRooms.length === 0) {
        const generalRoom = await createRoom(t.generalChat, 'group');
        await joinRoom(generalRoom.id, userId);
        setRooms([generalRoom]);
        setCurrentRoom({ id: generalRoom.id, name: generalRoom.name });
      } else {
        setCurrentRoom({ id: userRooms[0].id, name: userRooms[0].name });
      }
    } catch (error) {
      console.error('Error loading rooms:', error);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim() || !user) return;

    try {
      const room = await createRoom(newRoomName.trim(), 'group');
      await joinRoom(room.id, user.id);
      setRooms(prev => [...prev, room]);
      setCurrentRoom({ id: room.id, name: room.name });
      setNewRoomName('');
      setShowCreateRoom(false);
    } catch (error) {
      console.error('Error creating room:', error);
    }
  };

  const handleAuthSuccess = () => {
    // User state will be updated by the auth state change listener
  };

  const handleSignOut = () => {
    setUser(null);
    setCurrentRoom(null);
    setRooms([]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center animate-spin">
            <MessageCircle className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <PhoneAuthForm 
        language={language}
        onLanguageChange={handleLanguageChange}
        onAuthSuccess={handleAuthSuccess} 
      />
    );
  }

  if (!currentRoom) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="flex justify-end">
            <LanguageSwitcher 
              currentLanguage={language} 
              onLanguageChange={handleLanguageChange} 
            />
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>
                  {language === 'uz' ? 'Chat xonasini tanlang' :
                   language === 'ru' ? 'Выберите чат-комнату' :
                   'Choose a Chat Room'}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {rooms.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium text-gray-700">
                    {language === 'uz' ? 'Mavjud xonalar:' :
                     language === 'ru' ? 'Доступные комнаты:' :
                     'Available Rooms:'}
                  </h3>
                  {rooms.map((room) => (
                    <Button
                      key={room.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setCurrentRoom({ id: room.id, name: room.name })}
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {room.name}
                    </Button>
                  ))}
                </div>
              )}

              {showCreateRoom ? (
                <form onSubmit={handleCreateRoom} className="space-y-2">
                  <Input
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder={t.enterRoomName}
                    autoFocus
                  />
                  <div className="flex space-x-2">
                    <Button type="submit" size="sm" disabled={!newRoomName.trim()}>
                      {t.create}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowCreateRoom(false);
                        setNewRoomName('');
                      }}
                    >
                      {t.cancel}
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  onClick={() => setShowCreateRoom(true)}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {t.createRoom}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <ChatRoom
      user={user}
      roomId={currentRoom.id}
      roomName={currentRoom.name}
      language={language}
      onLanguageChange={handleLanguageChange}
      onSignOut={handleSignOut}
    />
  );
}