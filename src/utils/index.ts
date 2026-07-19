import type { OneRMFormula } from '@/types';

// 1RM估算公式
export function estimate1RM(weight: number, reps: number, formula: OneRMFormula = 'epley'): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;

  switch (formula) {
    case 'epley':
      return weight * (1 + reps / 30);
    case 'brzycki':
      return weight * (36 / (37 - reps));
    case 'lombardi':
      return weight * Math.pow(reps, 0.10);
    case 'average': {
      const epley = weight * (1 + reps / 30);
      const brzycki = weight * (36 / (37 - reps));
      return (epley + brzycki) / 2;
    }
    default:
      return weight * (1 + reps / 30);
  }
}

// 强度百分比对应的次数
export function repsFromPercent(percent1RM: number, formula: OneRMFormula = 'epley'): number {
  const ratio = percent1RM / 100;
  if (ratio >= 1) return 1;
  switch (formula) {
    case 'epley':
      return Math.round(30 * (ratio - 1));
    case 'brzycki':
      return Math.round(37 - 36 / ratio);
    default:
      return Math.round(30 * (ratio - 1));
  }
}

// 从百分比和1RM计算训练重量
export function weightFromPercent(percent1RM: number, oneRM: number): number {
  return Math.round((oneRM * percent1RM / 100) * 10) / 10;
}

// 训练量 = 组数 × 次数 × 重量
export function calculateVolume(sets: { reps: number; weight: number }[]): number {
  return sets.reduce((sum, s) => sum + s.reps * s.weight, 0);
}

// 相对强度（考虑RPE修正）
export function effectiveIntensity(percent1RM: number, rpe: number): number {
  // RPE 10 = 100%努力，每低1点相当于多做了1次
  const rpeAdjust = (10 - rpe) * 2.5;
  return Math.min(100, percent1RM + rpeAdjust);
}

// 训练负荷指数 = 训练量 × 平均强度
export function trainingLoadIndex(volume: number, avgIntensity: number): number {
  return Math.round(volume * avgIntensity / 100);
}

// 获取周期类型的中文名
export function blockTypeName(blockType: string): string {
  const names: Record<string, string> = {
    accumulation: '积累期',
    intensification: '强化期',
    realization: '实现期',
    deload: '减负荷期',
  };
  return names[blockType] || blockType;
}

// 获取周期类型的颜色
export function blockTypeColor(blockType: string): string {
  const colors: Record<string, string> = {
    accumulation: 'bg-blue-500',
    intensification: 'bg-orange-500',
    realization: 'bg-red-500',
    deload: 'bg-green-500',
  };
  return colors[blockType] || 'bg-gray-500';
}

// 格式化日期
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

// 生成UUID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

// 获取星期几中文名
export function dayOfWeekName(day: number): string {
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][day] || '';
}
