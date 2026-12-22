/**
 * กันวลีที่ต้องอยู่ด้วยกันถูกตัดคนละบรรทัด (เช่น "นำทีม 7 คน", "29 พ.ย.", "Moshi Moshi")
 * เปลี่ยนแค่อักขระที่มองไม่เห็น: ช่องว่างธรรมดา → ช่องว่างไม่ตัดบรรทัด (U+00A0) และแทรกตัวเชื่อมคำ (U+2060)
 * ข้อความใน JSON ยังพิมพ์ตามปกติได้ ไม่ต้องใส่อักขระพิเศษเอง
 */
const NBSP = '\u00a0';
const WJ = '\u2060';

const TH_MONTH = '(?:ม\\.ค\\.|ก\\.พ\\.|มี\\.ค\\.|เม\\.ย\\.|พ\\.ค\\.|มิ\\.ย\\.|ก\\.ค\\.|ส\\.ค\\.|ก\\.ย\\.|ต\\.ค\\.|พ\\.ย\\.|ธ\\.ค\\.)';
const EN_MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\b';
const TH_UNIT =
  '(?:คน|บาท|ล้าน|ดอลลาร์|ตัว|ชุด|โต๊ะ|ครั้ง|วิชา|หน้า|บท|ชิ้น|ด้าน|ราย|เดือน|สัปดาห์|วัน|ชั่วโมง|ปี|นาที|รอบ|ข้อ|แผนก|แพลตฟอร์ม|สูตร|ประเทศ|กิจกรรม|ห้อง|สำนัก|จุด|น\\.)';

/** ชื่อเฉพาะหลายคำที่ไม่ควรถูกแยก */
const NAMES = ['Moshi Moshi', 'AI agent', 'AI agents', 'Claude Code', 'Google Drive', 'Google Workspace', 'Rocket Lab', 'S&P 500', 'มุม HR', 'หุ้นสหรัฐฯ ที่', '7 คน'];

/** คำประสมที่เบราว์เซอร์มักตัดกลางคำ: | คือจุดที่ต้องเชื่อมไว้ */
const COMPOUNDS = ['ทุก|เช้า', 'มหาวิทยาลัย|มหิดล', 'ไป|เวียดนาม', 'คน|ทำ|กรณี|ศึกษา', 'หุ้น|สหรัฐ', 'อัปเดต|ข้อมูล|เอง', 'นำ|ทีม', 'ชั้น|ปี|ที่', 'ลงมือ|ทำ', 'ประจำ|วัน', 'เป้า|หมาย'];

const RULES: [RegExp, string][] = [
  // "ที่" ที่นำประโยคย่อยต้องติดกับคำถัดไป ไม่ค้างโดดท้ายบรรทัด
  [/([ \u00a0])ที่(?=[ก-๙A-Za-z])/g, `$1ที่${WJ}`],
  [new RegExp(`(\\d[\\d,.]*[+%]?) (?=${TH_UNIT}|${TH_MONTH}|${EN_MONTH})`, 'g'), `$1${NBSP}`],
  [new RegExp(`(${TH_MONTH}|${EN_MONTH}) (?=\\d)`, 'g'), `$1${NBSP}`],
  [/(ปี|ปีที่|ทีม|เฟส|รวม|เพียง|ราว|[Tt]eam of|[Pp]hase) (?=\d)/g, `$1${NBSP}`],
  [/(?<![฿$\d,.])(\d[\d,.]*\+?) (?=[a-z])/g, `$1${NBSP}`],
  [/(ล้าน) (?=บาท|ดอลลาร์)/g, `$1${NBSP}`],
  [/(≥|≤) (?=\d)/g, `$1${NBSP}`],
];

export function tidy(text: string): string {
  let out = text;
  for (const name of NAMES) out = out.split(name).join(name.replace(/ /g, NBSP));
  for (const word of COMPOUNDS) out = out.split(word.replaceAll('|', '')).join(word.replaceAll('|', WJ));
  // ข้อความสั้น (ตัวเลขเด่น ป้าย) ปล่อยให้ตัดได้ ไม่งั้นล้นกรอบบนมือถือ
  if (out.length <= 24) return out;
  for (const [pattern, replacement] of RULES) out = out.replace(pattern, replacement);
  return out;
}

export function tidyDeep<T>(value: T): T {
  if (typeof value === 'string') return tidy(value) as T;
  if (Array.isArray(value)) return value.map(tidyDeep) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tidyDeep(v)])) as T;
  }
  return value;
}
