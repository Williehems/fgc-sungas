import fs from 'fs';

const imagePath = 'C:/Users/willi/OneDrive/Pictures/5764691253881671957_119.jpg';
const adminCookie = 'admin%7C1795761133%7C5a288a2b3c396f6f69c94fbfed6653596825d8fa02a14b0694cde61a07d4a94d';

(async () => {
  try {
    const form = new FormData();
    form.append('image', fs.createReadStream(imagePath));
    form.append('title_en', 'Test Event');
    form.append('eventDate', new Date().toISOString());
    form.append('location', 'Test Location');

    const response = await fetch('http://localhost:3000/api/events', {
      method: 'POST',
      headers: { cookie: `fgc_admin=${adminCookie}` },
      body: form,
    });
    const text = await response.text();
    console.log('Response status:', response.status);
    console.log('Response body:', text);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
