import { useEffect, useState } from 'react';
import { useStore } from '@/stores';
import { BottomNav } from '@/components/common/BottomNav';
import { PlannerView } from '@/components/planner/PlannerView';
import { MonitorView } from '@/components/monitor/MonitorView';
import { ExerciseBrowser } from '@/components/exercise/ExerciseBrowser';

export default function App() {
  const { activeView, loadAll } = useStore();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadAll().then(() => setLoaded(true));
  }, [loadAll]);

  if (!loaded) {
    return (
      <div className="h-screen flex items-center justify-center bg-dark-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-dark-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-dark-900 max-w-md mx-auto">
      <main className="flex-1 overflow-hidden">
        {activeView === 'planner' && <PlannerView />}
        {activeView === 'monitor' && <MonitorView />}
        {activeView === 'exercises' && <ExerciseBrowser />}
      </main>
      <BottomNav />
    </div>
  );
}
