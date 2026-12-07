// Minimal in-memory NIP-01 relay for E2E tests. Not for production use.
import { WebSocketServer } from "ws";

const port = Number(process.env.MOCK_RELAY_PORT ?? 7778);
const events = new Map();
const subscriptions = new Map();

function addressOf(event) {
  const isAddressable = event.kind >= 30000 && event.kind < 40000;
  const d = event.tags.find((tag) => tag[0] === "d")?.[1] ?? "";
  return isAddressable ? `${event.kind}:${event.pubkey}:${d}` : event.id;
}

function matches(event, filter) {
  if (filter.kinds && !filter.kinds.includes(event.kind)) return false;
  const tagFilters = Object.entries(filter).filter(([key]) =>
    key.startsWith("#"),
  );
  return tagFilters.every(([key, values]) =>
    event.tags.some(
      (tag) => tag[0] === key.slice(1) && values.includes(tag[1]),
    ),
  );
}

function store(event) {
  const address = addressOf(event);
  const current = events.get(address);
  if (!current || current.created_at <= event.created_at)
    events.set(address, event);
}

function handle(socket, message) {
  const [type, ...rest] = message;
  if (type === "EVENT") {
    const [event] = rest;
    store(event);
    socket.send(JSON.stringify(["OK", event.id, true, ""]));
    for (const [subId, { socket: subscriber, filters }] of subscriptions) {
      if (filters.some((filter) => matches(event, filter))) {
        subscriber.send(JSON.stringify(["EVENT", subId.split("|")[1], event]));
      }
    }
  } else if (type === "REQ") {
    const [subId, ...filters] = rest;
    subscriptions.set(`${socket.id}|${subId}`, { socket, filters });
    for (const event of events.values()) {
      if (filters.some((filter) => matches(event, filter)))
        socket.send(JSON.stringify(["EVENT", subId, event]));
    }
    socket.send(JSON.stringify(["EOSE", subId]));
  } else if (type === "CLOSE") {
    subscriptions.delete(`${socket.id}|${rest[0]}`);
  }
}

let nextSocketId = 0;
const server = new WebSocketServer({ port });
server.on("connection", (socket) => {
  socket.id = nextSocketId++;
  socket.on("message", (data) => handle(socket, JSON.parse(String(data))));
  socket.on("close", () => {
    for (const key of subscriptions.keys())
      if (key.startsWith(`${socket.id}|`)) subscriptions.delete(key);
  });
});
server.on("listening", () =>
  console.log(`mock relay listening on ws://localhost:${port}`),
);
