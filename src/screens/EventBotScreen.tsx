import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GiftedChat, IMessage, QuickReplies, InputToolbar, Send, Bubble } from 'react-native-gifted-chat';
import { Screen } from "../../App";
import Feather from 'react-native-vector-icons/Feather';
import EventBotHeader from '../components/EventBotHeader';

interface Question {
  id: number;
  text: string;
  field: string;
  quickReplies?: QuickReplies;
}

interface Props {
  navigate: (screen: Screen) => void;
}

const EventBotScreen = ({ navigate }: Props) => {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [chatFinished, setChatFinished] = useState(false);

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
          avatar: 'https://api.dicebear.com/7.x/bottts/png?seed=eventchatbot',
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
            avatar: 'https://api.dicebear.com/7.x/bottts/png?seed=eventchatbot',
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
            avatar: 'https://api.dicebear.com/7.x/bottts/png?seed=eventchatbot',
          },
        };

        setMessages(previousMessages =>
          GiftedChat.append(previousMessages, [summaryMessage])
        );

        console.log('Event Submission:', {
          ...answers,
          purpose: userMessage.text
        });
        setChatFinished(true);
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

  // Explicitly reset and navigate if close button is pressed
  const handleExit = () => {
    setMessages([]);
    setAnswers({});
    setCurrentQuestion(0);
    navigate("cheetahMode");
  };

  // Style user input textbox
  const renderInputToolbar = (props: any) => {
    return (
      <InputToolbar
        {...props}
        containerStyle={styles.inputToolbar}
      />
    );
  };

  const renderSend = (props: any) => {
    return (
      <Send {...props} containerStyle={styles.sendContainer}>
        <Feather name="send" size={22} color="#E85C74" />
      </Send>
    );
  };

  // Style bot and user messages
  const renderBubble = (props) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          left: styles.botBubble,
          right: styles.userBubble,
        }}
        textStyle={{
          left: styles.botText,
          right: styles.userText,
        }}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <EventBotHeader handleExit={handleExit} />
      {/* ── Chatbot Messages and Input ─────────────────────────── */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" >
        <View style={styles.container}>
          <GiftedChat
            messages={messages}
            onSend={messages => onSend(messages)}
            onQuickReply={onQuickReply}
            user={{
              _id: 1,
              name: 'You',
            }}
            renderInputToolbar={chatFinished ? () => null : renderInputToolbar}
            renderSend={renderSend}
            textInputProps={{
              placeholder: 'Type your answer...',
              style: { color: "#666" },
            }}
            renderBubble={renderBubble}
            renderTime={() => null}
            quickReplyStyle={{ borderWidth: 1 }}
            quickReplyTextStyle={{
              color: '#333',
              fontWeight: '500',
            }}
          />
          {/* ── Done button replaces text input once chat finished ────────────────── */}
          {chatFinished && (
            <TouchableOpacity onPress={() => navigate("cheetahMode")} style={styles.doneButton}>
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inputToolbar: {
    backgroundColor: '#fff',
    borderRadius: 25,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderTopWidth: 2,
    borderColor: '#eee',
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  sendContainer: {
    alignSelf: 'center',
    marginRight: 10,
  },
  botBubble: {
    backgroundColor: "#FFE4EB",
    padding: 5,
    marginRight: 8,
  },
  botText: {
    color: "#333",
  },
  userBubble: {
    backgroundColor: "#FFF7F9",
    padding: 10,
    borderRadius: 16,
    marginLeft: 40,
  },
  userText: {
    color: "#D44A62",
  },
  doneButton: {
    backgroundColor: '#E85C74',
    paddingVertical: 14,
    margin: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  doneText: {
    color: "#fff",
    fontWeight: '500',
  }
});

export default EventBotScreen;
