// Production phone authentication for Uzbekistan
// Supports all major Uzbek mobile operators

export interface PhoneAuthUser {
  id: string;
  phone: string;
  isVerified: boolean;
  created_at: string;
}

// Uzbekistan mobile operators and their prefixes
const UZBEK_OPERATORS = {
  '90': 'Beeline',
  '91': 'Beeline', 
  '93': 'Beeline',
  '94': 'Beeline',
  '95': 'UzMobile',
  '96': 'UzMobile',
  '97': 'UzMobile',
  '98': 'Ucell',
  '99': 'Ucell',
  '33': 'Ucell',
  '88': 'Perfectum Mobile',
  '77': 'Mobiuz'
};

const STORAGE_KEYS = {
  currentUser: 'chat_current_user_phone',
  verificationCodes: 'chat_verification_codes',
  users: 'chat_phone_users'
};

export function validateUzbekPhone(phone: string): boolean {
  // Remove all non-digits
  const cleanPhone = phone.replace(/\D/g, '');
  
  // Check if it starts with +998 or 998
  if (cleanPhone.startsWith('998')) {
    const phoneNumber = cleanPhone.substring(3);
    if (phoneNumber.length === 9) {
      const prefix = phoneNumber.substring(0, 2);
      return Object.keys(UZBEK_OPERATORS).includes(prefix);
    }
  }
  
  // Check if it's 9 digits starting with valid prefix
  if (cleanPhone.length === 9) {
    const prefix = cleanPhone.substring(0, 2);
    return Object.keys(UZBEK_OPERATORS).includes(prefix);
  }
  
  return false;
}

export function formatUzbekPhone(phone: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  
  if (cleanPhone.startsWith('998')) {
    const phoneNumber = cleanPhone.substring(3);
    return `+998 ${phoneNumber.substring(0, 2)} ${phoneNumber.substring(2, 5)} ${phoneNumber.substring(5)}`;
  }
  
  if (cleanPhone.length === 9) {
    return `+998 ${cleanPhone.substring(0, 2)} ${cleanPhone.substring(2, 5)} ${cleanPhone.substring(5)}`;
  }
  
  return phone;
}

export function normalizeUzbekPhone(phone: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  
  if (cleanPhone.startsWith('998')) {
    return `+${cleanPhone}`;
  }
  
  if (cleanPhone.length === 9) {
    return `+998${cleanPhone}`;
  }
  
  return phone;
}

export function getOperatorName(phone: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  let phoneNumber = '';
  
  if (cleanPhone.startsWith('998')) {
    phoneNumber = cleanPhone.substring(3);
  } else if (cleanPhone.length === 9) {
    phoneNumber = cleanPhone;
  }
  
  if (phoneNumber.length === 9) {
    const prefix = phoneNumber.substring(0, 2);
    return UZBEK_OPERATORS[prefix as keyof typeof UZBEK_OPERATORS] || 'Unknown';
  }
  
  return 'Unknown';
}

// Demo SMS sending (in production, integrate with SMS service like Twilio, etc.)
export async function sendVerificationCode(phone: string): Promise<string> {
  if (!validateUzbekPhone(phone)) {
    throw new Error('Invalid Uzbek phone number');
  }
  
  const normalizedPhone = normalizeUzbekPhone(phone);
  
  // Generate 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Store code temporarily (in production, store server-side with expiration)
  const codes = JSON.parse(localStorage.getItem(STORAGE_KEYS.verificationCodes) || '{}');
  codes[normalizedPhone] = {
    code,
    timestamp: Date.now(),
    attempts: 0
  };
  localStorage.setItem(STORAGE_KEYS.verificationCodes, JSON.stringify(codes));
  
  // Demo: Log code to console (in production, send via SMS service)
  console.log(`SMS sent to ${formatUzbekPhone(phone)}: Your verification code is ${code}`);
  
  // Simulate SMS delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return code; // Return for demo purposes only
}

export async function verifyCode(phone: string, inputCode: string): Promise<PhoneAuthUser> {
  const normalizedPhone = normalizeUzbekPhone(phone);
  const codes = JSON.parse(localStorage.getItem(STORAGE_KEYS.verificationCodes) || '{}');
  const storedData = codes[normalizedPhone];
  
  if (!storedData) {
    throw new Error('No verification code sent for this number');
  }
  
  // Check if code expired (5 minutes)
  const isExpired = Date.now() - storedData.timestamp > 5 * 60 * 1000;
  if (isExpired) {
    delete codes[normalizedPhone];
    localStorage.setItem(STORAGE_KEYS.verificationCodes, JSON.stringify(codes));
    throw new Error('Verification code expired');
  }
  
  // Check attempts (max 3)
  if (storedData.attempts >= 3) {
    delete codes[normalizedPhone];
    localStorage.setItem(STORAGE_KEYS.verificationCodes, JSON.stringify(codes));
    throw new Error('Too many failed attempts');
  }
  
  if (storedData.code !== inputCode) {
    storedData.attempts++;
    localStorage.setItem(STORAGE_KEYS.verificationCodes, JSON.stringify(codes));
    throw new Error('Invalid verification code');
  }
  
  // Code is valid, create/update user
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]');
  let user = users.find((u: PhoneAuthUser) => u.phone === normalizedPhone);
  
  if (!user) {
    user = {
      id: Date.now().toString(),
      phone: normalizedPhone,
      isVerified: true,
      created_at: new Date().toISOString()
    };
    users.push(user);
  } else {
    user.isVerified = true;
  }
  
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
  
  // Clean up verification code
  delete codes[normalizedPhone];
  localStorage.setItem(STORAGE_KEYS.verificationCodes, JSON.stringify(codes));
  
  return user;
}

export function getCurrentPhoneUser(): PhoneAuthUser | null {
  const userData = localStorage.getItem(STORAGE_KEYS.currentUser);
  return userData ? JSON.parse(userData) : null;
}

export async function signOutPhone(): Promise<void> {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
}

export function onPhoneAuthStateChange(callback: (user: PhoneAuthUser | null) => void) {
  // Initial call
  const currentUser = getCurrentPhoneUser();
  callback(currentUser);
  
  // Listen for storage changes
  const handleStorageChange = () => {
    const user = getCurrentPhoneUser();
    callback(user);
  };
  
  window.addEventListener('storage', handleStorageChange);
  
  return {
    data: {
      subscription: {
        unsubscribe: () => {
          window.removeEventListener('storage', handleStorageChange);
        }
      }
    }
  };
}