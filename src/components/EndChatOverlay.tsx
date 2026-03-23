// src/components/EndChatOverlay.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

interface Props {
    onDismiss: () => void;
}

const EndChatOverlay: React.FC<Props> = ({ onDismiss }) => {
    const [rating, setRating] = useState<number>(0);

    const handleSubmit = () => {
        Alert.alert("Thank You!", "Your rating has been successfully captured.", [
            { text: "OK", onPress: onDismiss }
        ]);
    };

    return (
        <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} style={styles.overlay}>
            <View style={styles.modal}>
                <Text style={styles.title}>End of Session</Text>
                <Text style={styles.subtitle}>Please rate your experience with Astrologer Vikram 🌙✨</Text>

                <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                            <Text style={[styles.star, rating >= star ? styles.starSelected : null]}>★</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, rating === 0 && styles.submitDisabled]}
                    disabled={rating === 0}
                    onPress={handleSubmit}
                >
                    <Text style={styles.submitText}>Submit Rating</Text>
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.6)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
    modal: { backgroundColor: '#FFF', padding: 24, borderRadius: 20, width: '85%', alignItems: 'center' },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
    subtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
    starsContainer: { flexDirection: 'row', gap: 10, marginBottom: 24 },
    star: { fontSize: 40, color: '#E5E5EA' },
    starSelected: { color: '#FFD700' },
    submitButton: { backgroundColor: '#6200EE', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25 },
    submitDisabled: { backgroundColor: '#ccc' },
    submitText: { color: '#FFF', fontWeight: 'bold' }
});

export default EndChatOverlay;