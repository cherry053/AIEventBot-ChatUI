/**
 * Lex Chat Handler
 * Receives messages from mobile app and forwards them to Amazon Lex bot.
 * Returns bot's response back to the app.
 * This acts as a proxy between your React Native app and AWS Lex.
 */

const { LexRuntimeV2Client, RecognizeTextCommand } = require('@aws-sdk/client-lex-runtime-v2');

const lexClient = new LexRuntimeV2Client({ region: 'us-east-1' });

exports.handler = async (event) => {
  const { sessionId, message } = JSON.parse(event.body);
  
  // Send user message to Lex bot
  const response = await lexClient.send(new RecognizeTextCommand({
    botId: process.env.LEX_BOT_ID,           // Your Lex bot ID (set in environment variables)
    botAliasId: process.env.LEX_BOT_ALIAS,   // Your Lex bot alias (e.g., 'TSTALIASID' for testing)
    localeId: 'en_US',
    sessionId: sessionId,
    text: message
  }));
  
  // Extract bot's reply
  const botMessage = response.messages?.[0]?.content || 'Sorry, I didn\'t understand that.';
  const completed = response.sessionState?.intent?.state === 'Fulfilled';
  
  return {
    statusCode: 200,
    headers: { 
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      botMessage,      // What the bot said
      completed,       // True if all questions answered
      sessionState: response.sessionState
    })
  };
};