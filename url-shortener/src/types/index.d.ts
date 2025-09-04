// src/types/index.d.ts
export interface ClickData {
  timestamp: string;
  source: string;
  location: string;
}

export interface Link {
  longUrl: string;
  shortCode: string;
  createdAt: string;
  expiryDate: string;
  clicks: ClickData[];
}

export interface ShortenFormInput {
  longUrl: string;
  validityMinutes: number | '';
  customCode: string;
}