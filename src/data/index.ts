import exerciseData from '@/data/exercises.json';
import type { Exercise } from '@/types';

const exercises = exerciseData as Exercise[];

// 构建搜索索引
export const exerciseList: Exercise[] = exercises;

// 按类别分组
export const exercisesByCategory: Record<string, Exercise[]> = exercises.reduce((acc, ex) => {
  if (!acc[ex.category]) acc[ex.category] = [];
  acc[ex.category].push(ex);
  return acc;
}, {} as Record<string, Exercise[]>);

// 按器械分组
export const exercisesByEquipment: Record<string, Exercise[]> = exercises.reduce((acc, ex) => {
  if (!acc[ex.equipment]) acc[ex.equipment] = [];
  acc[ex.equipment].push(ex);
  return acc;
}, {} as Record<string, Exercise[]>);

// 按目标肌肉分组
export const exercisesByTarget: Record<string, Exercise[]> = exercises.reduce((acc, ex) => {
  if (!acc[ex.target]) acc[ex.target] = [];
  acc[ex.target].push(ex);
  return acc;
}, {} as Record<string, Exercise[]>);

// 获取所有唯一类别
export const allCategories = Object.keys(exercisesByCategory).sort();
export const allEquipment = Object.keys(exercisesByEquipment).sort();
export const allTargets = Object.keys(exercisesByTarget).sort();

// 类别中文映射
const categoryZhMap: Record<string, string> = {
  'upper arms': '上臂',
  'upper legs': '大腿',
  'back': '背部',
  'waist': '腰部',
  'chest': '胸部',
  'shoulders': '肩部',
  'lower legs': '小腿',
  'lower arms': '前臂',
  'cardio': '有氧',
  'neck': '颈部',
};

export function categoryZh(category: string): string {
  return categoryZhMap[category] || category;
}

// 器械中文映射
const equipmentZhMap: Record<string, string> = {
  'body weight': '自重',
  'dumbbell': '哑铃',
  'cable': '绳索',
  'barbell': '杠铃',
  'leverage machine': '综合训练机',
  'band': '弹力带',
  'smith machine': '史密斯机',
  'kettlebell': '壶铃',
  'weighted': '负重',
  'stability ball': '瑞士球',
  'e/z barbell': 'EZ杠铃',
  'other': '其他',
};

export function equipmentZh(equipment: string): string {
  return equipmentZhMap[equipment] || equipment;
}

// 搜索动作
export function searchExercises(query: string, filters?: { category?: string; equipment?: string; target?: string }): Exercise[] {
  const q = query.toLowerCase().trim();
  return exercises.filter((ex) => {
    if (q && !ex.name.toLowerCase().includes(q) && !ex.instructions.includes(q)) return false;
    if (filters?.category && ex.category !== filters.category) return false;
    if (filters?.equipment && ex.equipment !== filters.equipment) return false;
    if (filters?.target && ex.target !== filters.target) return false;
    return true;
  });
}

// 根据ID获取动作
export function getExerciseById(id: string): Exercise | undefined {
  return exercises.find((ex) => ex.id === id);
}

// 目标肌肉中文映射
const targetZhMap: Record<string, string> = {
  'abs': '腹肌',
  'biceps': '肱二头肌',
  'triceps': '肱三头肌',
  'forearms': '前臂',
  'glutes': '臀肌',
  'quadriceps': '股四头肌',
  'hamstrings': '腘绳肌',
  'calves': '小腿',
  'shoulders': '肩部',
  'delts': '三角肌',
  'pectorals': '胸肌',
  'lats': '背阔肌',
  'traps': '斜方肌',
  'lower back': '下背部',
  'upper back': '上背部',
  'adductors': '内收肌',
  'abductors': '外展肌',
};

export function targetZh(target: string): string {
  return targetZhMap[target] || target;
}
