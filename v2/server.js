const express = require("express");
const amqp = require("amqplib");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json());

let channel, connection, replyQueue;

// Conectar a RabbitMQ y preparar replyQueue
async function connect() {
  connection = await amqp.connect("amqp://localhost");
  channel = await connection.createChannel();
  replyQueue = await channel.assertQueue("", { exclusive: true }); // Cola temporal
  console.log("✅ Conectado a RabbitMQ");
}
connect();

app.post("/order", async (req, res) => {
  const { cliente, producto } = req.body;
  if (!cliente || !producto) {
    return res.status(400).json({ msg: "Faltan datos" });
  }

  const correlationId = uuidv4();
  const order = { cliente, producto, hora: new Date().toISOString() };

  // Escuchar la respuesta
  channel.consume(
    replyQueue.queue,
    (msg) => {
      if (msg.properties.correlationId === correlationId) {
        const respuesta = msg.content.toString();
        console.log("📬 Respuesta recibida:", respuesta);
        res.json({ msg: "Pedido procesado", respuesta });
      }
    },
    { noAck: true }
  );

  // Enviar el pedido con replyTo y correlationId
  channel.sendToQueue(
    "pedidos_v2",
    Buffer.from(JSON.stringify(order)),
    { replyTo: replyQueue.queue, correlationId }
  );

  console.log("📤 Pedido enviado:", order);
});

app.listen(3000, () => console.log("🚀 API en http://localhost:3000"));
