-- Create bookings table
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    booking_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    guests_count INTEGER NOT NULL,
    special_requests TEXT,
    status TEXT NOT NULL DEFAULT 'Booked' CHECK (status IN ('Booked', 'Arrived', 'No-show', 'Cancelled'))
);

-- Insert 5 sample rows
INSERT INTO bookings (customer_name, customer_phone, booking_date, time_slot, guests_count, special_requests, status)
VALUES
    ('สมชาย รักดี', '0812345678', '2026-06-25', '09:00 - 10:30', 2, 'ขอที่นั่งริมหน้าต่าง', 'Booked'),
    ('วิภาดา ใจเย็น', '0898765432', '2026-06-25', '10:30 - 12:00', 4, 'ขอเก้าอี้เด็ก 1 ตัว', 'Booked'),
    ('ณัฐวุฒิ สายลม', '0855551234', '2026-06-26', '13:00 - 14:30', 1, NULL, 'Cancelled'),
    ('มาริสา ทองคำ', '0822223333', '2026-06-26', '16:00 - 17:30', 6, 'จะมาจัดฉลองวันเกิด', 'Booked'),
    ('กิตติพงษ์ เจริญ', '0833334444', '2026-06-26', '14:30 - 16:00', 2, NULL, 'Arrived');
