import { useState } from 'react';
import { useStore } from '@/stores';
import type { Macrocycle, Mesocycle, TrainingDay, ExerciseSet, TrainingSession } from '@/types';
import { blockTypeName, blockTypeColor, formatDate, dayOfWeekName, generateId, estimate1RM } from '@/utils';
import { getExerciseById, categoryZh, equipmentZh, targetZh } from '@/data';
import { IconPlus, IconTrash, IconChevronRight, IconArrowLeft, IconCheck, IconDumbbell, IconTarget } from '@/components/common/Icons';
import { Modal, ConfirmDialog } from '@/components/common/Modal';
import { ExerciseBrowser } from '@/components/exercise/ExerciseBrowser';
import type { Exercise } from '@/types';

export function PlannerView() {
  const { macrocycles, selectedMacrocycleId, setSelectedMacrocycle } = useStore();
  const selectedMacro = macrocycles.find((m) => m.id === selectedMacrocycleId);

  if (!selectedMacro) {
    return <MacrocycleList />;
  }
  return <MacrocycleDetail macrocycle={selectedMacro} onBack={() => setSelectedMacrocycle(null)} />;
}

// ============ 大周期列表 ============
function MacrocycleList() {
  const { macrocycles, addMacrocycle, deleteMacrocycle } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ name: '', goal: '', sport: '力量训练', startDate: today, endDate: today });

  const handleAdd = async () => {
    if (!form.name || !form.startDate || !form.endDate) return;
    await addMacrocycle(form);
    setForm({ name: '', goal: '', sport: '力量训练', startDate: today, endDate: today });
    setShowForm(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 shrink-0">
        <h1 className="text-xl font-bold text-white mb-1">大周期</h1>
        <p className="text-xs text-dark-400">规划你的训练大周期</p>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4 no-scrollbar">
        {macrocycles.length === 0 ? (
          <div className="text-center py-16 text-dark-500">
            <IconDumbbell size={48} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm mb-3">还没有大周期计划</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">
              <IconPlus size={18} /> 创建第一个大周期
            </button>
          </div>
        ) : (
          <>
            {macrocycles.map((m) => (
              <div key={m.id} className="card mb-3 cursor-pointer" onClick={() => useStore.getState().setSelectedMacrocycle(m.id)}>
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate">{m.name}</h3>
                    <p className="text-xs text-dark-400 mt-0.5">{m.sport} · {formatDate(m.startDate)} - {formatDate(m.endDate)}</p>
                    {m.goal && <p className="text-xs text-dark-500 mt-1 truncate">{m.goal}</p>}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteId(m.id); }}
                      className="p-2 text-dark-500 hover:text-red-400"
                    >
                      <IconTrash size={16} />
                    </button>
                    <IconChevronRight size={20} className="text-dark-600" />
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => setShowForm(true)} className="btn-secondary w-full mt-2">
              <IconPlus size={18} /> 新建大周期
            </button>
          </>
        )}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="新建大周期"
        footer={<button className="btn-primary w-full" onClick={handleAdd}>创建</button>}>
        <div className="space-y-3">
          <div>
            <p className="label">名称</p>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如: 2026赛季备赛" />
          </div>
          <div>
            <p className="label">运动项目</p>
            <select className="input" value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })}>
              <option value="力量训练">力量训练</option>
              <option value="爆发力训练">爆发力训练</option>
              <option value="力量+爆发力">力量+爆发力</option>
              <option value="举重">举重</option>
              <option value="田径">田径</option>
            </select>
          </div>
          <div>
            <p className="label">目标</p>
            <textarea className="input min-h-[80px]" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} placeholder="如: 深蹲破PR 180kg" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="label">开始日期</p>
              <input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <p className="label">结束日期</p>
              <input type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="删除大周期"
        message="将删除此大周期及其所有中周期和训练数据，此操作不可撤销。"
        onConfirm={async () => { if (deleteId) await deleteMacrocycle(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ============ 大周期详情 ============
function MacrocycleDetail({ macrocycle, onBack }: { macrocycle: Macrocycle; onBack: () => void }) {
  const { mesocycles, trainingSessions, addMesocycle, deleteMesocycle } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ name: '', blockType: 'accumulation' as const, weeks: 4, startDate: today, endDate: today });
  const [selectedMeso, setSelectedMeso] = useState<string | null>(null);

  const macroMesos = mesocycles.filter((m) => m.macrocycleId === macrocycle.id);
  const selectedMesoData = macroMesos.find((m) => m.id === selectedMeso);

  const handleAdd = async () => {
    if (!form.name || !form.startDate) return;
    const endDate = form.endDate || new Date(new Date(form.startDate).getTime() + form.weeks * 7 * 86400000).toISOString().slice(0, 10);
    await addMesocycle({ ...form, macrocycleId: macrocycle.id, endDate });
    setForm({ name: '', blockType: 'accumulation', weeks: 4, startDate: today, endDate: today });
    setShowForm(false);
  };

  if (selectedMesoData) {
    return <MesocycleDetail mesocycle={selectedMesoData} macrocycle={macrocycle} onBack={() => setSelectedMeso(null)} />;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 shrink-0">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-dark-400 mb-2">
          <IconArrowLeft size={16} /> 返回
        </button>
        <h1 className="text-xl font-bold text-white">{macrocycle.name}</h1>
        <p className="text-xs text-dark-400 mt-1">{macrocycle.sport} · {formatDate(macrocycle.startDate)} - {formatDate(macrocycle.endDate)}</p>
        {macrocycle.goal && <p className="text-xs text-primary-300 mt-1">目标: {macrocycle.goal}</p>}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 no-scrollbar">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-dark-300">中周期</h2>
          <button onClick={() => setShowForm(true)} className="text-primary-400 text-xs flex items-center gap-1">
            <IconPlus size={14} /> 添加
          </button>
        </div>
        {macroMesos.length === 0 ? (
          <div className="text-center py-12 text-dark-500">
            <p className="text-sm mb-3">还没有中周期</p>
            <button onClick={() => setShowForm(true)} className="btn-secondary">
              <IconPlus size={16} /> 创建中周期
            </button>
          </div>
        ) : (
          macroMesos.map((m) => {
            const mesoSessions = trainingSessions.filter((s) => s.mesocycleId === m.id);
            const completed = mesoSessions.filter((s) => s.status === 'completed').length;
            return (
              <div key={m.id} className="card mb-2 cursor-pointer" onClick={() => setSelectedMeso(m.id)}>
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2.5 h-2.5 rounded-full ${blockTypeColor(m.blockType)}`} />
                      <h3 className="font-medium text-white text-sm truncate">{m.name}</h3>
                    </div>
                    <p className="text-xs text-dark-400">
                      {blockTypeName(m.blockType)} · {m.weeks}周 · {formatDate(m.startDate)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="badge-gray">{completed}/{mesoSessions.length} 完成</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={(e) => { e.stopPropagation(); setDeleteId(m.id); }} className="p-2 text-dark-500 hover:text-red-400">
                      <IconTrash size={16} />
                    </button>
                    <IconChevronRight size={20} className="text-dark-600" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="新建中周期"
        footer={<button className="btn-primary w-full" onClick={handleAdd}>创建</button>}>
        <div className="space-y-3">
          <div>
            <p className="label">名称</p>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如: 积累期1" />
          </div>
          <div>
            <p className="label">周期类型</p>
            <select className="input" value={form.blockType} onChange={(e) => setForm({ ...form, blockType: e.target.value as any })}>
              <option value="accumulation">积累期 (高训练量、低强度)</option>
              <option value="intensification">强化期 (中训练量、高强度)</option>
              <option value="realization">实现期 (低训练量、峰值强度)</option>
              <option value="deload">减负荷期 (恢复)</option>
            </select>
          </div>
          <div>
            <p className="label">周数</p>
            <input type="number" min={1} max={16} className="input" value={form.weeks} onChange={(e) => setForm({ ...form, weeks: parseInt(e.target.value) || 4 })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="label">开始日期</p>
              <input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <p className="label">结束日期（可选）</p>
              <input type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="删除中周期"
        message="将删除此中周期及其所有训练日和训练课数据。"
        onConfirm={async () => { if (deleteId) await deleteMesocycle(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ============ 中周期详情 ============
function MesocycleDetail({ mesocycle, macrocycle, onBack }: { mesocycle: Mesocycle; macrocycle: Macrocycle; onBack: () => void }) {
  const { trainingDays, trainingSessions, addTrainingDay, updateTrainingDay, deleteTrainingDay, addTrainingSession, updateTrainingSession, deleteTrainingSession } = useStore();
  const [showDayForm, setShowDayForm] = useState(false);
  const [deleteDayId, setDeleteDayId] = useState<string | null>(null);
  const [editingDay, setEditingDay] = useState<TrainingDay | null>(null);
  const [dayForm, setDayForm] = useState({ name: '', dayOfWeek: 1, focus: '' });
  const [sessionDetail, setSessionDetail] = useState<TrainingSession | null>(null);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<{ sessionId: string; setIndex: number } | null>(null);

  const mesoDays = trainingDays.filter((d) => d.mesocycleId === mesocycle.id);
  const mesoSessions = trainingSessions.filter((s) => s.mesocycleId === mesocycle.id);

  const handleAddDay = async () => {
    if (!dayForm.name) return;
    await addTrainingDay({ ...dayForm, mesocycleId: mesocycle.id });
    setDayForm({ name: '', dayOfWeek: 1, focus: '' });
    setShowDayForm(false);
  };

  const handleCreateSession = async (dayId: string, date: string) => {
    await addTrainingSession({
      trainingDayId: dayId,
      mesocycleId: mesocycle.id,
      macrocycleId: macrocycle.id,
      date,
      status: 'planned',
      sets: [],
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 shrink-0">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-dark-400 mb-2">
          <IconArrowLeft size={16} /> 返回
        </button>
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${blockTypeColor(mesocycle.blockType)}`} />
          <h1 className="text-xl font-bold text-white">{mesocycle.name}</h1>
        </div>
        <p className="text-xs text-dark-400 mt-1">
          {blockTypeName(mesocycle.blockType)} · {mesocycle.weeks}周 · {formatDate(mesocycle.startDate)}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 no-scrollbar">
        {/* 训练日 */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-dark-300">训练日</h2>
          <button onClick={() => setShowDayForm(true)} className="text-primary-400 text-xs flex items-center gap-1">
            <IconPlus size={14} /> 添加训练日
          </button>
        </div>

        {mesoDays.length === 0 ? (
          <div className="text-center py-8 text-dark-500">
            <p className="text-sm mb-2">还没有训练日</p>
            <button onClick={() => setShowDayForm(true)} className="btn-secondary">
              <IconPlus size={16} /> 创建训练日
            </button>
          </div>
        ) : (
          mesoDays.map((day) => {
            const daySessions = mesoSessions.filter((s) => s.trainingDayId === day.id);
            return (
              <div key={day.id} className="card mb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-white text-sm">{day.name}</h3>
                    <p className="text-xs text-dark-400">{dayOfWeekName(day.dayOfWeek)} · {day.focus || '通用'}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditingDay(day); setDayForm({ name: day.name, dayOfWeek: day.dayOfWeek, focus: day.focus }); setShowDayForm(true); }}
                      className="p-1.5 text-dark-500 hover:text-primary-400 text-xs">编辑</button>
                    <button onClick={() => setDeleteDayId(day.id)} className="p-1.5 text-dark-500 hover:text-red-400">
                      <IconTrash size={14} />
                    </button>
                  </div>
                </div>
                {/* 训练课 */}
                <div className="space-y-1.5">
                  {daySessions.length === 0 ? (
                    <button
                      onClick={() => handleCreateSession(day.id, mesocycle.startDate)}
                      className="text-xs text-primary-400 flex items-center gap-1 py-1"
                    >
                      <IconPlus size={12} /> 生成训练课
                    </button>
                  ) : (
                    daySessions.map((session) => (
                      <button
                        key={session.id}
                        onClick={() => setSessionDetail(session)}
                        className="w-full flex items-center justify-between bg-dark-900/50 rounded-lg px-3 py-2 text-left hover:bg-dark-900"
                      >
                        <span className="text-xs text-dark-200">{formatDate(session.date)}</span>
                        <div className="flex items-center gap-2">
                          {session.status === 'completed' && <IconCheck size={14} className="text-green-400" />}
                          <span className={`badge ${session.status === 'completed' ? 'badge-green' : session.status === 'skipped' ? 'badge-gray' : 'badge-blue'}`}>
                            {session.status === 'completed' ? '已完成' : session.status === 'skipped' ? '跳过' : `${session.sets.length}组`}
                          </span>
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteTrainingSession(session.id); }}
                            className="text-dark-600 hover:text-red-400"
                          >
                            <IconTrash size={12} />
                          </button>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 训练日表单 */}
      <Modal open={showDayForm} onClose={() => { setShowDayForm(false); setEditingDay(null); }}
        title={editingDay ? '编辑训练日' : '新建训练日'}
        footer={
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => { setShowDayForm(false); setEditingDay(null); }}>取消</button>
            <button className="btn-primary flex-1" onClick={async () => {
              if (editingDay) { await updateTrainingDay(editingDay.id, dayForm); }
              else { await handleAddDay(); }
              setShowDayForm(false); setEditingDay(null);
            }}>{editingDay ? '保存' : '创建'}</button>
          </div>
        }>
        <div className="space-y-3">
          <div>
            <p className="label">名称</p>
            <input className="input" value={dayForm.name} onChange={(e) => setDayForm({ ...dayForm, name: e.target.value })} placeholder="如: 下肢力量日" />
          </div>
          <div>
            <p className="label">星期</p>
            <select className="input" value={dayForm.dayOfWeek} onChange={(e) => setDayForm({ ...dayForm, dayOfWeek: parseInt(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => <option key={d} value={d}>{dayOfWeekName(d)}</option>)}
            </select>
          </div>
          <div>
            <p className="label">训练重点</p>
            <input className="input" value={dayForm.focus} onChange={(e) => setDayForm({ ...dayForm, focus: e.target.value })} placeholder="如: 下肢力量、上肢爆发力" />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteDayId}
        title="删除训练日"
        message="将删除此训练日及其所有训练课。"
        onConfirm={async () => { if (deleteDayId) await deleteTrainingDay(deleteDayId); setDeleteDayId(null); }}
        onCancel={() => setDeleteDayId(null)}
      />

      {/* 训练课详情 */}
      {sessionDetail && (
        <SessionDetail
          session={sessionDetail}
          onClose={() => setSessionDetail(null)}
          onPickExercise={(setIndex) => { setPickerTarget({ sessionId: sessionDetail.id, setIndex }); setShowExercisePicker(true); }}
        />
      )}

      {/* 动作选择器 */}
      <Modal open={showExercisePicker} onClose={() => setShowExercisePicker(false)} title="选择动作">
        <ExerciseBrowser selectionMode onSelect={(ex: Exercise) => {
          if (pickerTarget) {
            const session = useStore.getState().trainingSessions.find((s) => s.id === pickerTarget.sessionId);
            if (session) {
              const newSets = [...session.sets];
              if (pickerTarget.setIndex < newSets.length) {
                newSets[pickerTarget.setIndex] = { ...newSets[pickerTarget.setIndex], exerciseId: ex.id, exerciseName: ex.name };
              }
              updateTrainingSession(session.id, { sets: newSets });
            }
          }
          setShowExercisePicker(false);
        }} />
      </Modal>
    </div>
  );
}

// ============ 训练课详情 ============
function SessionDetail({ session, onClose, onPickExercise }: {
  session: TrainingSession;
  onClose: () => void;
  onPickExercise: (setIndex: number) => void;
}) {
  const { updateTrainingSession, completeTrainingSession, oneRMRecords } = useStore();
  const [sets, setSets] = useState<ExerciseSet[]>(session.sets);
  const [notes, setNotes] = useState(session.notes || '');

  const updateSet = (index: number, field: keyof ExerciseSet, value: any) => {
    const newSets = [...sets];
    newSets[index] = { ...newSets[index], [field]: value };
    if (field === 'weight' || field === 'reps') {
      const set = newSets[index];
      const latest1RM = oneRMRecords
        .filter((r) => r.exerciseId === set.exerciseId)
        .sort((a, b) => b.createdAt - a.createdAt)[0];
      if (latest1RM && latest1RM.estimated1RM > 0 && set.weight > 0) {
        newSets[index].percent1RM = Math.round((set.weight / latest1RM.estimated1RM) * 100);
      }
    }
    setSets(newSets);
  };

  const addSet = () => {
    setSets([...sets, {
      id: generateId(),
      exerciseId: '',
      exerciseName: '',
      setNumber: sets.length + 1,
      reps: 8,
      weight: 0,
      rpe: 7,
      restSeconds: 180,
    }]);
  };

  const removeSet = (index: number) => {
    setSets(sets.filter((_, i) => i !== index).map((s, i) => ({ ...s, setNumber: i + 1 })));
  };

  const handleSave = async () => {
    await updateTrainingSession(session.id, { sets, notes });
    onClose();
  };

  const handleComplete = async () => {
    await completeTrainingSession(session.id, sets, notes);
    // 自动添加1RM记录（如果做了单次极限）
    for (const set of sets) {
      if (set.reps <= 3 && set.weight > 0 && set.exerciseId) {
        const est1RM = estimate1RM(set.weight, set.reps, 'epley');
        const existing = oneRMRecords.filter((r) => r.exerciseId === set.exerciseId);
        const prevBest = existing.sort((a, b) => b.estimated1RM - a.estimated1RM)[0];
        if (!prevBest || est1RM > prevBest.estimated1RM) {
          await useStore.getState().addOneRMRecord({
            exerciseId: set.exerciseId,
            exerciseName: set.exerciseName,
            date: session.date,
            weight: set.weight,
            reps: set.reps,
            formula: 'epley',
            isActual: set.reps === 1,
          });
        }
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-dark-900 flex flex-col">
      <div className="safe-top" />
      <div className="flex items-center justify-between p-4 border-b border-dark-700 shrink-0">
        <button onClick={onClose} className="text-dark-400">
          <IconArrowLeft size={20} />
        </button>
        <h2 className="text-base font-semibold text-white">{formatDate(session.date)} 训练课</h2>
        <div className="w-5" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
        {sets.length === 0 ? (
          <div className="text-center py-8 text-dark-500">
            <IconDumbbell size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm mb-3">还没有训练动作</p>
          </div>
        ) : (
          sets.map((set, i) => {
            const ex = set.exerciseId ? getExerciseById(set.exerciseId) : null;
            return (
              <div key={set.id} className="card mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-dark-400">第 {set.setNumber} 组</span>
                  <button onClick={() => removeSet(i)} className="text-dark-500 hover:text-red-400">
                    <IconTrash size={14} />
                  </button>
                </div>
                <button onClick={() => onPickExercise(i)} className="w-full text-left mb-3">
                  {set.exerciseName ? (
                    <div className="bg-dark-900/50 rounded-lg px-3 py-2">
                      <p className="text-sm font-medium text-white">{set.exerciseName}</p>
                      {ex && <p className="text-xs text-dark-400">{categoryZh(ex.category)} · {equipmentZh(ex.equipment)} · {targetZh(ex.target)}</p>}
                    </div>
                  ) : (
                    <div className="border border-dashed border-dark-600 rounded-lg px-3 py-2.5 text-center text-dark-500 text-sm">
                      <IconPlus size={14} className="inline mr-1" /> 选择动作
                    </div>
                  )}
                </button>
                {set.exerciseId && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="label">重量(kg)</p>
                      <input type="number" className="input" value={set.weight || ''} onChange={(e) => updateSet(i, 'weight', parseFloat(e.target.value) || 0)} />
                    </div>
                    <div>
                      <p className="label">次数</p>
                      <input type="number" className="input" value={set.reps || ''} onChange={(e) => updateSet(i, 'reps', parseInt(e.target.value) || 0)} />
                    </div>
                    <div>
                      <p className="label">RPE(1-10)</p>
                      <input type="number" min={1} max={10} className="input" value={set.rpe} onChange={(e) => updateSet(i, 'rpe', parseInt(e.target.value) || 7)} />
                    </div>
                    <div>
                      <p className="label">休息(秒)</p>
                      <input type="number" className="input" value={set.restSeconds} onChange={(e) => updateSet(i, 'restSeconds', parseInt(e.target.value) || 0)} />
                    </div>
                    {set.percent1RM && (
                      <div className="col-span-2">
                        <span className="badge-blue">强度: {set.percent1RM}% 1RM</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <button onClick={addSet} className="btn-secondary w-full mb-4">
          <IconPlus size={16} /> 添加组
        </button>

        <div>
          <p className="label">训练备注</p>
          <textarea className="input min-h-[60px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="记录训练感受..." />
        </div>
      </div>

      <div className="p-4 border-t border-dark-700 safe-bottom shrink-0">
        <div className="flex gap-3">
          <button className="btn-secondary flex-1" onClick={handleSave}>保存</button>
          <button className="btn-primary flex-1" onClick={handleComplete}>
            <IconCheck size={18} /> 完成训练
          </button>
        </div>
      </div>
    </div>
  );
}
