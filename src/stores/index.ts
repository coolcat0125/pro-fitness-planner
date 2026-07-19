import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Macrocycle, Mesocycle, TrainingDay, TrainingSession, OneRMRecord, ExerciseSet, OneRMInput } from '@/types';
import { db } from '@/db';
import { generateId, estimate1RM } from '@/utils';

interface AppState {
  // 导航
  activeView: 'planner' | 'monitor' | 'exercises';
  setActiveView: (view: 'planner' | 'monitor' | 'exercises') => void;

  // 选中的实体
  selectedMacrocycleId: string | null;
  selectedMesocycleId: string | null;
  setSelectedMacrocycle: (id: string | null) => void;
  setSelectedMesocycle: (id: string | null) => void;

  // 数据缓存（从Dexie加载）
  macrocycles: Macrocycle[];
  mesocycles: Mesocycle[];
  trainingDays: TrainingDay[];
  trainingSessions: TrainingSession[];
  oneRMRecords: OneRMRecord[];

  // 加载
  loadAll: () => Promise<void>;

  // 大周期
  addMacrocycle: (data: Omit<Macrocycle, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMacrocycle: (id: string, data: Partial<Macrocycle>) => Promise<void>;
  deleteMacrocycle: (id: string) => Promise<void>;

  // 中周期
  addMesocycle: (data: Omit<Mesocycle, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMesocycle: (id: string, data: Partial<Mesocycle>) => Promise<void>;
  deleteMesocycle: (id: string) => Promise<void>;

  // 训练日
  addTrainingDay: (data: Omit<TrainingDay, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTrainingDay: (id: string, data: Partial<TrainingDay>) => Promise<void>;
  deleteTrainingDay: (id: string) => Promise<void>;

  // 训练课
  addTrainingSession: (data: Omit<TrainingSession, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTrainingSession: (id: string, data: Partial<TrainingSession>) => Promise<void>;
  deleteTrainingSession: (id: string) => Promise<void>;
  completeTrainingSession: (id: string, sets: ExerciseSet[], notes?: string) => Promise<void>;

  // 1RM记录
  addOneRMRecord: (data: OneRMInput) => Promise<void>;
  deleteOneRMRecord: (id: string) => Promise<void>;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeView: 'planner',
      setActiveView: (view) => set({ activeView: view }),

      selectedMacrocycleId: null,
      selectedMesocycleId: null,
      setSelectedMacrocycle: (id) => set({ selectedMacrocycleId: id, selectedMesocycleId: null }),
      setSelectedMesocycle: (id) => set({ selectedMesocycleId: id }),

      macrocycles: [],
      mesocycles: [],
      trainingDays: [],
      trainingSessions: [],
      oneRMRecords: [],

      loadAll: async () => {
        const [macrocycles, mesocycles, trainingDays, trainingSessions, oneRMRecords] = await Promise.all([
          db.macrocycles.toArray(),
          db.mesocycles.toArray(),
          db.trainingDays.toArray(),
          db.trainingSessions.toArray(),
          db.oneRMRecords.toArray(),
        ]);
        set({ macrocycles, mesocycles, trainingDays, trainingSessions, oneRMRecords });
      },

      addMacrocycle: async (data) => {
        const now = Date.now();
        const item: Macrocycle = { ...data, id: generateId(), createdAt: now, updatedAt: now };
        await db.macrocycles.add(item);
        set((s) => ({ macrocycles: [...s.macrocycles, item] }));
      },

      updateMacrocycle: async (id, data) => {
        const updated = { ...data, updatedAt: Date.now() };
        await db.macrocycles.update(id, updated);
        set((s) => ({ macrocycles: s.macrocycles.map((m) => (m.id === id ? { ...m, ...updated } : m)) }));
      },

      deleteMacrocycle: async (id) => {
        await db.transaction('rw', db.macrocycles, db.mesocycles, db.trainingDays, db.trainingSessions, async () => {
          const mesos = await db.mesocycles.where('macrocycleId').equals(id).toArray();
          const mesoIds = mesos.map((m) => m.id);
          const days = await db.trainingDays.where('mesocycleId').anyOf(mesoIds).toArray();
          const dayIds = days.map((d) => d.id);
          await db.trainingSessions.where('trainingDayId').anyOf(dayIds).delete();
          await db.trainingDays.where('mesocycleId').anyOf(mesoIds).delete();
          await db.mesocycles.where('macrocycleId').equals(id).delete();
          await db.macrocycles.delete(id);
        });
        set((s) => ({
          macrocycles: s.macrocycles.filter((m) => m.id !== id),
          mesocycles: s.mesocycles.filter((m) => m.macrocycleId !== id),
          selectedMacrocycleId: s.selectedMacrocycleId === id ? null : s.selectedMacrocycleId,
        }));
      },

      addMesocycle: async (data) => {
        const now = Date.now();
        const item: Mesocycle = { ...data, id: generateId(), createdAt: now, updatedAt: now };
        await db.mesocycles.add(item);
        set((s) => ({ mesocycles: [...s.mesocycles, item] }));
      },

      updateMesocycle: async (id, data) => {
        const updated = { ...data, updatedAt: Date.now() };
        await db.mesocycles.update(id, updated);
        set((s) => ({ mesocycles: s.mesocycles.map((m) => (m.id === id ? { ...m, ...updated } : m)) }));
      },

      deleteMesocycle: async (id) => {
        await db.transaction('rw', db.mesocycles, db.trainingDays, db.trainingSessions, async () => {
          const days = await db.trainingDays.where('mesocycleId').equals(id).toArray();
          const dayIds = days.map((d) => d.id);
          await db.trainingSessions.where('trainingDayId').anyOf(dayIds).delete();
          await db.trainingDays.where('mesocycleId').equals(id).delete();
          await db.mesocycles.delete(id);
        });
        set((s) => ({
          mesocycles: s.mesocycles.filter((m) => m.id !== id),
          trainingDays: s.trainingDays.filter((d) => d.mesocycleId !== id),
          selectedMesocycleId: s.selectedMesocycleId === id ? null : s.selectedMesocycleId,
        }));
      },

      addTrainingDay: async (data) => {
        const now = Date.now();
        const item: TrainingDay = { ...data, id: generateId(), createdAt: now, updatedAt: now };
        await db.trainingDays.add(item);
        set((s) => ({ trainingDays: [...s.trainingDays, item] }));
      },

      updateTrainingDay: async (id, data) => {
        const updated = { ...data, updatedAt: Date.now() };
        await db.trainingDays.update(id, updated);
        set((s) => ({ trainingDays: s.trainingDays.map((d) => (d.id === id ? { ...d, ...updated } : d)) }));
      },

      deleteTrainingDay: async (id) => {
        await db.transaction('rw', db.trainingDays, db.trainingSessions, async () => {
          await db.trainingSessions.where('trainingDayId').equals(id).delete();
          await db.trainingDays.delete(id);
        });
        set((s) => ({ trainingDays: s.trainingDays.filter((d) => d.id !== id) }));
      },

      addTrainingSession: async (data) => {
        const now = Date.now();
        const item: TrainingSession = { ...data, id: generateId(), createdAt: now, updatedAt: now };
        await db.trainingSessions.add(item);
        set((s) => ({ trainingSessions: [...s.trainingSessions, item] }));
      },

      updateTrainingSession: async (id, data) => {
        const updated = { ...data, updatedAt: Date.now() };
        await db.trainingSessions.update(id, updated);
        set((s) => ({ trainingSessions: s.trainingSessions.map((sess) => (sess.id === id ? { ...sess, ...updated } : sess)) }));
      },

      deleteTrainingSession: async (id) => {
        await db.trainingSessions.delete(id);
        set((s) => ({ trainingSessions: s.trainingSessions.filter((sess) => sess.id !== id) }));
      },

      completeTrainingSession: async (id, sets, notes) => {
        const updated = {
          sets,
          status: 'completed' as const,
          completedAt: Date.now(),
          notes,
          updatedAt: Date.now(),
        };
        await db.trainingSessions.update(id, updated);
        set((s) => ({
          trainingSessions: s.trainingSessions.map((sess) => (sess.id === id ? { ...sess, ...updated } : sess)),
        }));
      },

      addOneRMRecord: async (data) => {
        const estimated1RM = estimate1RM(data.weight, data.reps, data.formula);
        const item: OneRMRecord = { ...data, estimated1RM, id: generateId(), createdAt: Date.now() };
        await db.oneRMRecords.add(item);
        set((s) => ({ oneRMRecords: [...s.oneRMRecords, item] }));
      },

      deleteOneRMRecord: async (id) => {
        await db.oneRMRecords.delete(id);
        set((s) => ({ oneRMRecords: s.oneRMRecords.filter((r) => r.id !== id) }));
      },
    }),
    {
      name: 'fitness-planner-state',
      partialize: (state) => ({
        activeView: state.activeView,
        selectedMacrocycleId: state.selectedMacrocycleId,
        selectedMesocycleId: state.selectedMesocycleId,
      }),
    }
  )
);
