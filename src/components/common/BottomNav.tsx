import { useStore } from '@/stores';
import { IconPlanner, IconMonitor, IconDumbbell } from './Icons';

export function BottomNav() {
  const { activeView, setActiveView } = useStore();

  const tabs = [
    { id: 'planner' as const, label: '计划', icon: IconPlanner },
    { id: 'monitor' as const, label: '监控', icon: IconMonitor },
    { id: 'exercises' as const, label: '动作', icon: IconDumbbell },
  ];

  return (
    <nav className="shrink-0 bg-dark-800/95 backdrop-blur-lg border-t border-dark-700 safe-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`flex flex-col items-center gap-0.5 py-2 px-6 rounded-xl transition-all min-w-[64px] ${
                active ? 'text-primary-400' : 'text-dark-500'
              }`}
            >
              <Icon size={22} className={active ? 'scale-110' : ''} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
