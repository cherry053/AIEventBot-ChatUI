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
import { GiftedChat, IMessage, Bubble } from 'react-native-gifted-chat';
import { Screen } from '../../App';
import EventBotHeader from '../components/EventBotHeader';

interface Question {
  id: number;
  text: string;
  field: string;
}

interface Props {
  navigate: (screen: Screen) => void;
}

type SetupType = 'hotspot' | 'event';
type Phase = 'intro' | 'collecting' | 'done';

const BOT_USER = { _id: 2, name: 'Event Bot' };

const INTRO_TEXT =
  "Hi! I'm your AI Event Assistant 🐆\nI'll help you get set up on RealSwipe in just a few steps.\n\nWhat would you like to set up — a Hotspot or an Event?";

const HOTSPOT_QUESTIONS: Question[] = [
  { id: 1, text: 'Where should this Hotspot be located?', field: 'location' },
  {
    id: 2,
    text: 'What kind of place is it? For example: street, bar, beach, park, café, or venue.',
    field: 'placeType',
  },
];

const EVENT_QUESTIONS: Question[] = [
  { id: 1, text: 'How many people will attend the event?', field: 'attendees' },
  { id: 2, text: "Where's the venue?", field: 'venue' },
  { id: 3, text: 'What date and time is it happening?', field: 'dateTime' },
];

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

const buildSummaryText = (
  type: SetupType,
  collectedAnswers: Record<string, string>,
): string => {
  if (type === 'hotspot') {
    return (
      "Here's a summary of your Hotspot:\n\n" +
      `Type: Hotspot\n` +
      `📍 Location: ${collectedAnswers.location}\n` +
      `🏠 Place type: ${collectedAnswers.placeType}\n\n` +
      'Does everything look right?'
    );
  }
  return (
    "Here's a summary of your Event:\n\n" +
    `Type: Event\n` +
    `👥 Attendees: ${collectedAnswers.attendees}\n` +
    `📍 Venue: ${collectedAnswers.venue}\n` +
    `📅 Date & time: ${collectedAnswers.dateTime}\n\n` +
    'Does everything look right?'
  );
};

const EventBotScreen = ({ navigate }: Props) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = (size: number) => Math.round((width / 390) * size);

  const [messages, setMessages] = useState<IMessage[]>([]);
  const [phase, setPhase] = useState<Phase>('intro');
  const [setupType, setSetupType] = useState<SetupType | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    const introMsg: IMessage = {
      _id: 1,
      text: INTRO_TEXT,
      createdAt: new Date(),
      user: BOT_USER,
      quickReplies: {
        type: 'radio',
        values: [
          { title: '📍 Hotspot', value: 'hotspot' },
          { title: '🎉 Event', value: 'event' },
        ],
      },
    };
    setMessages([introMsg]);
  }, []);

  const handleTypeSelection = useCallback((type: SetupType) => {
    setSetupType(type);
    setPhase('collecting');

    const questions = type === 'hotspot' ? HOTSPOT_QUESTIONS : EVENT_QUESTIONS;

    setTimeout(() => {
      const firstQMsg: IMessage = {
        _id: Math.random(),
        text: questions[0].text,
        createdAt: new Date(),
        user: BOT_USER,
      };
      setMessages(prev => GiftedChat.append(prev, [firstQMsg]));
      setCurrentQuestionIndex(0);
    }, 600);
  }, []);

  const onSend = useCallback(
    (newMessages: IMessage[] = []) => {
      if (phase !== 'collecting' || setupType === null) {
        return;
      }

      const activeType = setupType;
      const userMessage = newMessages[0];
      setMessages(prev => GiftedChat.append(prev, newMessages));

      const questions = activeType === 'hotspot' ? HOTSPOT_QUESTIONS : EVENT_QUESTIONS;
      const currentQ = questions[currentQuestionIndex];
      const updatedAnswers = { ...answers, [currentQ.field]: userMessage.text };
      setAnswers(updatedAnswers);

      setTimeout(() => {
        const nextIndex = currentQuestionIndex + 1;

        if (nextIndex < questions.length) {
          const botMsg: IMessage = {
            _id: Math.random(),
            text: questions[nextIndex].text,
            createdAt: new Date(),
            user: BOT_USER,
          };
          setMessages(prev => GiftedChat.append(prev, [botMsg]));
          setCurrentQuestionIndex(nextIndex);
        } else {
          const summaryMsg: IMessage = {
            _id: Math.random(),
            text: buildSummaryText(activeType, updatedAnswers),
            createdAt: new Date(),
            user: BOT_USER,
          };
          setMessages(prev => GiftedChat.append(prev, [summaryMsg]));
          setPhase('done');
        }
      }, 800);
    },
    [phase, setupType, currentQuestionIndex, answers],
  );

  const onQuickReply = useCallback(
    (replies: any) => {
      const value = replies[0].value;

      if (phase === 'intro') {
        const userMsg: IMessage = {
          _id: Math.random(),
          text: replies[0].title,
          createdAt: new Date(),
          user: { _id: 1, name: 'You' },
        };
        setMessages(prev => GiftedChat.append(prev, [userMsg]));
        handleTypeSelection(value as SetupType);
      } else {
        const message: IMessage = {
          _id: Math.random(),
          text: value,
          createdAt: new Date(),
          user: { _id: 1, name: 'You' },
        };
        onSend([message]);
      }
    },
    [phase, handleTypeSelection, onSend],
  );

  const handleExit = () => {
    setMessages([]);
    setAnswers({});
    setPhase('intro');
    setSetupType(null);
    setCurrentQuestionIndex(0);
    setInputText('');
    navigate('cheetahMode');
  };

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text) {
      return;
    }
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
      <View
        style={[
          styles.inputCheetahCircle,
          { width: scale(36), height: scale(36), borderRadius: scale(18) },
        ]}
      >
        <Text style={{ fontSize: scale(18) }}>🐆</Text>
      </View>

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
  const showInput = phase === 'collecting';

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
            renderInputToolbar={showInput ? renderInputToolbar : () => null}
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
          {phase === 'done' && (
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
