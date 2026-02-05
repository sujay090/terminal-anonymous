import net from "node:net"

const client = net.connect({ port: 3000 }, () => {
    console.log("Connected to Anonymous Chat!");
    console.log("Messages auto-delete after 1 minute\n");
})

// Server se message → print karo
client.on("data", (data) => {
    process.stdout.write(data.toString());
})

// Terminal input → server ko bhejo
process.stdin.on("data", (data) => {
    client.write(data);
})

client.on("end", () => {
    console.log("\nDisconnected from server");
    process.exit();
})

client.on("error", (err) => {
    console.log("Connection error:", err.message);
    process.exit();
})