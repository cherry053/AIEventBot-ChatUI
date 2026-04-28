import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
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

// Cheetah avatar shown next to every bot message
const CheetahAvatar = () => (
  <View style={avatarStyles.circle}>
    <Text style={avatarStyles.emoji}>🐆</Text>
  </View>
);

const avatarStyles = StyleSheet.create({
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5EDD6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emoji: {
    fontSize: 20,
  },
});

const BOT_USER = {
  _id: 2,
  name: 'Event Bot',
};

const EventBotScreen = ({ navigate }: Props) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState<IMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [chatFinished, setChatFinished] = useState(false);

  // Scale a base size proportionally to screen width (base = 390 pt, iPhone 14 Pro)
  const scale = (size: number) => Math.round((width / 390) * size);

  const questions: Question[] = [
    {
      id: 1,
      text: "Hi! I can help you submit an event. What's the host's Instagram or organization Instagram ID?",
      field: 'instagramId',
    },
    {
      id: 2,
      text: "Great! Where is the venue?",
      field: 'venue',
    },
    {
      id: 3,
      text: "How many people will attend?",
      field: 'attendees',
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
        ],
      },
    },
  ];

  // Initialize with first question
  useEffect(() => {
    setMessages([
      {
        _id: 1,
        text: questions[0].text,
        createdAt: new Date(),
        user: BOT_USER,
        quickReplies: questions[0].quickReplies,
      },
    ]);
  }, []);

  const onSend = useCallback((newMessages: IMessage[] = []) => {
    const userMessage = newMessages[0];

    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, newMessages)
    );

    const currentQ = questions[currentQuestion];
    setAnswers((prev: Record<string, string>) => ({
      ...prev,
      [currentQ.field]: userMessage.text,
    }));

    setTimeout(() => {
      const nextQuestion = currentQuestion + 1;

      if (nextQuestion < questions.length) {
        const botMessage: IMessage = {
          _id: Math.random(),
          text: questions[nextQuestion].text,
          createdAt: new Date(),
          user: BOT_USER,
          quickReplies: questions[nextQuestion].quickReplies,
        };

        setMessages(previousMessages =>
          GiftedChat.append(previousMessages, [botMessage])
        );
        setCurrentQuestion(nextQuestion);
      } else {
        const summary = `Perfect! Here's your submission:

📸 Instagram: ${answers.instagramId}
📍 Venue: ${answers.venue}
👥 Attendees: ${answers.attendees}
🎯 Purpose: ${userMessage.text}

✅ Your event has been submitted for review! You'll hear back within 24 hours.`.trim();

        const summaryMessage: IMessage = {
          _id: Math.random(),
          text: summary,
          createdAt: new Date(),
          user: BOT_USER,
        };

        setMessages(previousMessages =>
          GiftedChat.append(previousMessages, [summaryMessage])
        );

        console.log('Event Submission:', { ...answers, purpose: userMessage.text });
        setChatFinished(true);
      }
    }, 800);
  }, [currentQuestion, answers]);

  const onQuickReply = useCallback((replies: any) => {
    const message: IMessage = {
      _id: Math.random(),
      text: replies[0].value,
      createdAt: new Date(),
      user: { _id: 1, name: 'You' },
    };
    onSend([message]);
  }, [onSend]);

  const handleExit = () => {
    setMessages([]);
    setAnswers({});
    setCurrentQuestion(0);
    navigate("cheetahMode");
  };

  const renderAvatar = () => <CheetahAvatar />;

  const renderInputToolbar = (props: any) => (
    <InputToolbar
      {...props}
      containerStyle={[
        styles.inputToolbar,
        {
          marginHorizontal: scale(16),
          marginBottom: scale(10),
          paddingHorizontal: scale(10),
        },
      ]}
    />
  );

  const renderSend = (props: any) => (
    <Send {...props} containerStyle={styles.sendContainer}>
      <Feather name="send" size={scale(22)} color="#E85C74" />
    </Send>
  );

  const renderBubble = (props: any) => (
    <Bubble
      {...props}
      wrapperStyle={{
        left: [styles.botBubble, { maxWidth: width * 0.72 }],
        right: [styles.userBubble, { maxWidth: width * 0.72 }],
      }}
      textStyle={{
        left: [styles.botText, { fontSize: scale(15) }],
        right: [styles.userText, { fontSize: scale(15) }],
      }}
    />
  );

  // On iOS, offset the keyboard by the header height so it doesn't cover messages
  const keyboardOffset = Platform.OS === 'ios' ? insets.top + 56 : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <EventBotHeader handleExit={handleExit} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={keyboardOffset}
      >
        <View style={styles.container}>
          <GiftedChat
            messages={messages}
            onSend={msgs => onSend(msgs)}
            onQuickReply={onQuickReply}
            user={{ _id: 1, name: 'You' }}
            renderAvatar={renderAvatar}
            renderInputToolbar={chatFinished ? () => null : renderInputToolbar}
            renderSend={renderSend}
            textInputProps={{
              placeholder: 'Type your answer...',
              style: { color: '#666', fontSize: scale(15) },
            }}
            renderBubble={renderBubble}
            renderTime={() => null}
            quickReplyStyle={{ borderWidth: 1 }}
            quickReplyTextStyle={{
              color: '#333',
              fontWeight: '500',
              fontSize: scale(14),
            }}
            minInputToolbarHeight={scale(52)}
            bottomOffset={Platform.OS === 'ios' ? insets.bottom : 0}
          />
          {chatFinished && (
            <TouchableOpacity
              onPress={() => navigate("cheetahMode")}
              style={[styles.doneButton, { margin: scale(16), paddingVertical: scale(14) }]}
            >
              <Text style={[styles.doneText, { fontSize: scale(16) }]}>Done</Text>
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
    borderWidth: 2,
    borderTopWidth: 2,
    borderColor: '#eee',
    paddingVertical: 2,
  },
  sendContainer: {
    alignSelf: 'center',
    marginRight: 10,
  },
  botBubble: {
    backgroundColor: '#FFE4EB',
    padding: 5,
    marginRight: 8,
  },
  botText: {
    color: '#333',
  },
  userBubble: {
    backgroundColor: '#FFF7F9',
    padding: 10,
    borderRadius: 16,
    marginLeft: 40,
  },
  userText: {
    color: '#D44A62',
  },
  doneButton: {
    backgroundColor: '#E85C74',
    borderRadius: 16,
    alignItems: 'center',
  },
  doneText: {
    color: '#fff',
    fontWeight: '500',
  },
});

export default EventBotScreen;
