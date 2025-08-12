const amqp = require("amqplib");

async function processOrders() {
  const connection = await amqp.connect("amqp://localhost");
  const channel = await connection.createChannel();
  const queue = "pedidos_v2";

  await channel.assertQueue(queue, { durable: false });
  console.log(`👨‍🍳 Esperando pedidos en la cola "${queue}"...`);

  channel.consume(queue, async (msg) => {
    const order = JSON.parse(msg.content.toString());
    console.log(`🍔 Cocinando pedido para ${order.cliente}: ${order.producto}...`);

    // Simula tiempo de preparación
    await new Promise(resolve => setTimeout(resolve, 2000));

    const respuesta = `Pedido de ${order.cliente} (${order.producto}) listo ✅`;

    // Enviar respuesta a la cola replyTo
    channel.sendToQueue(
      msg.properties.replyTo,
      Buffer.from(respuesta),
      { correlationId: msg.properties.correlationId }
    );

    channel.ack(msg);
    console.log(`📤 Respuesta enviada: ${respuesta}`);
  });
}

processOrders();
