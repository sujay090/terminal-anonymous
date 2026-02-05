import net from "node:net"

const clients = new Map();  // socket → username
const messages = [];        // All messages store

const COOLDOWN_TIME = 30000;  // ✅ 30 seconds

// Terminal Colors (ANSI Escape Codes) - No Red!
const colors = [
    "\x1b[32m",  // Green
    "\x1b[33m",  // Yellow
    "\x1b[34m",  // Blue
    "\x1b[35m",  // Magenta
    "\x1b[36m",  // Cyan
    "\x1b[92m",  // Bright Green
    "\x1b[93m",  // Bright Yellow
    "\x1b[94m",  // Bright Blue
    "\x1b[95m",  // Bright Magenta
    "\x1b[96m",  // Bright Cyan
];

const reset = "\x1b[0m";  // Reset color

// Random color select karo
function getRandomColor() {
    const index = Math.floor(Math.random() * colors.length);
    return colors[index];
}

const server = net.createServer((socket) => {

    // Step 1: Username maango
    socket.write("Enter your username: ");

    let username = null;
    let lastMessageTime = 0;  // ✅ ADD THIS

    socket.on("data", (data) => {
        const text = data.toString().trim();

        // Agar username nahi hai → set karo
        if (!username) {
            username = text;
            clients.set(socket, username);

            socket.write(`\n${getRandomColor()}Welcome ${username}! Start chatting...${reset}\n`);
            socket.write(`\x1b[90m⚠️  30 sec cooldown per message${reset}\n\n`);

            // Sab ko batao
            broadcast(`${getRandomColor()}✨ ${username} joined the chat!${reset}\n`, socket);

            // Previous messages dikhao (jo abhi tak delete nahi hue)
            messages.forEach((msg) => {
                socket.write(msg.text);
            })

            return;
        }

        // ✅ COOLDOWN CHECK - ADD THIS
        const now = Date.now();
        const timePassed = now - lastMessageTime;

        if (timePassed < COOLDOWN_TIME) {
            const waitTime = Math.ceil((COOLDOWN_TIME - timePassed) / 1000);
            socket.write(`\x1b[33m⏳ Wait ${waitTime} seconds!${reset}\n`);
            return;  // Message mat bhejo
        }

        // ✅ UPDATE TIME - ADD THIS
        lastMessageTime = now;

        // Random color select karo for this message
        const color = getRandomColor();

        // Message broadcast karo with color
        const messageText = `${color}[${username}]: ${text}${reset}\n`;

        // Message store karo with timestamp
        const messageObj = {
            text: messageText,
            time: Date.now()
        };
        messages.push(messageObj);

        // Sab ko bhejo
        broadcast(messageText, null);

        // ✅ Confirm message
        socket.write(`\x1b[90m✅ Sent! Next in 30 sec.${reset}\n`);

        // 1 minute baad delete karo
        setTimeout(() => {
            deleteMessage(messageObj);
        }, 60000);  // 60 seconds = 1 minute
    })

    socket.on("end", () => {
        if (username) {
            broadcast(`${getRandomColor()}👋 ${username} left the chat!${reset}\n`, socket);
            clients.delete(socket);
        }
    })

    socket.on("error", (err) => {
        console.log("Error:", err.message);
        clients.delete(socket);
    })
})

// Broadcast function
function broadcast(message, excludeSocket) {
    clients.forEach((name, client) => {
        if (client !== excludeSocket) {
            client.write(message);
        }
    })
}

// Delete message function
function deleteMessage(messageObj) {
    const index = messages.indexOf(messageObj);
    if (index !== -1) {
        messages.splice(index, 1);
    }
    refreshAllClients();
}

// Refresh all clients
function refreshAllClients() {
    clients.forEach((name, client) => {
        client.write("\x1B[2J\x1B[0f");
        client.write("\x1b[96m═══════════════════════════════════\x1b[0m\n");
        client.write("\x1b[93m       ANONYMOUS CHAT ROOM         \x1b[0m\n");
        client.write("\x1b[90m   Messages delete after 1 min     \x1b[0m\n");
        client.write("\x1b[90m   30 sec cooldown per message     \x1b[0m\n");
        client.write("\x1b[96m═══════════════════════════════════\x1b[0m\n\n");

        messages.forEach((msg) => {
            client.write(msg.text);
        })

        client.write("\n");
    })
}

server.listen(3000, () => {
    console.log("\x1b[92mAnonymous Chat Server running on port 3000\x1b[0m");
})