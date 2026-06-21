// test_insert.js
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = "https://rtyrbvzfxfnawdjezwks.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0eXJidnpmeGZuYXdkamV6d2tzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDYxMjcsImV4cCI6MjA5NzU4MjEyN30.CFxjW-0x9J9WuWdH4YlRsB4orV_ukMe6XvA1Jwa-m90";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function runTest() {
  console.log("Starting test insert...");
  const testData = {
    customer_name: "ทดสอบ ระบบ",
    customer_phone: "0999999999",
    booking_date: "2026-07-01",
    time_slot: "10:30 - 12:00",
    guests_count: 3,
    special_requests: "ทดสอบการ insert ผ่าน Node",
    status: "Booked"
  };

  const { data, error } = await supabase
    .from('bookings')
    .insert([testData])
    .select();

  if (error) {
    console.error("❌ Insert error:", error.message);
    process.exit(1);
  }

  if (data && data.length > 0) {
    console.log("✅ Insert success – reference ID:", data[0].id);
  } else {
    console.log("✅ Insert executed but no data returned.");
  }
}

runTest();
