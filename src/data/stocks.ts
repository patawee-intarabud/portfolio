/**
 * ตัวอย่างการอ่านข้อมูลหุ้น 2 ตัว (Static Showcase): ไม่เชื่อม API ไม่อัปเดตสด
 * ที่มา: WhaleGrowUp วันเดียวกับภาพหน้าจอใน public/assets/whalegrowup/ (ราคาปิดวันศุกร์ที่ 18 ธ.ค. 2026)
 *  - ราคา / ราคาเป้าหมายเฉลี่ย (Yahoo Finance) / EMA 200 / จำนวนสำนักวิเคราะห์: หน้ารายละเอียดหุ้นของ WhaleGrowUp
 *  - มุมบวก/ลบ: ข่าวใน WhaleGrowUp และข่าวเว็บ 7–17 ธ.ค. 2026
 *  - เป็น "ตัวอย่างวิธีคิด" เฉพาะหุ้นขนาดใหญ่ ไม่ใช่คำแนะนำการลงทุน
 * อัปเดตใหม่: แคปภาพใหม่ทั้งชุดและแก้ตัวเลขด้านล่างให้เป็นวันเดียวกัน
 */

export const SNAPSHOT_DATE = '2026-12-18';

export interface Localized {
  th: string;
  en: string;
}
export interface LocalizedList {
  th: string[];
  en: string[];
}

export interface StockSample {
  ticker: string;
  company: string;
  sector: Localized;
  price: number;
  changePct: number;
  /** ราคาเป้าหมายเฉลี่ยของนักวิเคราะห์ */
  targetPrice: number;
  /** ราคาอยู่เหนือ EMA 200 หรือไม่ (ใช้เลือกสีป้ายแนวโน้ม) */
  aboveEma200: boolean;
  trend: Localized;
  read: LocalizedList;
  bull: LocalizedList;
  bear: LocalizedList;
}

export const samples: StockSample[] = [
  {
    ticker: 'GOOG',
    company: 'Alphabet Inc.',
    sector: { th: 'บริการสื่อสาร · Search, Cloud และ AI', en: 'Communication Services · Search, Cloud & AI' },
    price: 278.61,
    changePct: 1.21,
    targetPrice: 389.2,
    aboveEma200: false,
    trend: { th: 'ใต้ EMA 200 ($313.64) · ขาลง', en: 'Below EMA 200 ($313.64) · downtrend' },
    read: {
      th: ['เป้าเฉลี่ย (จากนักวิเคราะห์ 15 คน) สูงกว่าราคาปิดราว 40% ส่วนคำแนะนำ 54 จาก 62 สำนักให้ซื้อ', 'แต่ราคายังอยู่ใต้เส้น EMA 200 แนวโน้มหลักยังเป็นขาลง'],
      en: ['The mean target (15 analysts) is about 40% above the close; separately, 54 of 62 firms rate it a buy', 'Yet the price is still below its EMA 200, so the main trend is down'],
    },
    bull: {
      th: ['Wells Fargo ปรับเป้าเป็น $375 จากความต้องการ Cloud และโครงสร้างพื้นฐาน AI', 'Gemini agent ขยายไปช่วยผู้ใช้ซื้อของและติดตามราคา เป็นช่องทางรายได้ใหม่'],
      en: ['Wells Fargo raised its target to $375 on Cloud and AI-infrastructure demand', 'The Gemini agent is moving into shopping and price tracking, a new revenue avenue'],
    },
    bear: {
      th: ['Piper Sandler มองว่า Search เสี่ยงถูก AI ดิสรัปต์ คาดรายได้ Search ปี 2570 โตเพียง 1%', 'งบลงทุน AI ที่สูงกดดันกระแสเงินสด'],
      en: ['Piper Sandler sees AI disrupting Search and expects 2027 Search revenue growth of only 1%', 'Heavy AI spending weighs on free cash flow'],
    },
  },
  {
    ticker: 'AAPL',
    company: 'Apple Inc.',
    sector: { th: 'เทคโนโลยี · อุปกรณ์และบริการ', en: 'Technology · Devices & services' },
    price: 337.76,
    changePct: 2.75,
    targetPrice: 350.33,
    aboveEma200: true,
    trend: { th: 'เหนือ EMA 200 ($315.54) · ขาขึ้น', en: 'Above EMA 200 ($315.54) · uptrend' },
    read: {
      th: ['เป้าเฉลี่ยสูงกว่าราคาปิดเพียงราว 4% แม้ภาพรวมนักวิเคราะห์ยังให้ “ซื้อ” (44 สำนัก)', 'ราคายืนเหนือเส้น EMA 200 แนวโน้มหลักยังเป็นขาขึ้น'],
      en: ['The mean target is only about 4% above the close, even though the consensus is still “buy” (44 analysts)', 'The price holds above its EMA 200, so the main trend is up'],
    },
    bull: {
      th: ['Citi ปรับเป้าเป็น $400 และ Evercore ให้เป้า $380 (14–16 ธ.ค. 2569)'],
      en: ['Citi raised its target to $400 and Evercore set $380 (14–16 Dec 2026)'],
    },
    bear: {
      th: ['มีนักวิเคราะห์ให้ขาย 6 ราย มากที่สุดในกลุ่มหุ้นเทคใหญ่ เช่น Barclays (เป้า $261)', 'มูลค่าหุ้นสูง และต้นทุนหน่วยความจำที่เพิ่มขึ้นอาจกดกำไร'],
      en: ['Six analysts, including Barclays ($261 target), rate it a sell, the most among big tech', 'A rich valuation and rising memory costs may squeeze margins'],
    },
  },
];

/** ช่องว่างถึงราคาเป้าหมาย (%) */
export const gapPct = (s: StockSample) => ((s.targetPrice - s.price) / s.price) * 100;
