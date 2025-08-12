const express = require("express");
const amqp = require("amqplib");

const app = express();
app.use(express.json());

async function sendToQueue(order) {
  const connection = await amqp.connect("amqp://localhost");
  const channel = await connection.createChannel();
  const queue = "pedidos";

  await channel.assertQueue(queue, { durable: true });
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(order)));

  console.log("✅ Pedido enviado a la cola:", order);

  await channel.close();
  await connection.close();
}

app.post("/order", async (req, res) => {
  const { cliente, producto } = req.body;

  if (!cliente || !producto) {
    return res.status(400).json({ msg: "Faltan datos" });
  }

  const order = { cliente, producto, hora: new Date().toISOString() };
  await sendToQueue(order);

  res.json({ msg: "Pedido recibido", order });
});

app.listen(3000, () => console.log("🚀 API escuchando en http://localhost:3000"));
