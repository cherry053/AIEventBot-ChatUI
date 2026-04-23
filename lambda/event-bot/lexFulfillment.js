/**
 * Lex Fulfillment Handler
 * Runs when user completes all 4 questions.
 * Saves event application to MongoDB and notifies owner via email.
 */

const { MongoClient } = require('mongodb');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');

const sns = new SNSClient({ region: 'us-east-1' });

// MongoDB connection (reused across Lambda invocations)
let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb) return cachedDb;
  
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  cachedDb = client.db('eventApp'); // Database name
  return cachedDb;
}

exports.handler = async (event) => {
  // Extract answers from Lex slots
  const slots = event.sessionState.intent.slots;
  const application = {
    applicationId: `app_${Date.now()}`,
    instagramId: slots.instagramId.value.interpretedValue,
    venue: slots.venue.value.interpretedValue,
    attendees: parseInt(slots.attendees.value.interpretedValue),
    purpose: slots.purpose.value.interpretedValue,
    status: 'pending',
    submittedAt: new Date()
  };
  
  // Save to MongoDB
  const db = await connectToDatabase();
  await db.collection('eventApplications').insertOne(application);
  
  // Send email notification to owner
  await sns.send(new PublishCommand({
    TopicArn: process.env.SNS_TOPIC_ARN,
    Subject: 'New Event Submission',
    Message: `New event application:
    
Instagram: ${application.instagramId}
Venue: ${application.venue}
Attendees: ${application.attendees}
Purpose: ${application.purpose}

Review at: ${process.env.ADMIN_URL}/events/${application.applicationId}`
  }));
  
  // Return success message to Lex
  return {
    sessionState: {
      dialogAction: { type: 'Close' },
      intent: { name: event.sessionState.intent.name, state: 'Fulfilled' }
    },
    messages: [{
      contentType: 'PlainText',
      content: '✅ Perfect! Your event has been submitted for review. You\'ll hear back within 24 hours.'
    }]
  };
};