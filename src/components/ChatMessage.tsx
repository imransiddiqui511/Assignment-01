// src/components/ChatMessage.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS,
    FadeIn,
    FadeOut,
    LinearTransition
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useChatStore } from '../store/chatStore';
import { Message, FeedbackType } from '../types/chat';

const EMOJIS: string[] = ['🙏', '✨', '🌙'];

interface Props {
    message: Message;
}

const ChatMessage: React.FC<Props> = ({ message }) => {
    const setReplyingTo = useChatStore((state) => state.setReplyingTo);

    const [showReactions, setShowReactions] = useState<boolean>(false);
    const [reaction, setReaction] = useState<string | null>(null);

    const [feedbackState, setFeedbackState] = useState<FeedbackType>(message.feedbackType || null);
    const [chipSelected, setChipSelected] = useState<string | null>(null);

    const translateX = useSharedValue<number>(0);

    const replyIconAnimatedStyle = useAnimatedStyle(() => {
        const progress = Math.max(0, Math.min(1, translateX.value / 80));
        return {
            opacity: progress,
            transform: [{ scale: 0.8 + 0.4 * progress }],
        };
    });

    const panGesture = Gesture.Pan()
        .activeOffsetX([-10, 10])
        .onUpdate((event) => {
            if (event.translationX > 0 && event.translationX < 80) {
                translateX.value = event.translationX;
            }
        })
        .onEnd(() => {
            if (translateX.value > 50) {
                runOnJS(setReplyingTo)(message.id);
            }
            translateX.value = withSpring(0);
        });

    const longPressGesture = Gesture.LongPress()
        .minDuration(400)
        .onStart(() => {
            runOnJS(setShowReactions)(true);
        });

    const composedGestures = Gesture.Simultaneous(panGesture, longPressGesture);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    return (
        <View style={styles.container}>
            {/* Reply icon revealed while swiping right */}
            <Animated.View style={[styles.replyIconContainer, replyIconAnimatedStyle]} pointerEvents="none">
                <Text style={styles.replyIcon}>↩️</Text>
            </Animated.View>
            {showReactions && (
                <Animated.View entering={FadeIn.springify()} exiting={FadeOut} style={styles.reactionBar}>
                    {EMOJIS.map(emoji => (
                        <TouchableOpacity key={emoji} onPress={() => { setReaction(emoji); setShowReactions(false); }}>
                            <Text style={styles.emoji}>{emoji}</Text>
                        </TouchableOpacity>
                    ))}
                </Animated.View>
            )}

            <GestureDetector gesture={composedGestures}>
                <Animated.View style={[styles.bubble, String(message.type) === 'user' ? styles.userBubble : styles.otherBubble, animatedStyle]}>
                    <Text style={styles.sender}>{message.sender}</Text>
                    <Text style={styles.text}>{message.text}</Text>
                    {reaction && <Text style={styles.selectedReaction}>{reaction}</Text>}
                </Animated.View>
            </GestureDetector>

            {String(message.type) === 'ai' && message.hasFeedback && (
                <Animated.View layout={LinearTransition.springify()} style={styles.feedbackContainer}>
                    <View style={styles.likeDislikeRow}>
                        <TouchableOpacity onPress={() => setFeedbackState('liked')}><Text style={{ opacity: feedbackState === 'liked' ? 1 : 0.5 }}>👍</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => setFeedbackState('disliked')}><Text style={{ opacity: feedbackState === 'disliked' ? 1 : 0.5 }}>👎</Text></TouchableOpacity>
                    </View>

                    {feedbackState === 'disliked' && (
                        <Animated.View entering={FadeIn} exiting={FadeOut} layout={LinearTransition.springify()} style={styles.chipsContainer}>
                            {['Inaccurate', 'Too Vague', 'Too Long'].map(chip => (
                                <TouchableOpacity key={chip} style={[styles.chip, chipSelected === chip && styles.chipActive]} onPress={() => setChipSelected(chip)}>
                                    <Text style={styles.chipText}>{chip}</Text>
                                </TouchableOpacity>
                            ))}
                        </Animated.View>
                    )}
                </Animated.View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginVertical: 8, paddingHorizontal: 16 },
    bubble: { padding: 12, borderRadius: 16, maxWidth: '80%' },
    userBubble: { backgroundColor: '#DCF8C6', alignSelf: 'flex-end' },
    otherBubble: { backgroundColor: '#E5E5EA', alignSelf: 'flex-start' },
    sender: { fontSize: 12, color: '#666', marginBottom: 4 },
    text: { fontSize: 16, color: '#000' },
    reactionBar: { position: 'absolute', top: -30, left: 20, flexDirection: 'row', backgroundColor: '#fff', padding: 8, borderRadius: 20, elevation: 5, zIndex: 10 },
    emoji: { fontSize: 20, marginHorizontal: 5 },
    selectedReaction: { position: 'absolute', bottom: -10, right: 10, fontSize: 16, backgroundColor: '#fff', borderRadius: 10, overflow: 'hidden' },
    feedbackContainer: { marginTop: 8, alignSelf: 'flex-start' },
    likeDislikeRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
    chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { borderWidth: 1, borderColor: '#ccc', borderRadius: 16, paddingVertical: 4, paddingHorizontal: 10 },
    chipActive: { backgroundColor: '#ccc' },
    chipText: { fontSize: 12 },
    replyIconContainer: { position: 'absolute', left: 8, top: 12, width: 40, height: 40, justifyContent: 'center', alignItems: 'center', zIndex: 5 },
    replyIcon: { fontSize: 18 }
});

export default ChatMessage;