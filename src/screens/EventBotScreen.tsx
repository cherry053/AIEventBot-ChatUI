import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GiftedChat, IMessage, QuickReplies, Bubble } from 'react-native-gifted-chat';
import { Screen } from '../../App';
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

const BOT_USER = { _id: 2, name: 'Event Bot' };

const CheetahAvatar = ({ scale }: { scale: (n: number) => number }) => (
  <View
    style={[
      avatarStyles.circle,
      { width: scale(36), height: scale(36), borderRadius: scale(18) },
    ]}
  >
    <Text style={{ fontSize: scale(20) }}>🐆</Text>
  </View>
);

const avatarStyles = StyleSheet.create({
  circle: {
    backgroundColor: '#F5EDD6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
});

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Hi! I'm your AI Event Assistant 🐆\nI'll guide you through a few quick questions to help you host your event on RealSwipe.\n\nLet's get started!",
    field: 'intro',
  },
  {
    id: 2,
    text: "What's the host's Instagram or organization Instagram ID?",
    field: 'instagramId',
  },
  {
    id: 3,
    text: 'Great! Where is the venue?',
    field: 'venue',
  },
  {
    id: 4,
    text: 'How many people will attend?',
    field: 'attendees',
  },
  {
    id: 5,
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

// Questions that actually collect user input (skip the intro)
const COLLECTION_START = 1;

const EventBotScreen = ({ navigate }: Props) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = (size: number) => Math.round((width / 390) * size);

  const [messages, setMessages] = useState<IMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(COLLECTION_START);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [chatFinished, setChatFinished] = useState(false);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    // Show intro message first, then first question after short delay
    const introMsg: IMessage = {
      _id: 1,
      text: QUESTIONS[0].text,
      createdAt: new Date(),
      user: BOT_USER,
    };
    setMessages([introMsg]);

    const timer = setTimeout(() => {
      const firstQ = QUESTIONS[COLLECTION_START];
      const questionMsg: IMessage = {
        _id: 2,
        text: firstQ.text,
        createdAt: new Date(),
        user: BOT_USER,
        quickReplies: firstQ.quickReplies,
      };
      setMessages(prev => GiftedChat.append(prev, [questionMsg]));
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  const onSend = useCallback(
    (newMessages: IMessage[] = []) => {
      const userMessage = newMessages[0];

      setMessages(prev => GiftedChat.append(prev, newMessages));

      const currentQ = QUESTIONS[currentQuestion];
      const updatedAnswers = { ...answers, [currentQ.field]: userMessage.text };
      setAnswers(updatedAnswers);

      setTimeout(() => {
        const nextIndex = currentQuestion + 1;

        if (nextIndex < QUESTIONS.length) {
          const botMsg: IMessage = {
            _id: Math.random(),
            text: QUESTIONS[nextIndex].text,
            createdAt: new Date(),
            user: BOT_USER,
            quickReplies: QUESTIONS[nextIndex].quickReplies,
          };
          setMessages(prev => GiftedChat.append(prev, [botMsg]));
          setCurrentQuestion(nextIndex);
        } else {
          const summary = `Perfect! Here's your submission:\n\n📸 Instagram: ${updatedAnswers.instagramId}\n📍 Venue: ${updatedAnswers.venue}\n👥 Attendees: ${updatedAnswers.attendees}\n🎯 Purpose: ${userMessage.text}\n\n✅ Your event has been submitted for review! You'll hear back within 24 hours.`;

          const summaryMsg: IMessage = {
            _id: Math.random(),
            text: summary,
            createdAt: new Date(),
            user: BOT_USER,
          };
          setMessages(prev => GiftedChat.append(prev, [summaryMsg]));
          setChatFinished(true);
        }
      }, 800);
    },
    [currentQuestion, answers],
  );

  const onQuickReply = useCallback(
    (replies: any) => {
      const message: IMessage = {
        _id: Math.random(),
        text: replies[0].value,
        createdAt: new Date(),
        user: { _id: 1, name: 'You' },
      };
      onSend([message]);
    },
    [onSend],
  );

  const handleExit = () => {
    setMessages([]);
    setAnswers({});
    setCurrentQuestion(COLLECTION_START);
    setChatFinished(false);
    setInputText('');
    navigate('cheetahMode');
  };

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text) return;
    onSend([
      {
        _id: Math.random(),
        text,
        createdAt: new Date(),
        user: { _id: 1, name: 'You' },
      },
    ]);
    setInputText('');
  }, [inputText, onSend]);

  const renderAvatar = () => <CheetahAvatar scale={scale} />;

  const renderInputToolbar = () => (
    <View
      style={[
        styles.inputWrapper,
        {
          marginHorizontal: scale(16),
          marginBottom: Math.max(scale(12), insets.bottom || scale(12)),
        },
      ]}
    >
      {/* Leading cheetah icon */}
      <View
        style={[
          styles.inputCheetahCircle,
          { width: scale(36), height: scale(36), borderRadius: scale(18) },
        ]}
      >
        <Text style={{ fontSize: scale(18) }}>🐆</Text>
      </View>

      {/* Text input */}
      <TextInput
        style={[styles.textInput, { fontSize: scale(15) }]}
        placeholder="Type your answer..."
        placeholderTextColor="#bbb"
        value={inputText}
        onChangeText={setInputText}
        onSubmitEditing={handleSend}
        returnKeyType="send"
        blurOnSubmit={false}
      />

      {/* Send button */}
      <TouchableOpacity
        style={[
          styles.sendButton,
          {
            width: scale(36),
            height: scale(36),
            borderRadius: scale(18),
            opacity: inputText.trim() ? 1 : 0.4,
          },
        ]}
        onPress={handleSend}
        disabled={!inputText.trim()}
        activeOpacity={0.75}
      >
        <Text style={[styles.sendArrow, { fontSize: scale(15) }]}>➤</Text>
      </TouchableOpacity>
    </View>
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
            renderSend={() => null}
            renderBubble={renderBubble}
            renderTime={() => null}
            quickReplyStyle={{ borderWidth: 1 }}
            quickReplyTextStyle={{
              color: '#333',
              fontWeight: '500',
              fontSize: scale(14),
            }}
            minInputToolbarHeight={scale(64)}
            bottomOffset={Platform.OS === 'ios' ? insets.bottom : 0}
          />
          {chatFinished && (
            <TouchableOpacity
              onPress={() => navigate('cheetahMode')}
              style={[
                styles.doneButton,
                { margin: scale(16), paddingVertical: scale(14) },
              ]}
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#eee',
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
  },
  inputCheetahCircle: {
    backgroundColor: '#F5EDD6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    color: '#333',
    paddingVertical: 4,
  },
  sendButton: {
    backgroundColor: '#E85C74',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendArrow: {
    color: '#fff',
    fontWeight: '700',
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
