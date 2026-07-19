import { useState, useMemo, lazy, Suspense } from 'react';
import { useStore } from '@/stores';
import { estimate1RM, formatDate, calculateVolume } from '@/utils';
import { IconPlus, IconTrash, IconTarget, IconFlame, IconDownload, IconClock } from '@/components/common/Icons';
import { Modal, ConfirmDialog } from '@/components/common/Modal';
import type { OneRMFormula, OneRMRecord } from '@/types';

const LazyLineChart = lazy(() => import('./LazyCharts').then((m) => ({ default: m.LazyLineChart })));
const LazyBarChart = lazy(() => import('./LazyCharts').then((m) => ({ default: m.LazyBarChart })));

export function MonitorView() {
  const { trainingSessions, oneRMRecords, addOneRMRecord, deleteOneRMRecord } = useStore();
  const [show1RMForm, setShow1RMForm] = useState(false);
  const [delete1RMId, setDelete1RMId] = useState<string | null>(null);
  const [form, setForm] = useState({ exerciseId: '', exerciseName: '', date: new Date().toISOString().slice(0, 10), weight: 0, reps: 1, formula: 'epley' as OneRMFormula, isActual: true });

  // 统计数据
  const stats = useMemo(() => {
    const completed = trainingSessions.filter((s) => s.status === 'completed');
    const totalVolume = completed.reduce((sum, s) => sum + calculateVolume(s.sets), 0);
    const totalSets = completed.reduce((sum, s) => sum + s.sets.length, 0);
    const last30Days = completed.filter((s) => {
      const d = new Date(s.date).getTime();
      return d > Date.now() - 30 * 86400000;
    }).length;
    const best1RMs = oneRMRecords
      .reduce((acc, r) => {
        if (!acc[r.exerciseId] || r.estimated1RM > acc[r.exerciseId].estimated1RM) {
          acc[r.exerciseId] = r;
        }
        return acc;
      }, {} as Record<string, OneRMRecord>);
    return { totalVolume, totalSets, completedCount: completed.length, last30Days, best1RMs: Object.values(best1RMs) };
  }, [trainingSessions, oneRMRecords]);

  // 负荷趋势（最近7次训练）
  const loadTrend = useMemo(() => {
    const completed = trainingSessions
      .filter((s) => s.status === 'completed')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7);
    return completed.map((s) => ({
      date: formatDate(s.date),
      volume: calculateVolume(s.sets),
      sets: s.sets.length,
    }));
  }, [trainingSessions]);

  // 1RM趋势（每个动作的进展）
  const oneRMTrend = useMemo(() => {
    const byExercise: Record<string, OneRMRecord[]> = {};
    oneRMRecords.forEach((r) => {
      if (!byExercise[r.exerciseName]) byExercise[r.exerciseName] = [];
      byExercise[r.exerciseName].push(r);
    });
    return Object.entries(byExercise)
      .map(([name, records]) => ({
        name,
        records: records.sort((a, b) => a.createdAt - b.createdAt).map((r) => ({
          date: formatDate(r.date),
          value: r.estimated1RM,
        })),
      }))
      .sort((a, b) => b.records.length - a.records.length)
      .slice(0, 5);
  }, [oneRMRecords]);

  const handleAdd1RM = async () => {
    if (!form.exerciseName || form.weight <= 0) return;
    await addOneRMRecord(form);
    setForm({ exerciseId: '', exerciseName: '', date: new Date().toISOString().slice(0, 10), weight: 0, reps: 1, formula: 'epley', isActual: true });
    setShow1RMForm(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 shrink-0 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">训练监控</h1>
          <p className="text-xs text-dark-400">跟踪训练负荷与力量进展</p>
        </div>
        <button onClick={() => setShow1RMForm(true)} className="btn-primary !px-3 !py-2 text-xs">
          <IconPlus size={16} /> 1RM
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 no-scrollbar space-y-4">
        {/* 统计卡片 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="card">
            <div className="flex items-center gap-2 mb-1">
              <IconFlame size={16} className="text-orange-400" />
              <span className="text-xs text-dark-400">总训练量</span>
            </div>
            <p className="text-xl font-bold text-white">{(stats.totalVolume / 1000).toFixed(1)}<span className="text-sm text-dark-400 ml-0.5">吨</span></p>
          </div>
          <div className="card">
            <div className="flex items-center gap-2 mb-1">
              <IconClock size={16} className="text-blue-400" />
              <span className="text-xs text-dark-400">近30天</span>
            </div>
            <p className="text-xl font-bold text-white">{stats.last30Days}<span className="text-sm text-dark-400 ml-0.5">次</span></p>
          </div>
          <div className="card">
            <div className="flex items-center gap-2 mb-1">
              <IconTarget size={16} className="text-green-400" />
              <span className="text-xs text-dark-400">已完成训练</span>
            </div>
            <p className="text-xl font-bold text-white">{stats.completedCount}<span className="text-sm text-dark-400 ml-0.5">次</span></p>
          </div>
          <div className="card">
            <div className="flex items-center gap-2 mb-1">
              <IconDownload size={16} className="text-purple-400" />
              <span className="text-xs text-dark-400">总组数</span>
            </div>
            <p className="text-xl font-bold text-white">{stats.totalSets}<span className="text-sm text-dark-400 ml-0.5">组</span></p>
          </div>
        </div>

        {/* 负荷趋势 */}
        {loadTrend.length > 0 && (
          <div className="card">
            <h3 className="text-sm font-semibold text-white mb-3">训练量趋势</h3>
            <Suspense fallback={<div className="h-48 flex items-center justify-center text-dark-500 text-xs">加载图表...</div>}>
              <LazyLineChart data={loadTrend} />
            </Suspense>
          </div>
        )}

        {/* 1RM记录 */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-3">1RM 记录</h3>
          {stats.best1RMs.length === 0 ? (
            <div className="text-center py-8 text-dark-500">
              <IconTarget size={36} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">还没有1RM记录</p>
              <p className="text-xs mt-1">完成训练或手动添加</p>
            </div>
          ) : (
            stats.best1RMs.map((r) => {
              const trend = oneRMTrend.find((t) => t.name === r.exerciseName);
              return (
                <div key={r.id} className="card mb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-white text-sm">{r.exerciseName}</p>
                      <p className="text-xs text-dark-400 mt-0.5">
                        {r.isActual ? '实际测试' : '估算'} · {formatDate(r.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary-400">{r.estimated1RM}<span className="text-xs text-dark-400 ml-0.5">kg</span></p>
                      <button onClick={() => setDelete1RMId(r.id)} className="text-dark-600 hover:text-red-400 mt-1">
                        <IconTrash size={12} />
                      </button>
                    </div>
                  </div>
                  {trend && trend.records.length > 1 && (
                    <div className="mt-2">
                      <Suspense fallback={<div className="h-24 flex items-center justify-center text-dark-500 text-xs">加载...</div>}>
                        <LazyBarChart data={trend.records} />
                      </Suspense>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 1RM表单 */}
      <Modal open={show1RMForm} onClose={() => setShow1RMForm(false)} title="添加1RM记录"
        footer={<button className="btn-primary w-full" onClick={handleAdd1RM}>添加</button>}>
        <div className="space-y-3">
          <div>
            <p className="label">动作名称</p>
            <input className="input" value={form.exerciseName} onChange={(e) => setForm({ ...form, exerciseName: e.target.value, exerciseId: e.target.value })} placeholder="如: 深蹲、卧推、硬拉" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="label">重量(kg)</p>
              <input type="number" className="input" value={form.weight || ''} onChange={(e) => setForm({ ...form, weight: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <p className="label">次数</p>
              <input type="number" min={1} className="input" value={form.reps} onChange={(e) => setForm({ ...form, reps: parseInt(e.target.value) || 1 })} />
            </div>
          </div>
          <div>
            <p className="label">估算公式</p>
            <select className="input" value={form.formula} onChange={(e) => setForm({ ...form, formula: e.target.value as OneRMFormula })}>
              <option value="epley">Epley公式</option>
              <option value="brzycki">Brzycki公式</option>
              <option value="lombardi">Lombardi公式</option>
              <option value="average">平均值</option>
            </select>
            {form.weight > 0 && form.reps > 0 && (
              <p className="text-xs text-primary-400 mt-2">
                估算1RM: <span className="font-bold">{estimate1RM(form.weight, form.reps, form.formula).toFixed(1)} kg</span>
              </p>
            )}
          </div>
          <div>
            <p className="label">日期</p>
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setForm({ ...form, isActual: true })} className={`flex-1 badge ${form.isActual ? 'bg-primary-600 text-white' : 'badge-gray'}`}>实际测试</button>
            <button onClick={() => setForm({ ...form, isActual: false })} className={`flex-1 badge ${!form.isActual ? 'bg-primary-600 text-white' : 'badge-gray'}`}>估算值</button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!delete1RMId}
        title="删除1RM记录"
        message="确定删除此1RM记录吗？"
        onConfirm={async () => { if (delete1RMId) await deleteOneRMRecord(delete1RMId); setDelete1RMId(null); }}
        onCancel={() => setDelete1RMId(null)}
      />
    </div>
  );
}
