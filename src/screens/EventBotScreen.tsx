import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { GiftedChat, IMessage, QuickReplies } from 'react-native-gifted-chat';

interface Question {
  id: number;
  text: string;
  field: string;
  quickReplies?: QuickReplies;
}

const EventBotScreen = () => {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const questions: Question[] = [
    { 
      id: 1, 
      text: "Hi! I can help you submit an event. What's the host's Instagram or organization Instagram ID?", 
      field: 'instagramId' 
    },
    { 
      id: 2, 
      text: "Great! Where is the venue?", 
      field: 'venue' 
    },
    { 
      id: 3, 
      text: "How many people will attend?", 
      field: 'attendees' 
    },
    { 
      id: 4, 
      text: "What's the purpose of this event?", 
      field: 'purpose',
      quickReplies: {
        type: 'radio',
        values: [
          { title: '🎉 Social', value: 'Social' },
          { title: '💼 Business', value: 'Business' },
          { title: '❤️ Charity', value: 'Charity' },
          { title: '📚 Education', value: 'Education' },
          { title: '⚽ Sports', value: 'Sports' },
        ]
      }
    }
  ];

  // Initialize with first question
  useEffect(() => {
    setMessages([
      {
        _id: 1,
        text: questions[0].text,
        createdAt: new Date(),
        user: {
          _id: 2,
          name: 'Event Bot',
          avatar: '🤖',
        },
        quickReplies: questions[0].quickReplies,
      },
    ]);
  }, []);

  const onSend = useCallback((newMessages: IMessage[] = []) => {
    const userMessage = newMessages[0];
    
    // Add user message to chat
    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, newMessages)
    );

    // Save the answer
    const currentQ = questions[currentQuestion];
    setAnswers((prev: Record<string, string>) => ({
      ...prev,
      [currentQ.field]: userMessage.text
    }));

    // Move to next question
    setTimeout(() => {
      const nextQuestion = currentQuestion + 1;

      if (nextQuestion < questions.length) {
        // Ask next question
        const botMessage: IMessage = {
          _id: Math.random(),
          text: questions[nextQuestion].text,
          createdAt: new Date(),
          user: {
            _id: 2,
            name: 'Event Bot',
            avatar: '🤖',
          },
          quickReplies: questions[nextQuestion].quickReplies,
        };

        setMessages(previousMessages =>
          GiftedChat.append(previousMessages, [botMessage])
        );
        setCurrentQuestion(nextQuestion);
      } else {
        // All questions answered - show summary
        const summary = `
Perfect! Here's your submission:

📸 Instagram: ${answers.instagramId}
📍 Venue: ${answers.venue}
👥 Attendees: ${answers.attendees}
🎯 Purpose: ${userMessage.text}

✅ Your event has been submitted for review! You'll hear back within 24 hours.
        `.trim();

        const summaryMessage: IMessage = {
          _id: Math.random(),
          text: summary,
          createdAt: new Date(),
          user: {
            _id: 2,
            name: 'Event Bot',
            avatar: '🤖',
          },
        };

        setMessages(previousMessages =>
          GiftedChat.append(previousMessages, [summaryMessage])
        );

        console.log('Event Submission:', {
          ...answers,
          purpose: userMessage.text
        });
      }
    }, 800);
  }, [currentQuestion, answers]);

  const onQuickReply = useCallback((replies: any) => {
    const selectedReply = replies[0];
    
    // Create a message from the quick reply
    const message: IMessage = {
      _id: Math.random(),
      text: selectedReply.value,
      createdAt: new Date(),
      user: {
        _id: 1,
        name: 'You',
      },
    };

    onSend([message]);
  }, [onSend]);

  return (
    <View style={styles.container}>
      <GiftedChat
        messages={messages}
        onSend={messages => onSend(messages)}
        onQuickReply={onQuickReply}
        user={{
          _id: 1,
          name: 'You',
        }}
        textInputProps={{ placeholder: 'Type your answer...' }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default EventBotScreen;
