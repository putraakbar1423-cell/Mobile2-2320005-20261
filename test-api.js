// Quick API Test Script
// Run with: node test-api.js

const API_BASE = "https://laravel-2320005-20261.ethiodeploy.app/api";

async function testAPI() {
  console.log("🔍 Testing API Endpoints...\n");

  // Test 1: Health check
  try {
    console.log("1️⃣ Testing health...");
    const res = await fetch(`${API_BASE}/produk/referensi`, {
      headers: { "Accept": "application/json" }
    });
    console.log(`   Status: ${res.status} ${res.statusText}`);
    
    if (res.ok) {
      const data = await res.json();
      console.log(`   ✅ Kategori: ${data.kategori?.length || 0} items`);
      console.log(`   ✅ Satuan: ${data.satuan?.length || 0} items`);
    } else {
      const text = await res.text();
      console.log(`   ❌ Error: ${text.substring(0, 200)}`);
    }
  } catch (error) {
    console.log(`   ❌ Network Error: ${error.message}`);
  }

  console.log("");

  // Test 2: Create Kategori
  try {
    console.log("2️⃣ Testing create kategori...");
    const res = await fetch(`${API_BASE}/produk/kategori`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nama_kategori: "Test Kategori" })
    });
    console.log(`   Status: ${res.status} ${res.statusText}`);
    
    if (res.ok) {
      const data = await res.json();
      console.log(`   ✅ Success: ${data.message}`);
    } else {
      const text = await res.text();
      console.log(`   ❌ Error: ${text.substring(0, 200)}`);
    }
  } catch (error) {
    console.log(`   ❌ Network Error: ${error.message}`);
  }

  console.log("\n✨ Test complete!");
}

testAPI();
