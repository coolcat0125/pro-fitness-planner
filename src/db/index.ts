import Dexie, { Table } from 'dexie';
import type {
  Macrocycle,
  Mesocycle,
  TrainingDay,
  TrainingSession,
  OneRMRecord,
} from '@/types';

export class FitnessDatabase extends Dexie {
  macrocycles!: Table<Macrocycle, string>;
  mesocycles!: Table<Mesocycle, string>;
  trainingDays!: Table<TrainingDay, string>;
  trainingSessions!: Table<TrainingSession, string>;
  oneRMRecords!: Table<OneRMRecord, string>;

  constructor() {
    super('FitnessPlannerDB');
    this.version(1).stores({
      macrocycles: 'id, name, startDate, endDate',
      mesocycles: 'id, macrocycleId, name, blockType, startDate',
      trainingDays: 'id, mesocycleId, dayOfWeek',
      trainingSessions: 'id, trainingDayId, mesocycleId, macrocycleId, date, status',
      oneRMRecords: 'id, exerciseId, date, createdAt',
    });
  }
}

export const db = new FitnessDatabase();
