import type { Macrocycle, Mesocycle, TrainingDay, TrainingSession, ExportData } from '@/types';
import { blockTypeName, formatDate, calculateVolume, estimate1RM } from '@/utils';

export async function exportToPDF(
  macrocycle: Macrocycle,
  mesocycles: Mesocycle[],
  trainingDays: TrainingDay[],
  sessions: TrainingSession[]
) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF();
  let y = 20;

  // 标题
  doc.setFontSize(18);
  doc.text(macrocycle.name, 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`${macrocycle.sport} | ${formatDate(macrocycle.startDate)} - ${formatDate(macrocycle.endDate)}`, 14, y);
  y += 6;
  if (macrocycle.goal) {
    doc.text(`目标: ${macrocycle.goal}`, 14, y);
    y += 8;
  }

  // 各中周期
  for (const meso of mesocycles.filter((m) => m.macrocycleId === macrocycle.id)) {
    if (y > 250) { doc.addPage(); y = 20; }

    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text(`${meso.name} (${blockTypeName(meso.blockType)})`, 14, y);
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(`${meso.weeks}周 | ${formatDate(meso.startDate)} - ${formatDate(meso.endDate)}`, 14, y);
    y += 4;

    const mesoDays = trainingDays.filter((d) => d.mesocycleId === meso.id);
    const mesoSessions = sessions.filter((s) => s.mesocycleId === meso.id);

    for (const day of mesoDays) {
      const daySessions = mesoSessions.filter((s) => s.trainingDayId === day.id);
      const tableData: (string | number)[][] = [];

      for (const session of daySessions) {
        for (const set of session.sets) {
          tableData.push([
            set.exerciseName || '-',
            String(set.setNumber),
            `${set.weight}kg`,
            String(set.reps),
            String(set.rpe),
            set.percent1RM ? `${set.percent1RM}%` : '-',
          ]);
        }
      }

      if (tableData.length > 0) {
        autoTable(doc, {
          startY: y,
          head: [[day.name, '组', '重量', '次数', 'RPE', '%1RM']],
          body: tableData,
          theme: 'striped',
          headStyles: { fillColor: [30, 41, 59], fontSize: 8 },
          bodyStyles: { fontSize: 8 },
          margin: { left: 14, right: 14 },
        });
        y = (doc as any).lastAutoTable.finalY + 8;
      } else {
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text(`${day.name} (暂无训练数据)`, 18, y);
        y += 6;
      }
    }
    y += 4;
  }

  // 统计摘要
  if (y > 250) { doc.addPage(); y = 20; }
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text('训练统计摘要', 14, y);
  y += 4;

  const completed = sessions.filter((s) => s.status === 'completed');
  const totalVolume = completed.reduce((sum, s) => sum + calculateVolume(s.sets), 0);
  const totalSets = completed.reduce((sum, s) => sum + s.sets.length, 0);

  autoTable(doc, {
    startY: y,
    head: [['指标', '数值']],
    body: [
      ['已完成训练课', `${completed.length} 次`],
      ['总训练量', `${(totalVolume / 1000).toFixed(1)} 吨`],
      ['总组数', `${totalSets} 组`],
      ['中周期数', `${mesocycles.length}`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    margin: { left: 14, right: 14 },
  });

  doc.save(`${macrocycle.name}_训练计划.pdf`);
}

export function exportToJSON(data: ExportData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fitness_data_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
