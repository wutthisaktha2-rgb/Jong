const SUPABASE_URL = "https://rtyrbvzfxfnawdjezwks.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0eXJidnpmeGZuYXdkamV6d2tzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDYxMjcsImV4cCI6MjA5NzU4MjEyN30.CFxjW-0x9J9WuWdH4YlRsB4orV_ukMe6XvA1Jwa-m90";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', async () => {
    fetchBookings();
});

async function fetchBookings() {
    const loadingMsg = document.getElementById('loadingMsg');
    const table = document.getElementById('bookingsTable');
    const tbody = document.getElementById('bookingsBody');
    
    try {
        const { data, error } = await supabaseClient
            .from('bookings')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error(error);
            loadingMsg.innerHTML = `<span style="color:red;">โหลดข้อมูลไม่สำเร็จ: ${error.message}</span>`;
            return;
        }

        if (data.length === 0) {
            loadingMsg.innerText = "ยังไม่มีรายการจองโต๊ะในระบบ";
            return;
        }

        loadingMsg.style.display = 'none';
        table.style.display = 'table';
        tbody.innerHTML = '';

        data.forEach(booking => {
            const tr = document.createElement('tr');
            
            // Status styling
            let statusClass = 'status-booked';
            if (booking.status === 'Arrived') statusClass = 'status-arrived';
            if (booking.status === 'Cancelled' || booking.status === 'No-show') statusClass = 'status-cancelled';

            tr.innerHTML = `
                <td>${booking.booking_date}</td>
                <td>${booking.time_slot}</td>
                <td>${booking.customer_name}</td>
                <td>${booking.customer_phone}</td>
                <td>${booking.guests_count} ท่าน</td>
                <td>${booking.special_requests || '-'}</td>
                <td><span class="status-badge ${statusClass}">${booking.status}</span></td>
                <td>
                    ${booking.status === 'Booked' ? `
                        <button class="action-btn btn-checkin" onclick="updateStatus('${booking.id}', 'Arrived')">ลูกค้ามาถึงแล้ว</button>
                        <button class="action-btn btn-cancel" onclick="updateStatus('${booking.id}', 'Cancelled')">ยกเลิกคิว</button>
                    ` : '-'}
                </td>
            `;
            tbody.appendChild(tr);
        });

    } catch (err) {
        console.error(err);
        loadingMsg.innerHTML = `<span style="color:red;">เกิดข้อผิดพลาดในการเชื่อมต่อ</span>`;
    }
}

// อัปเดตสถานะ (ต้องปลดล็อก RLS ให้ UPDATE ได้ หรือทำ policy ก่อนถึงจะใช้ได้สมบูรณ์)
async function updateStatus(id, newStatus) {
    if (!confirm(`ยืนยันการเปลี่ยนสถานะเป็น ${newStatus} หรือไม่?`)) return;

    const { error } = await supabaseClient
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', id);

    if (error) {
        alert("ไม่สามารถเปลี่ยนสถานะได้ (อาจติดเรื่องสิทธิ์ RLS): " + error.message);
    } else {
        alert("อัปเดตสถานะสำเร็จ!");
        fetchBookings(); // รีโหลดข้อมูล
    }
}
