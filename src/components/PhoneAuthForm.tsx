import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Users, Zap, Phone, Shield } from 'lucide-react';
import { 
  validateUzbekPhone, 
  formatUzbekPhone, 
  getOperatorName,
  sendVerificationCode, 
  verifyCode 
} from '@/lib/phone-auth';
import { type Language, useTranslation } from '@/lib/i18n';
import LanguageSwitcher from './LanguageSwitcher';

interface PhoneAuthFormProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onAuthSuccess: () => void;
}

type AuthStep = 'phone' | 'verification';

export default function PhoneAuthForm({ language, onLanguageChange, onAuthSuccess }: PhoneAuthFormProps) {
  const t = useTranslation(language);
  const [step, setStep] = useState<AuthStep>('phone');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [sentCode, setSentCode] = useState<string>(''); // For demo purposes

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (!validateUzbekPhone(phone)) {
        throw new Error(t.invalidPhone);
      }

      const code = await sendVerificationCode(phone);
      setSentCode(code); // For demo purposes
      setStep('verification');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send code';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await verifyCode(phone, verificationCode);
      onAuthSuccess();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t.invalidCode;
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsLoading(true);
    setError(null);
    setVerificationCode('');

    try {
      const code = await sendVerificationCode(phone);
      setSentCode(code); // For demo purposes
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend code';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPhone(value);
    setError(null);
  };

  const isPhoneValid = validateUzbekPhone(phone);
  const operatorName = isPhoneValid ? getOperatorName(phone) : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Language Switcher */}
        <div className="flex justify-end">
          <LanguageSwitcher 
            currentLanguage={language} 
            onLanguageChange={onLanguageChange} 
          />
        </div>

        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <MessageCircle className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {t.chatApp}
            </h1>
            <p className="text-gray-600 mt-2">
              {language === 'uz' ? "Do'stlar bilan jonli muloqot qiling" : 
               language === 'ru' ? "Общайтесь с друзьями в реальном времени" :
               "Connect and chat with friends in real-time"}
            </p>
          </div>
        </div>

        {/* Features */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="space-y-1">
                <MessageCircle className="w-6 h-6 text-blue-600 mx-auto" />
                <p className="text-xs text-blue-700">{t.realTimeChat}</p>
              </div>
              <div className="space-y-1">
                <Users className="w-6 h-6 text-purple-600 mx-auto" />
                <p className="text-xs text-purple-700">{t.friendSystem}</p>
              </div>
              <div className="space-y-1">
                <Zap className="w-6 h-6 text-green-600 mx-auto" />
                <p className="text-xs text-green-700">{t.onlineStatus}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Auth Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 'phone' ? <Phone className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
              {t.welcome}
            </CardTitle>
            <CardDescription>
              {step === 'phone' 
                ? (language === 'uz' ? "Telefon raqamingiz bilan ro'yxatdan o'ting" :
                   language === 'ru' ? "Войдите с помощью номера телефона" :
                   "Sign in with your phone number")
                : (language === 'uz' ? "Telefon raqamingizga yuborilgan kodni kiriting" :
                   language === 'ru' ? "Введите код, отправленный на ваш телефон" :
                   "Enter the code sent to your phone")
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Demo Code Display */}
            {step === 'verification' && sentCode && (
              <Alert className="mb-4 bg-green-50 border-green-200">
                <Shield className="w-4 h-4" />
                <AlertDescription className="text-green-800">
                  <strong>Demo:</strong> {language === 'uz' ? 'Tasdiqlash kodi' : language === 'ru' ? 'Код подтверждения' : 'Verification code'}: <code className="font-mono font-bold">{sentCode}</code>
                </AlertDescription>
              </Alert>
            )}

            {step === 'phone' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">{t.phoneNumber}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder={language === 'uz' ? "+998 90 123 45 67" : 
                                language === 'ru' ? "+998 90 123 45 67" :
                                "+998 90 123 45 67"}
                    value={phone}
                    onChange={handlePhoneChange}
                    disabled={isLoading}
                    className={isPhoneValid ? 'border-green-300 focus:border-green-500' : ''}
                  />
                  {phone && (
                    <div className="flex items-center justify-between text-sm">
                      <span className={isPhoneValid ? 'text-green-600' : 'text-red-500'}>
                        {isPhoneValid ? formatUzbekPhone(phone) : t.invalidPhone}
                      </span>
                      {isPhoneValid && (
                        <Badge variant="secondary" className="text-xs">
                          {operatorName}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  disabled={!isPhoneValid || isLoading}
                >
                  {isLoading ? t.loading : t.sendCode}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerificationSubmit} className="space-y-4">
                <div className="text-center mb-4">
                  <p className="text-sm text-gray-600">
                    {language === 'uz' ? 'Kod yuborildi:' : 
                     language === 'ru' ? 'Код отправлен на:' : 
                     'Code sent to:'} <strong>{formatUzbekPhone(phone)}</strong>
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">{t.verificationCode}</Label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="123456"
                    value={verificationCode}
                    onChange={(e) => {
                      setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setError(null);
                    }}
                    disabled={isLoading}
                    maxLength={6}
                    className="text-center text-lg font-mono tracking-widest"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                  disabled={verificationCode.length !== 6 || isLoading}
                >
                  {isLoading ? t.loading : t.verify}
                </Button>
                <div className="text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleResendCode}
                    disabled={isLoading}
                  >
                    {t.resendCode}
                  </Button>
                </div>
                <div className="text-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStep('phone');
                      setVerificationCode('');
                      setError(null);
                    }}
                  >
                    {language === 'uz' ? 'Raqamni o\'zgartirish' : 
                     language === 'ru' ? 'Изменить номер' : 
                     'Change Number'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500">
          {language === 'uz' ? "Faqat O'zbekiston raqamlari qabul qilinadi" :
           language === 'ru' ? "Принимаются только номера Узбекистана" :
           "Only Uzbekistan phone numbers are accepted"}
        </p>
      </div>
    </div>
  );
}