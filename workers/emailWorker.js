const amqp = require('amqplib');

async function startWorker() {
    try {
        // Connect to RabbitMQ server
        const connection = await amqp.connect('amqp://localhost');
        const channel = await connection.createChannel();
        
        const queue = 'listing_notifications';

        // Assert queue exists
        await channel.assertQueue(queue, { durable: false });

        console.log("📧 Email Worker waiting for messages in %s", queue);

        // Consume messages
        channel.consume(queue, (msg) => {
            const listing = JSON.parse(msg.content.toString());
            
            // Simulate processing time (e.g., sending email)
            console.log(`[Worker] Processing new listing: ${listing.title}`);
            
            setTimeout(() => {
                console.log(`[Worker] ✅ Welcome email sent to owner of ${listing.title}`);
            }, 2000);
            
        }, { noAck: true });
        
    } catch (error) {
        console.error("Worker Error:", error);
    }
}

startWorker();