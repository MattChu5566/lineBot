import express, { Request, Response } from 'express';
import * as line from '@line/bot-sdk';
import * as dotenv from 'dotenv';

dotenv.config();

const config = {
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN || '',
  channelSecret: process.env.CHANNEL_SECRET || '',
};

const app = express();

const client = new line.Client(config);

app.post('/webhook', line.middleware(config), (req: Request, res: Response) => {
  console.log('Received webhook:', JSON.stringify(req.body, null, 2));

  // Send a 200 OK response immediately
  res.status(200).end();

  const events = req.body.events;

  Promise.allSettled(events.map(handleEvent))
    .then((results) => {
      results.forEach((result) => {
        if (result.status === 'rejected') {
          console.error('Error processing event:', result.reason);
        }
      });
    })
    .catch((err) => {
      console.error('Unhandled error in webhook processing:', err);
    });
});

function handleEvent(event: line.WebhookEvent): Promise<any> {
  if (event.type === 'follow') {
    return client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'Thanks for adding me as a friend! Send me a message to get started.',
    });
  }

  if (event.type !== 'message') {
    return Promise.resolve(null);
  }

  switch (event.message.type) {
    case 'text':
      return handleTextMessage(event as line.MessageEvent);
    case 'sticker':
      return handleStickerMessage(event as line.MessageEvent);
    default:
      return Promise.resolve(null);
  }
}

function handleTextMessage(event: line.MessageEvent): Promise<any> {
  const message = event.message as line.TextMessage;
  const messageText = message.text.toLowerCase();

  if (messageText === 'hello' || messageText === 'hi') {
    return client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'Hello! How can I help you today?',
    });
  } else if (messageText === 'menu') {
    return client.replyMessage(event.replyToken, {
      type: 'template',
      altText: 'This is a buttons template',
      template: {
        type: 'buttons',
        title: 'My Menu',
        text: 'Please select an option',
        actions: [
          {
            type: 'postback',
            label: 'Option 1',
            data: 'action=option1',
          },
          {
            type: 'postback',
            label: 'Option 2',
            data: 'action=option2',
          },
        ],
      },
    });
  } else {
    const echo: line.TextMessage = { type: 'text', text: message.text };
    return client.replyMessage(event.replyToken, echo);
  }
}

function handleStickerMessage(event: line.MessageEvent): Promise<any> {
  return client.replyMessage(event.replyToken, {
    type: 'sticker',
    packageId: '11537',
    stickerId: '52002734',
  });
}

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`listening on ${port}`);
});
