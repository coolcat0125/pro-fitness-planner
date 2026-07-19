# 专业健身计划工具 (Pro Fitness Planner)

面向专业运动员的周期化训练规划与监控PWA应用，支持iPhone本地离线使用。

## 功能特性

### 三大核心视图

- **计划** — 周期化层级规划：大周期 → 中周期 → 训练日 → 训练课
  - 4种周期类型：积累期、强化期、实现期、减负荷期
  - 训练课支持多组动作配置（重量、次数、RPE、休息时间）
  - 自动计算强度百分比（%1RM）

- **监控** — 训练负荷追踪与力量进展分析
  - 总训练量（吨）、完成次数、总组数统计
  - 1RM趋势图表（Recharts懒加载）
  - 多公式1RM估算：Epley、Brzycki、Lombardi、平均值
  - 完成训练时自动检测并记录PR

- **动作** — 1,324个动作的搜索浏览
  - 数据来源：[exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)
  - 按身体部位、器械、目标肌肉筛选
  - 全中文动作说明
  - 毫秒级搜索响应

### PWA特性

- 完全离线运行，无需网络
- 添加到iPhone主屏幕，如原生App体验
- 数据本地存储（IndexedDB），隐私安全
- Service Worker预缓存应用资源

## 技术栈

| 技术 | 用途 |
|------|------|
| React 18 + TypeScript | 前端框架 |
| Vite 5 | 构建工具 |
| vite-plugin-pwa | PWA支持 |
| Zustand | 状态管理 |
| Dexie.js (IndexedDB) | 本地数据存储 |
| Tailwind CSS | 移动优先样式 |
| Recharts | 数据可视化（懒加载） |
| jsPDF | PDF导出（懒加载） |

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 在iPhone上使用

1. 用Safari打开应用URL
2. 点击分享按钮
3. 选择"添加到主屏幕"
4. 从主屏幕启动，享受原生App体验

## 数据来源

动作数据集来自 [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)，包含1,324个健身动作的完整元数据和6种语言说明（已精简为中文版本，体积从17MB降至704KB）。

## 许可证

MIT License
