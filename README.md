# 施工项目安全管理系统 - 项目交接文档

## 📋 项目概述

| 项目名称 | 施工项目安全管理数据统计系统 |
|---------|---------------------------|
| 技术栈 | Next.js 16 + React 19 + TypeScript + Tailwind CSS |
| UI框架 | shadcn/ui |
| 当前版本 | v1.0 |

---

## 🌐 访问地址

```
https://b7dc4101-ffe6-4ef1-b013-e4c1176f334a.dev.coze.site
```

---

## 📁 项目结构

```
src/
├── app/                          # Next.js 页面目录
│   ├── api/                      # API 接口
│   │   └── classify-hazard/      # AI 分类接口
│   ├── layout.tsx                # 全局布局
│   └── page.tsx                  # 主页面
│
├── components/                   # 组件目录
│   └── safety/                   # 安全管理组件
│       ├── DailyCheckForm.tsx    # 每日检查表单
│       ├── DailyCheckStats.tsx   # 每日检查统计
│       ├── HazardForm.tsx        # 隐患表单
│       ├── HazardTable.tsx       # 隐患表格
│       ├── CheckForm.tsx         # 检查表单
│       ├── CheckTable.tsx        # 检查表格
│       ├── TrainingForm.tsx      # 培训表单
│       ├── TrainingTable.tsx     # 培训表格
│       ├── SpecialWorkerForm.tsx # 特种作业人员表单
│       ├── SpecialWorkerTable.tsx# 特种作业人员表格
│       ├── SafetyCharts.tsx      # 数据图表
│       └── StatsCards.tsx        # 统计卡片
│
├── contexts/                     # 状态管理
│   └── SafetyContext.tsx         # 安全数据上下文
│
├── types/                        # 类型定义
│   └── safety.ts                 # 安全管理类型
│
└── data/                         # 模拟数据
    └── mockData.ts               # 示例数据
```

---

## 🔧 开发环境配置

### 环境要求
- Node.js >= 18
- pnpm >= 9.0

### 安装依赖
```bash
pnpm install
```

### 启动开发服务
```bash
pnpm dev
```

### 构建生产版本
```bash
pnpm build
```

---

## 📦 功能模块

### 已完成功能
| 模块 | 功能 | 状态 |
|------|------|------|
| 每日检查 | AI智能分类安全隐患 | ✅ |
| 安全隐患 | 增删改查、状态管理 | ✅ |
| 安全检查 | 日常/专项/定期/验收检查 | ✅ |
| 安全培训 | 培训记录管理 | ✅ |
| 特种作业人员 | 人员证书管理 | ✅ |
| 数据可视化 | 图表统计展示 | ✅ |

### 待开发功能
| 模块 | 功能 | 优先级 |
|------|------|--------|
| 数据持久化 | 云端数据库存储 | 高 |
| 用户登录 | 账号权限管理 | 高 |
| 数据导出 | Excel/PDF导出 | 中 |
| 照片上传 | 隐患现场拍照 | 中 |
| 消息提醒 | 证书到期提醒 | 低 |

---

## 🛠️ 技术要点

### 状态管理
使用 React Context + Hooks 管理全局状态，数据流：
```
SafetyProvider → useSafety() → 组件
```

### AI 分类接口
调用 LLM API 进行智能分类，位于：
```
src/app/api/classify-hazard/route.ts
```

### 数据类型定义
所有类型定义在：
```
src/types/safety.ts
```

---

## 📝 开发指南

### 添加新模块
1. 在 `src/types/safety.ts` 添加类型定义
2. 在 `src/data/mockData.ts` 添加模拟数据
3. 在 `src/components/safety/` 创建表单和表格组件
4. 在 `src/contexts/SafetyContext.tsx` 添加状态管理
5. 在 `src/app/page.tsx` 集成新模块

### 修改项目名称
编辑文件：`src/data/mockData.ts`
```typescript
export const projects: Project[] = [
  {
    id: '1',
    name: '你的项目名称',
    location: '项目地址',
    // ...
  },
];
```

### 添加新的特种作业类型
编辑文件：`src/types/safety.ts`
```typescript
export type SpecialWorkType = 
  | '电工作业' 
  | '新类型'  // 添加新类型
  | ...;
```

---

## 🚀 部署说明

### Vercel 部署
1. 将代码上传到 GitHub
2. 在 Vercel 导入项目
3. 点击 Deploy

### 环境变量
如需 AI 分类功能，配置：
```
COZE_API_KEY=your_api_key
```

---

## 📞 技术支持

如有问题，可参考：
- Next.js 文档：https://nextjs.org/docs
- shadcn/ui 文档：https://ui.shadcn.com
- Tailwind CSS 文档：https://tailwindcss.com/docs

---

## 📜 更新日志

### v1.0 (当前版本)
- 初始化项目
- 实现安全隐患、检查、培训管理
- 实现特种作业人员管理
- 实现 AI 智能分类功能
- 实现数据可视化图表
