export type Language = 'uz' | 'en' | 'ru';

export interface Translations {
  // Auth
  welcome: string;
  signIn: string;
  signUp: string;
  phoneNumber: string;
  verificationCode: string;
  enterPhone: string;
  enterCode: string;
  sendCode: string;
  verify: string;
  resendCode: string;
  invalidPhone: string;
  invalidCode: string;
  
  // Chat
  chatApp: string;
  generalChat: string;
  typeMessage: string;
  online: string;
  offline: string;
  away: string;
  members: string;
  createRoom: string;
  roomName: string;
  enterRoomName: string;
  create: string;
  cancel: string;
  
  // Features
  realTimeChat: string;
  friendSystem: string;
  onlineStatus: string;
  
  // Actions
  signOut: string;
  loading: string;
  connected: string;
  you: string;
}

export const translations: Record<Language, Translations> = {
  uz: {
    // Auth
    welcome: "Xush kelibsiz",
    signIn: "Kirish",
    signUp: "Ro'yxatdan o'tish",
    phoneNumber: "Telefon raqami",
    verificationCode: "Tasdiqlash kodi",
    enterPhone: "Telefon raqamingizni kiriting",
    enterCode: "Tasdiqlash kodini kiriting",
    sendCode: "Kod yuborish",
    verify: "Tasdiqlash",
    resendCode: "Kodni qayta yuborish",
    invalidPhone: "Noto'g'ri telefon raqami",
    invalidCode: "Noto'g'ri tasdiqlash kodi",
    
    // Chat
    chatApp: "Chat Ilovasi",
    generalChat: "Umumiy Chat",
    typeMessage: "Xabaringizni yozing...",
    online: "onlayn",
    offline: "oflayn",
    away: "band",
    members: "a'zolar",
    createRoom: "Yangi xona yaratish",
    roomName: "Xona nomi",
    enterRoomName: "Xona nomini kiriting...",
    create: "Yaratish",
    cancel: "Bekor qilish",
    
    // Features
    realTimeChat: "Jonli Chat",
    friendSystem: "Do'stlar Tizimi",
    onlineStatus: "Onlayn Holat",
    
    // Actions
    signOut: "Chiqish",
    loading: "Yuklanmoqda...",
    connected: "Ulangan",
    you: "Siz"
  },
  
  en: {
    // Auth
    welcome: "Welcome",
    signIn: "Sign In",
    signUp: "Sign Up",
    phoneNumber: "Phone Number",
    verificationCode: "Verification Code",
    enterPhone: "Enter your phone number",
    enterCode: "Enter verification code",
    sendCode: "Send Code",
    verify: "Verify",
    resendCode: "Resend Code",
    invalidPhone: "Invalid phone number",
    invalidCode: "Invalid verification code",
    
    // Chat
    chatApp: "ChatApp",
    generalChat: "General Chat",
    typeMessage: "Type your message...",
    online: "online",
    offline: "offline",
    away: "away",
    members: "members",
    createRoom: "Create New Room",
    roomName: "Room Name",
    enterRoomName: "Enter room name...",
    create: "Create",
    cancel: "Cancel",
    
    // Features
    realTimeChat: "Real-time Chat",
    friendSystem: "Friend System",
    onlineStatus: "Online Status",
    
    // Actions
    signOut: "Sign Out",
    loading: "Loading...",
    connected: "Connected",
    you: "You"
  },
  
  ru: {
    // Auth
    welcome: "Добро пожаловать",
    signIn: "Войти",
    signUp: "Регистрация",
    phoneNumber: "Номер телефона",
    verificationCode: "Код подтверждения",
    enterPhone: "Введите номер телефона",
    enterCode: "Введите код подтверждения",
    sendCode: "Отправить код",
    verify: "Подтвердить",
    resendCode: "Отправить код повторно",
    invalidPhone: "Неверный номер телефона",
    invalidCode: "Неверный код подтверждения",
    
    // Chat
    chatApp: "Чат Приложение",
    generalChat: "Общий Чат",
    typeMessage: "Введите сообщение...",
    online: "онлайн",
    offline: "офлайн",
    away: "отошёл",
    members: "участников",
    createRoom: "Создать Новую Комнату",
    roomName: "Название комнаты",
    enterRoomName: "Введите название комнаты...",
    create: "Создать",
    cancel: "Отмена",
    
    // Features
    realTimeChat: "Чат в реальном времени",
    friendSystem: "Система друзей",
    onlineStatus: "Онлайн статус",
    
    // Actions
    signOut: "Выйти",
    loading: "Загрузка...",
    connected: "Подключено",
    you: "Вы"
  }
};

export function useTranslation(language: Language) {
  return translations[language];
}

export function getStoredLanguage(): Language {
  const stored = localStorage.getItem('chat_language') as Language;
  return stored && ['uz', 'en', 'ru'].includes(stored) ? stored : 'uz';
}

export function setStoredLanguage(language: Language) {
  localStorage.setItem('chat_language', language);
}