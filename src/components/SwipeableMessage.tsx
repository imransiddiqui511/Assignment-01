// src/components/SwipeableMessage.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useChatStore } from '../store/chatStore';
import { Message } from '../types/chat';

interface Props {
    message: Message;
}

const SwipeableMessage: React.FC<Props> = ({ message }) => {
    const setReplyingTo = useChatStore((state) => state.setReplyingTo);
    const translateX = useSharedValue<number>(0);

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
            translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
        });

    const animatedMessageStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                <Text style={styles.replyIcon}>↩️</Text>
            </View>

            <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.bubble, animatedMessageStyle]}>
                    <Text style={styles.sender}>{message.sender}</Text>
                    <Text style={styles.text}>{message.text}</Text>
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginVertical: 8, justifyContent: 'center' },
    iconContainer: { position: 'absolute', left: 15 },
    replyIcon: { fontSize: 24 },
    bubble: { backgroundColor: '#E5E5EA', padding: 12, borderRadius: 16, maxWidth: '80%' },
    sender: { fontSize: 12, color: '#666', marginBottom: 4 },
    text: { fontSize: 16, color: '#000' }
});

export default SwipeableMessage;