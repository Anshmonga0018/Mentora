async function test() {
  try {
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'aadhya0171.be23@chitkara.edu.in',
        password: 'password123'
      })
    });
    const data = await res.json();
    console.log("LOGIN SUCCESS:", data);
  } catch (err) {
    console.error("LOGIN ERROR:", err);
  }
}
test();
