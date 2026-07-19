import { useState, useMemo } from 'react';
import { searchExercises, allCategories, allEquipment, categoryZh, equipmentZh, targetZh } from '@/data';
import type { Exercise } from '@/types';
import { IconSearch, IconFilter, IconClose } from '@/components/common/Icons';
import { Modal } from '@/components/common/Modal';

interface ExerciseBrowserProps {
  onSelect?: (exercise: Exercise) => void;
  selectionMode?: boolean;
}

export function ExerciseBrowser({ onSelect, selectionMode }: ExerciseBrowserProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [visibleCount, setVisibleCount] = useState(50);

  const results = useMemo(() => {
    return searchExercises(query, {
      category: selectedCategory || undefined,
      equipment: selectedEquipment || undefined,
    });
  }, [query, selectedCategory, selectedEquipment]);

  const handleSearch = (val: string) => {
    setQuery(val);
    setVisibleCount(50);
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedEquipment('');
  };

  const hasFilters = selectedCategory || selectedEquipment;

  return (
    <div className="flex flex-col h-full">
      {/* 搜索栏 */}
      <div className="p-3 shrink-0">
        <div className="relative">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="搜索动作名称或说明..."
            className="input pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilters(true)}
          className={`mt-2 flex items-center gap-2 text-xs ${hasFilters ? 'text-primary-400' : 'text-dark-400'}`}
        >
          <IconFilter size={14} />
          筛选{hasFilters && ` (${[selectedCategory && categoryZh(selectedCategory), selectedEquipment && equipmentZh(selectedEquipment)].filter(Boolean).join(' · ')})`}
        </button>
      </div>

      {/* 结果列表 */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 no-scrollbar">
        <p className="text-xs text-dark-500 mb-2">共 {results.length} 个动作</p>
        {results.slice(0, visibleCount).map((ex) => (
          <button
            key={ex.id}
            onClick={() => selectionMode ? onSelect?.(ex) : setDetailExercise(ex)}
            className="w-full text-left card mb-2 hover:border-primary-600 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-white text-sm truncate">{ex.name}</h3>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  <span className="badge-blue">{categoryZh(ex.category)}</span>
                  <span className="badge-gray">{equipmentZh(ex.equipment)}</span>
                  <span className="badge-green">{targetZh(ex.target)}</span>
                </div>
              </div>
            </div>
          </button>
        ))}
        {results.length === 0 && (
          <div className="text-center py-12 text-dark-500">
            <p className="text-sm">未找到匹配的动作</p>
          </div>
        )}
        {visibleCount < results.length && (
          <button
            onClick={() => setVisibleCount((c) => c + 50)}
            className="btn-secondary w-full mt-2"
          >
            加载更多 ({results.length - visibleCount})
          </button>
        )}
      </div>

      {/* 筛选弹窗 */}
      <Modal open={showFilters} onClose={() => setShowFilters(false)} title="筛选动作">
        <div className="space-y-4">
          <div>
            <p className="label">身体部位</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={`badge ${!selectedCategory ? 'bg-primary-600 text-white' : 'badge-gray'}`}
              >
                全部
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`badge ${selectedCategory === cat ? 'bg-primary-600 text-white' : 'badge-gray'}`}
                >
                  {categoryZh(cat)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="label">器械</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedEquipment('')}
                className={`badge ${!selectedEquipment ? 'bg-primary-600 text-white' : 'badge-gray'}`}
              >
                全部
              </button>
              {allEquipment.map((eq) => (
                <button
                  key={eq}
                  onClick={() => setSelectedEquipment(eq)}
                  className={`badge ${selectedEquipment === eq ? 'bg-primary-600 text-white' : 'badge-gray'}`}
                >
                  {equipmentZh(eq)}
                </button>
              ))}
            </div>
          </div>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost w-full text-red-400">
              清除筛选
            </button>
          )}
        </div>
      </Modal>

      {/* 详情弹窗 */}
      {detailExercise && (
        <Modal
          open={!!detailExercise}
          onClose={() => setDetailExercise(null)}
          title={detailExercise.name}
          footer={
            selectionMode && onSelect ? (
              <button
                className="btn-primary w-full"
                onClick={() => { onSelect(detailExercise); setDetailExercise(null); }}
              >
                选择此动作
              </button>
            ) : undefined
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="badge-blue">{categoryZh(detailExercise.category)}</span>
              <span className="badge-gray">{equipmentZh(detailExercise.equipment)}</span>
              <span className="badge-green">目标: {targetZh(detailExercise.target)}</span>
            </div>
            {detailExercise.muscle_group && (
              <div>
                <p className="label">主要肌群</p>
                <p className="text-sm text-dark-200">{detailExercise.muscle_group}</p>
              </div>
            )}
            {detailExercise.secondary_muscles.length > 0 && (
              <div>
                <p className="label">协同肌群</p>
                <div className="flex flex-wrap gap-1.5">
                  {detailExercise.secondary_muscles.map((m, i) => (
                    <span key={i} className="badge-gray">{m}</span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="label">动作说明</p>
              <p className="text-sm text-dark-200 leading-relaxed">{detailExercise.instructions}</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
