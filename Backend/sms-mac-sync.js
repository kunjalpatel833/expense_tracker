const { exec } = require('child_process');
const axios = require('axios');
const path = require('path');
const os = require('os');

// ======= CONFIGURATION =======
// Set your API Token here (You can get it from your localStorage typically, or setup a persistent one)
const API_TOKEN = 'PASTE_YOUR_TOKEN_HERE';
const WEBHOOK_URL = 'http://localhost:5001/api/sms/webhook';
const POLL_INTERVAL_MS = 10000; // Check every 10 seconds

const dbPath = path.join(os.homedir(), 'Library/Messages/chat.db');

// Keep track of the latest message Date so we don't send duplicates
let lastProcessedDate = null;

// The date in iMessage is stored as nanoseconds since Jan 1, 2001
// Use this factor if working with OS X 10.13+
const APPLE_EPOCH_DIFF = 978307200;

function fetchLatestMessages() {
    // We get the 5 most recent SMS/iMessages
    const query = `
        SELECT message.ROWID, text, handle.id as sender, date
        FROM message 
        JOIN handle ON message.handle_id = handle.ROWID 
        WHERE is_from_me = 0 
        ORDER BY date DESC LIMIT 5;
    `;

    exec(`sqlite3 "${dbPath}" "${query}"`, async (err, stdout, stderr) => {
        if (err) {
            if (err.message.includes('authorization denied') || err.message.includes('Operation not permitted')) {
                console.error('\n[ERROR] macOS blocked access to the Messages database.');
                console.error('Please grant "Full Disk Access" to your Terminal app in Settings -> Privacy & Security.\n');
                process.exit(1);
            } else {
                console.error('SQLite execution error:', err.message);
                return;
            }
        }

        if (!stdout.trim()) return;

        const rows = stdout.trim().split('\n');
        
        // Reverse rows so we process older messages first
        for (const row of rows.reverse()) {
            // sqlite3 default output is "ROWID|text|sender|date"
            const parts = row.split('|');
            if (parts.length < 4) continue;
            
            const messageId = parts[0];
            const text = parts.slice(1, -2).join('|'); // In case text has pipes
            const sender = parts[parts.length - 2];
            const dateVal = parts[parts.length - 1];

            // Setup initial lastProcessedDate if this is the first run
            if (lastProcessedDate === null) {
                lastProcessedDate = BigInt(dateVal);
                continue; // Skip the first batch on startup, just learn the baseline
            }

            // Only process new messages
            if (BigInt(dateVal) > lastProcessedDate) {
                lastProcessedDate = BigInt(dateVal);
                console.log(`\nNew SMS detected from ${sender}: "${text}"`);

                try {
                    const response = await axios.post(WEBHOOK_URL, {
                        sender: sender,
                        message: text
                    }, {
                        headers: {
                            'Authorization': `Bearer ${API_TOKEN}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    console.log('✅ Successfully forwarded to Expense Tracker =>', response.data.message);
                } catch (apiError) {
                    console.error('❌ Failed to forward SMS to backend:', apiError.response ? apiError.response.data : apiError.message);
                }
            }
        }
    });
}

console.log('📱 Starting Expense Tracker Mac SMS Sync...');
console.log(`Polling for new messages every ${POLL_INTERVAL_MS / 1000} seconds...`);
console.log('NOTE: Automatically skipping past messages, only waiting for NEW ones.\n');

// Start polling
setInterval(fetchLatestMessages, POLL_INTERVAL_MS);
