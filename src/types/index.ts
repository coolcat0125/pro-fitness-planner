// 动作数据集类型
export interface Exercise {
  id: string;
  name: string;
  category: string;
  equipment: string;
  target: string;
  muscle_group: string;
  secondary_muscles: string[];
  instructions: string;
}

// 1RM估算公式类型
export type OneRMFormula = 'epley' | 'brzycki' | 'lombardi' | 'average';

// 周期类型
export type BlockType = 'accumulation' | 'intensification' | 'realization' | 'deload';

// 训练课状态
export type SessionStatus = 'planned' | 'completed' | 'skipped';

// ============ 周期化层级 ============

// 大周期
export interface Macrocycle {
  id: string;
  name: string;
  goal: string;
  sport: string;
  startDate: string;
  endDate: string;
  createdAt: number;
  updatedAt: number;
}

// 中周期
export interface Mesocycle {
  id: string;
  macrocycleId: string;
  name: string;
  blockType: BlockType;
  weeks: number;
  startDate: string;
  endDate: string;
  createdAt: number;
  updatedAt: number;
}

// 训练日（属于中周期）
export interface TrainingDay {
  id: string;
  mesocycleId: string;
  name: string;
  dayOfWeek: number; // 0=周日, 1=周一...
  focus: string; // 如"下肢力量"、"上肢爆发力"
  createdAt: number;
  updatedAt: number;
}

// 训练动作行
export interface ExerciseSet {
  id: string;
  exerciseId: string;      // 对应动作库ID
  exerciseName: string;    // 冗余存储，方便显示
  setNumber: number;
  reps: number;
  weight: number;          // kg
  rpe: number;             // Rate of Perceived Exertion 1-10
  restSeconds: number;
  percent1RM?: number;     // 强度百分比，可选
  notes?: string;
}

// 训练课实例（某天的实际训练）
export interface TrainingSession {
  id: string;
  trainingDayId: string;
  mesocycleId: string;
  macrocycleId: string;
  date: string;           // YYYY-MM-DD
  status: SessionStatus;
  sets: ExerciseSet[];
  completedAt?: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

// ============ 监控数据 ============

// 1RM测试记录
export interface OneRMRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  date: string;
  weight: number;
  reps: number;
  estimated1RM: number;   // 根据公式估算
  formula: OneRMFormula;
  isActual: boolean;       // true=实际测试, false=估算
  createdAt: number;
}

// 1RM记录输入（不含自动计算字段）
export type OneRMInput = Omit<OneRMRecord, 'id' | 'createdAt' | 'estimated1RM'>;

// ============ 导出/导入 ============

export interface ExportData {
  macrocycles: Macrocycle[];
  mesocycles: Mesocycle[];
  trainingDays: TrainingDay[];
  trainingSessions: TrainingSession[];
  oneRMRecords: OneRMRecord[];
  exportedAt: number;
  version: string;
}
