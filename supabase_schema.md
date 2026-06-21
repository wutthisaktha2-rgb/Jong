# โครงสร้างฐานข้อมูล (Database Design) สำหรับ Supabase

อ้างอิงจากเอกสาร SRS สำหรับ "ระบบรับจองโต๊ะร้านกาแฟ" เพื่อนำไปใช้งานกับฐานข้อมูล Supabase (PostgreSQL)

## ชื่อตาราง: `bookings`
ตารางนี้จะใช้สำหรับเก็บข้อมูลการจองโต๊ะทั้งหมดของลูกค้า

## โครงสร้างคอลัมน์ (Table Schema)

| Column Name | Type (Supabase) | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | Primary Key, Default: `uuid_generate_v4()` | รหัสอ้างอิงการจอง (Unique ID) |
| `created_at` | `timestampz` | Default: `now()` | วันที่และเวลาที่ทำการบันทึกข้อมูลเข้าระบบ |
| `customer_name` | `text` | Not Null | ชื่อของผู้จอง |
| `customer_phone` | `text` | Not Null | เบอร์โทรศัพท์ของผู้จอง |
| `booking_date` | `date` | Not Null | วันที่ต้องการเข้ามาใช้บริการ |
| `time_slot` | `text` | Not Null | รอบเวลาที่จอง เช่น '09:00 - 10:30' |
| `guests_count` | `integer` | Not Null | จำนวนคนที่เข้ามารับบริการ |
| `special_requests`| `text` | Nullable | หมายเหตุหรือความต้องการพิเศษ |
| `status` | `text` | Not Null, Default: `'Booked'` | สถานะคิว: Booked, Arrived, No-show, Cancelled |

*(หมายเหตุ: สำหรับคอลัมน์ `status` สามารถตั้งเป็นประเภท `Enum` ใน PostgreSQL หรือใช้เป็น `text` ร่วมกับ Check Constraint ได้เพื่อความยืดหยุ่น)*

---

## ข้อมูลตัวอย่าง (Sample Data) 5 แถว

| customer_name | customer_phone | booking_date | time_slot | guests_count | special_requests | status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| สมชาย รักดี | 0812345678 | 2026-06-25 | 09:00 - 10:30 | 2 | ขอที่นั่งริมหน้าต่าง | Booked |
| วิภาดา ใจเย็น | 0898765432 | 2026-06-25 | 10:30 - 12:00 | 4 | ขอเก้าอี้เด็ก 1 ตัว | Booked |
| ณัฐวุฒิ สายลม | 0855551234 | 2026-06-26 | 13:00 - 14:30 | 1 | - | Cancelled |
| มาริสา ทองคำ | 0822223333 | 2026-06-26 | 16:00 - 17:30 | 6 | จะมาจัดฉลองวันเกิด | Booked |
| กิตติพงษ์ เจริญ | 0833334444 | 2026-06-26 | 14:30 - 16:00 | 2 | - | Arrived |

---

## คำแนะนำในการทำงานร่วมกับหน้าเว็บ (Read/Write Data)

### ฝั่งลูกค้า (Customer UI - การเขียนข้อมูล)
1. **การสร้างการจอง (Insert):** เมื่อลูกค้ากด "ยืนยันการจองโต๊ะ" ให้ใช้ Supabase JS Client คำสั่ง `supabase.from('bookings').insert([...])`
2. **Row Level Security (RLS):** เนื่องจากลูกค้าไม่ได้ล็อกอิน (Guest Checkout) ควรตั้งค่า RLS Policy ของตาราง `bookings` ให้ระดับ **Anonymous (anon)** สามารถ **INSERT** ข้อมูลได้อย่างเดียว แต่ห้าม SELECT, UPDATE, หรือ DELETE ข้อมูลของคนอื่น เพื่อป้องกันข้อมูลลูกค้ารั่วไหล

### ฝั่งพนักงาน (Admin UI - การอ่านและจัดการข้อมูล)
1. **ระบบ Authentication:** พนักงานควรต้องล็อกอินเข้าสู่ระบบ (Supabase Auth) เพื่อให้ได้สิทธิ์ Role เป็น **Authenticated** 
2. **การตั้งค่า RLS:** อนุญาตให้ Role **Authenticated** สามารถ **SELECT, UPDATE** ข้อมูลในตาราง `bookings` ได้ทั้งหมด
3. **การดึงข้อมูล (Select):** ควรใช้คำสั่ง `.select('*').eq('booking_date', 'YYYY-MM-DD')` เพื่อดึงข้อมูลการจองเฉพาะวันปัจจุบันมาแสดงผลในหน้า Dashboard
4. **อัปเดตสถานะ (Update):** เมื่อลูกค้ามาถึง พนักงานสามารถใช้คำสั่ง `.update({ status: 'Arrived' }).eq('id', bookingId)` เพื่ออัปเดตสถานะได้ทันที
5. **Realtime Updates:** แนะนำให้เปิดใช้งาน **Supabase Realtime** บนตาราง `bookings` เพื่อให้หน้าจอ Dashboard ของพนักงานเด้งคิวจองใหม่ๆ เข้ามาแบบสดๆ (Real-time) โดยไม่ต้องกด Refresh หน้าเว็บ
