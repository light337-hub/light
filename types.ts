export enum AppState {
  IDLE = 'IDLE',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface HistoricalEra {
  id: string;
  name: string;
  description: string;
  prompt: string;
  icon: string; // URL or emoji
  color: string;
}

export interface AnalysisResult {
  description: string;
  historicalContext: string;
}

export type ImageSource = 'upload' | 'camera';
