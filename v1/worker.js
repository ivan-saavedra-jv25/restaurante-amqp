const amqp = require("amqplib");

async function processOrders() {
  const connection = await amqp.connect("amqp://localhost");
  const channel = await connection.createChannel();
  const queue = "pedidos";

  await channel.assertQueue(queue, { durable: true });
  console.log(`👨‍🍳 Esperando pedidos en la cola "${queue}"...`);

  channel.consume(queue, async (msg) => {
    const order = JSON.parse(msg.content.toString());
    console.log(`🍔 Cocinando pedido para ${order.cliente}: ${order.producto}...`);

    await new Promise(resolve => setTimeout(resolve, 2000)); // simula cocinar
    console.log(`✅ Pedido listo para ${order.cliente}`);

    channel.ack(msg); // Marca como procesado
  });
}

processOrders();
