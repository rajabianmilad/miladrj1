export interface BMIResult {
  value: number;
  category: 'کم‌وزن' | 'نرمال' | 'اضافه وزن' | 'چاق';
  color: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

export interface UserStats {
  weight: string;
  height: string;
}
