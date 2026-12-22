/**
 * ค่าตั้งต้นของทั้งเว็บ: แก้ที่ไฟล์นี้ไฟล์เดียว
 * ช่องที่ขึ้นต้นด้วย "[" และจบด้วย "]" คือ Placeholder
 *  - ตอน `npm run dev` จะแสดงเป็นป้ายสีเหลืองให้เห็นว่าต้องเติม
 *  - ตอน build ขึ้นเว็บจริง ช่องเหล่านั้นจะถูกซ่อนอัตโนมัติ (ไม่หลุดขึ้นเว็บ)
 */

/** แสดง Placeholder บนหน้าเว็บหรือไม่: ค่าเริ่มต้น = แสดงเฉพาะตอน dev */
export const SHOW_PLACEHOLDERS = import.meta.env.DEV;

export const PROFILE = {
  nameTh: 'ปฐวี อินทรบุตร',
  nicknameTh: 'ออโต้',
  /** ชื่อ-นามสกุลภาษาอังกฤษ: ใส่ตัวสะกดตามพาสปอร์ต/Transcript */
  nameEn: 'Patawee Intarabud',
  /** ใช้บนโลโก้แถบเมนู: เปลี่ยนการสะกดได้ที่นี่ */
  logoName: 'Patawee I.',
  monogram: 'PI',
  /** GPA สะสม: ยืนยันกับ Transcript แล้ว (ใส่ '' เพื่อซ่อน) */
  gpa: '3.79',
};

export const CONTACT = {
  email: 'autopatawee012@gmail.com',
};

/** ไฟล์ใน public/ (อ้างอิงผ่าน asset() เสมอ ห้ามขึ้นต้นด้วย "/") */
export const FILES = {
  resumeTh: 'assets/resume-th.pdf',
  resumeEn: 'assets/resume-en.pdf',
  /** ลองโหลดตามลำดับ: ไม่มีไฟล์ใดเลย = แสดง Monogram */
  profileImages: ['assets/profile.jpg', 'assets/profile.webp'],
  /** ภาพหน้าจอ WhaleGrowUp แยกตามฟีเจอร์ (แคปทั้งชุดวันเดียวกัน: ราคาปิด 18 ธ.ค. 2026) */
  whalegrowupScreens: {
    indices: 'assets/whalegrowup/overview.jpg',
    ema: 'assets/whalegrowup/index-chart.jpg',
    sr: 'assets/whalegrowup/sr-levels.jpg',
    gap: 'assets/whalegrowup/analyst-target.jpg',
    calendar: 'assets/whalegrowup/calendar.jpg',
  },
};

/** Hero Video: วางไฟล์ public/assets/hero-bg.mp4 (แนะนำ < 8 MB, 10–15 วินาที, ไม่มีเสียง) แล้วเปลี่ยนเป็น true */
export const ENABLE_HERO_VIDEO = false;
export const HERO_VIDEO_SRC = 'assets/hero-bg.mp4';

/** URL เว็บ WhaleGrowUp สาธารณะ: ว่างไว้ = ซ่อนปุ่ม "เปิดเว็บจริง" */
export const WHALEGROWUP_URL = '';
