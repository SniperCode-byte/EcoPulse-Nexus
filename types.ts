export interface SensorData {
  id: string;
  location: string; // New field for location tracking
  timestamp: string; // Date + Time
  temperature: number; // Celsius
  humidity: number; // %
  soilPh: number;
  co2Level: number; // ppm
  biodiversityIndex: number; // 0-100
}

export enum UnitStatus {
  ACTIVE = 'Active',
  CHARGING = 'Charging',
  MAINTENANCE = 'Maintenance',
  IDLE = 'Idle'
}

export interface RestorationUnit {
  id: string;
  name: string;
  type: 'Seeder' | 'Watering' | 'Monitor' | 'Pollinator';
  status: UnitStatus;
  batteryLevel: number;
  location: { x: number; y: number }; // Relative coordinates for map
  currentTask?: string;
}

export interface EcoHabit {
  id: string;
  title: string;
  impact: number; // Score points
  completed: boolean;
  category: 'Energy' | 'Water' | 'Waste' | 'Nature';
}

export interface CommunityPost {
  id: string;
  user: string;
  action: string;
  scoreDelta: number;
  timeAgo: string;
}

export interface AiReport {
  predictionText: string;
  suggestedActions: string[];
  regenerationScore: number;
}

export interface LocationAnalysis {
  region: string;
  challenges: string[];
  nativeSpecies: string[];
  strategy: string;
}