// ---------- Supabase Setup ----------
const SUPABASE_URL = "https://rtyrbvzfxfnawdjezwks.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0eXJidnpmeGZuYXdkamV6d2tzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDYxMjcsImV4cCI6MjA5NzU4MjEyN30.CFxjW-0x9J9WuWdH4YlRsB4orV_ukMe6XvA1Jwa-m90";

let supabaseClient = null;

document.addEventListener('DOMContentLoaded', () => {
    // พยายามตั้งค่า Supabase (ถ้าโหลด CDN ไม่สำเร็จจะไม่ทำให้หน้าเว็บพัง)
    try {
        if (window.supabase) {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        } else {
            console.warn("Supabase library is not loaded from CDN.");
        }
    } catch (e) {
        console.error("Failed to initialize Supabase:", e);
    }

    const form = document.getElementById('bookingForm');
    const submitBtn = document.querySelector('.btn-submit');
    const errorBox = document.getElementById('errorBox');
    const successBox = document.getElementById('successBox');

    // Prevent past dates
    const dateInput = document.getElementById('bookingDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    // Helpers
    const showErrorMsg = (msg) => {
        errorBox.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg> ${msg}`;
        errorBox.classList.remove('hidden');
        successBox.classList.add('hidden');
    };

    const showSuccessMsg = (id) => {
        successBox.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> จองโต๊ะสำเร็จ! เลขอ้างอิง: <strong>${id}</strong>`;
        successBox.classList.remove('hidden');
        errorBox.classList.add('hidden');
    };

    // Form Validation and Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        let isValid = true;
        errorBox.classList.add('hidden');
        successBox.classList.add('hidden');

        // Reset all error states
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('has-error');
        });

        // Gather form values
        const bookingData = {
            customer_name: document.getElementById('customerName').value.trim(),
            customer_phone: document.getElementById('customerPhone').value.trim(),
            booking_date: dateInput.value,
            time_slot: document.getElementById('timeSlot').value,
            guests_count: parseInt(document.getElementById('guests').value, 10),
            special_requests: document.getElementById('specialRequests').value.trim() || null,
            status: 'Booked'
        };

        // Basic validation logic (visual cues)
        if (!bookingData.booking_date) { showError(dateInput); isValid = false; }
        if (!bookingData.time_slot) { showError(document.getElementById('timeSlot')); isValid = false; }
        if (!bookingData.guests_count) { showError(document.getElementById('guests')); isValid = false; }
        if (!bookingData.customer_name) { showError(document.getElementById('customerName')); isValid = false; }
        
        const phoneRegex = /^[0-9]{10}$/;
        if (!bookingData.customer_phone.match(phoneRegex)) { 
            showError(document.getElementById('customerPhone')); 
            isValid = false; 
        }

        if (!isValid) {
            showErrorMsg('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนและถูกต้อง');
            return;
        }

        // Disable button while processing
        submitBtn.disabled = true;
        const originalText = submitBtn.innerText;
        submitBtn.innerText = 'กำลังดำเนินการ...';

        try {
            if (!supabaseClient) {
                showErrorMsg('ระบบยังไม่พร้อมใช้งาน (ไม่สามารถโหลดไลบรารีฐานข้อมูลได้)');
                return;
            }

            // Insert into Supabase
            const { data, error } = await supabaseClient
                .from('bookings')
                .insert([bookingData])
                .select();

            if (error) {
                console.error('Supabase Error:', error);
                showErrorMsg('เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' + error.message);
            } else if (data && data.length > 0) {
                // Success
                showSuccessMsg(data[0].id);
                form.reset();
            }
        } catch (err) {
            console.error('Network Error:', err);
            showErrorMsg('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = originalText;
        }
    });

    function showError(inputElement) {
        const formGroup = inputElement.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('has-error');
        }
    }

    // Remove error class on input
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const formGroup = input.closest('.form-group');
            if (formGroup) {
                formGroup.classList.remove('has-error');
            }
        });
    });
});
