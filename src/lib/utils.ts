import { SHOW_PLACEHOLDERS } from '../config';

/** สร้าง URL ไปยังไฟล์ใน public/ ให้ถูกต้องเสมอภายใต้ subpath (/portfolio/) */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '');
}

/** ค่าที่ยังเป็น Placeholder เช่น "[ใส่ตัวเลขจริง]" */
export function isPlaceholder(value: unknown): boolean {
  return typeof value === 'string' && /^\s*\[.*\]\s*$/s.test(value);
}

/** ค่ามีเนื้อหาให้แสดงจริงหรือไม่ (ว่าง/Placeholder ในโหมดเว็บจริง = ไม่แสดง) */
export function isShown(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false;
  if (isPlaceholder(value)) return SHOW_PLACEHOLDERS;
  return true;
}

/** ลิงก์ที่ใช้ได้จริง: ต้องไม่ว่างและไม่ใช่ Placeholder */
export function isRealValue(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && !isPlaceholder(value);
}

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
