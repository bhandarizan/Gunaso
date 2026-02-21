const fs = require('fs');
const http = require('http');
const FormData = require('form-data');

async function testApi() {
    console.log('Testing Gunaso APIs with Multer Storage...');

    // Create a dummy image file for testing
    fs.writeFileSync('test-image.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64'));

    // 1. Unauthenticated POST
    let res = await fetch('http://localhost:5000/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: 'Polluted River',
            category: 'River Pollution',
            description: 'The river is very polluted.',
            location: 'City Center'
        })
    });
    console.log('1. Unauthenticated POST:', res.status, await res.json());

    // 2. Login as citizen to get token
    res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'jay@example.com', password: 'password123' })
    });
    const citizenData = await res.json();
    const citizenToken = citizenData.token;
    console.log('2. Citizen Login:', res.status, citizenToken ? 'Success' : 'Failed');

    // 3. Test authenticated POST with FormData & file
    const submitData = new FormData();
    submitData.append('title', 'Polluted River ' + Date.now());
    submitData.append('category', 'River Pollution');
    submitData.append('description', 'The river is very polluted.');
    submitData.append('location', 'City Center');
    submitData.append('beforeImage', fs.createReadStream('test-image.png'));

    const submitOptions = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${citizenToken}`,
            ...submitData.getHeaders()
        },
        body: submitData
    };

    // Using node-fetch or native fetch with node form-data correctly
    res = await new Promise((resolve, reject) => {
        const req = http.request('http://localhost:5000/api/complaints', submitOptions, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, json: () => JSON.parse(data) }));
        });
        req.on('error', reject);
        submitData.pipe(req);
    });

    const complaint = await res.json();
    console.log('3. Authenticated POST with File Upload:', res.status, complaint.id ? `Created ${complaint.id}` : complaint);

    // 4. Login as admin
    res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@city.gov', password: 'admin' })
    });
    const adminData = await res.json();
    const adminToken = adminData.token;
    console.log('4. Admin Login:', res.status, adminToken ? 'Success' : 'Failed');

    // 5. Test Admin patching status to Resolved with image and note via FormData
    const updateData = new FormData();
    updateData.append('status', 'Resolved');
    updateData.append('resolutionNote', 'Cleaned up the river.');
    updateData.append('afterImage', fs.createReadStream('test-image.png'));

    const updateOptions = {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${adminToken}`,
            ...updateData.getHeaders()
        }
    };

    res = await new Promise((resolve, reject) => {
        const req = http.request(`http://localhost:5000/api/complaints/${complaint.id}/status`, updateOptions, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, json: () => JSON.parse(data) }));
        });
        req.on('error', reject);
        updateData.pipe(req);
    });

    console.log('5. Admin PATCH Resolved (with file):', res.status, await res.json());

    // Clean up
    fs.unlinkSync('test-image.png');
}

testApi();
