"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const line = __importStar(require("@line/bot-sdk"));
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const config = {
    channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN || '',
    channelSecret: process.env.CHANNEL_SECRET || '',
};
const app = (0, express_1.default)();
const client = new line.Client(config);
app.post('/webhook', line.middleware(config), (req, res) => {
    console.log('Received webhook:');
    console.log('Headers:', req.headers);
    console.log('Body:', JSON.stringify(req.body, null, 2));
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
function handleEvent(event) {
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
            return handleTextMessage(event);
        case 'sticker':
            return handleStickerMessage(event);
        default:
            return Promise.resolve(null);
    }
}
function handleTextMessage(event) {
    const message = event.message;
    const messageText = message.text.toLowerCase();
    if (messageText === 'hello' || messageText === 'hi') {
        return client.replyMessage(event.replyToken, {
            type: 'text',
            text: 'Hello! How can I help you today?',
        });
    }
    else if (messageText === 'menu') {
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
    }
    else {
        const echo = { type: 'text', text: message.text };
        return client.replyMessage(event.replyToken, echo);
    }
}
function handleStickerMessage(event) {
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
