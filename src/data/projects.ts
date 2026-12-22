/**
 * โครงสร้างผลงาน (ข้อมูลที่ไม่ขึ้นกับภาษา)
 * ข้อความ 2 ภาษาของแต่ละผลงานอยู่ใน src/i18n/th.json และ en.json ใต้ "projectItems.<id>"
 *
 * เพิ่มผลงานใหม่:
 *  1) เพิ่ม object ในอาร์เรย์ด้านล่าง (id ไม่ซ้ำ)
 *  2) เพิ่มข้อความใน th.json และ en.json ใต้ projectItems ด้วย id เดียวกัน
 *  3) (ถ้ามีรูป) วางไฟล์ใน public/assets/projects/<id>/ แล้วใส่ path ใน coverImage / gallery
 */

export type CategoryId = 'business' | 'investment' | 'esg' | 'ai';
export type Status = 'done' | 'inProgress';

export interface Project {
  id: string;
  category: CategoryId;
  status: Status;
  /** ผลงานเด่น: ติดป้ายและแสดงก่อน */
  featured?: boolean;
  /** ใช้เรียงลำดับ/แสดงปี (YYYY-MM) ว่างได้ */
  date?: string;
  /** เครื่องมือ/เทคโนโลยี (ชื่อเฉพาะ ไม่ต้องแปล) */
  tools: string[];
  /** ป้ายกรอบแนวคิด สำหรับหัวการ์ดแบบ Mini Dashboard */
  frameworks: string[];
  /** path ใน public/ เช่น 'assets/projects/csr-ounirak/kpi.jpg' */
  coverImage?: string;
  /** ส่วนของรูปปกที่ให้เห็นบนการ์ด (รูปแนวตั้งใช้ 'top') */
  coverPosition?: 'top' | 'center';
  /** รูปปกเป็นอินโฟกราฟิกที่มีหัวข้อและตัวเลขในภาพแล้ว (ทำใน Canva): แสดงเต็มภาพ ไม่ครอบตัด ไม่วางตัวเลขทับ */
  coverInfographic?: boolean;
  gallery?: string[];
}

export const categoryOrder: CategoryId[] = ['business', 'investment', 'esg', 'ai'];

const img = (id: string, ...files: string[]) => files.map((f) => `assets/projects/${id}/${f}`);

