const input = 'ruksanakonduru@gmail.com';

console.log('Testing connection to http://localhost:8001/candidates/initiate...');

fetch('http://localhost:8001/candidates/initiate', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': 'superadmin'
    },
    body: JSON.stringify({ input })
})
    .then(async res => {
        console.log(`Status: ${res.status}`);
        console.log(`StatusText: ${res.statusText}`);
        const text = await res.text();
        console.log(`Response: ${text}`);
    })
    .catch(err => {
        console.error('Fetch error:', err);
    });