/** ลำดับการแสดงในแท็บ "ทั้งหมด" */
export const projects: Project[] = [
  {
    id: 'whalegrowup',
    category: 'investment',
    featured: true,
    status: 'inProgress',
    date: '2026-10',
    tools: ['Claude Code', 'HTML/CSS/JavaScript', 'PowerShell', 'TradingView Data', 'Yahoo Finance', 'SEC EDGAR'],
    frameworks: ['EMA Trend', 'Support / Resistance', 'Target Price Gap'],
    coverImage: 'assets/whalegrowup/overview.jpg',
    gallery: [
      'assets/whalegrowup/overview.jpg',
      'assets/whalegrowup/index-chart.jpg',
      'assets/whalegrowup/sr-levels.jpg',
      'assets/whalegrowup/analyst-target.jpg',
      'assets/whalegrowup/calendar.jpg',
    ],
  },
  {
    id: 'skill-suite',
    category: 'ai',
    featured: true,
    status: 'inProgress',
    date: '2026-10',
    tools: ['Claude Code', 'Gemini', 'Antigravity', 'NotebookLM', 'Google Workspace'],
    frameworks: ['SOP Design', 'Prompt Design', 'Quality Check'],
    coverImage: 'assets/projects/skill-suite/cover-info.jpg',
    coverInfographic: true,
    gallery: img('skill-suite', 'cover-info.jpg', 'agents.jpg', 'skill-md.jpg'),
  },
  {
    id: 'moshi-moshi',
    category: 'business',
    featured: true,
    status: 'done',
    date: '2026-12',
    tools: ['Canva', 'Claude AI', 'Gemini', 'Microsoft Word'],
    frameworks: ['PESTEL', 'Five Forces', 'Market Attractiveness Matrix', 'Penetration Pricing', 'Price Escalation', 'KPI'],
    coverImage: 'assets/projects/moshi-moshi/market-matrix.jpg',
    gallery: img('moshi-moshi', 'company.jpg', 'market-matrix.jpg', 'marketing-mix.jpg', 'launch-plan.jpg'),
  },
  {
    id: 'csr-ounirak',
    category: 'esg',
    featured: true,
    status: 'done',
    date: '2026-11',
    tools: ['4G LTE Router', 'Quantitative & Qualitative Evaluation'],
    frameworks: ['Needs Assessment', 'Sponsorship', 'Impact Evaluation', 'CSR'],
    coverImage: 'assets/projects/csr-ounirak/cover-info.jpg',
    coverInfographic: true,
    gallery: img('csr-ounirak', 'cover-info.jpg', 'kpi.jpg', 'environment.jpg', 'resources.jpg', 'timeline.jpg'),
  },
  {
    id: 'news-pipeline',
    category: 'investment',
    status: 'inProgress',
    date: '2026-10',
    tools: ['Gemini', 'Claude Code', 'Google Drive', 'Markdown'],
    frameworks: ['SEC Filings', 'Investor Relations', 'Macro'],
    coverImage: 'assets/projects/news-pipeline/cover-info.jpg',
    coverInfographic: true,
    gallery: img('news-pipeline', 'cover-info.jpg', 'daily-files.jpg', 'sample-news.jpg'),
  },
  {
    id: 'exam-coach',
    category: 'ai',
    status: 'done',
    date: '2026-12',
    tools: ['Claude (Artifacts)', 'HTML/CSS/JavaScript', 'Gemini'],
    frameworks: ['User-centered Design', 'Learning Analytics', 'Feedback Loop'],
    coverImage: 'assets/projects/exam-coach/cover-info.jpg',
    coverInfographic: true,
    gallery: img('exam-coach', 'cover-info.jpg', 'flow.jpg', 'dashboard.jpg', 'quiz.jpg', 'result.jpg', 'notes.jpg'),
  },
  {
    id: 'rklb-ethics',
    category: 'esg',
    status: 'done',
    date: '2026-11',
    tools: ['SEC 10-K / 10-Q / 8-K', 'Form 4', 'Video Presentation'],
    frameworks: ['4Ps', 'Carroll’s CSR Pyramid', 'ESG', 'Shared Value'],
    coverImage: 'assets/projects/rklb-ethics/cover.jpg',
    gallery: img('rklb-ethics', 'cover.jpg', 'financials.jpg', 'recommendations.jpg'),
  },
  {
    id: 'prolife-logistics',
    category: 'business',
    status: 'done',
    date: '2026-09',
    tools: ['Canva', 'Claude AI', 'Gemini', 'Microsoft Word'],
    frameworks: ['Logistics', 'Supply Chain Management', 'Distribution Planning'],
    coverImage: 'assets/projects/prolife-logistics/cover-bottles.jpg',
    gallery: img('prolife-logistics', 'cover-bottles.jpg', 'products.jpg', 'framework.jpg', 'blockchain.jpg'),
  },
  {
    id: 'ai-training',
    category: 'ai',
    status: 'done',
    date: '2026-04',
    tools: ['Claude AI', 'Perplexity AI', 'Gemini', 'NotebookLM', 'Canva'],
    frameworks: ['Structured Prompting', 'Hallucination Check', 'Training Design'],
    coverImage: 'assets/projects/ai-training/cover.jpg',
    gallery: img('ai-training', 'cover.jpg', 'handbook-cover.jpg', 'rctf-example.jpg', 'claude-example.jpg', 'kpi.jpg'),
  },
  {
    id: 'betagro',
    category: 'business',
    status: 'inProgress',
    date: '2027-01',
    tools: [],
    frameworks: ['Agribusiness', 'Case Strategy'],
    coverImage: 'assets/projects/betagro/poster.jpg',
    coverPosition: 'top',
    gallery: img('betagro', 'poster.jpg'),
  },
];
