import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useTheme } from './src/ThemeContext';
import api from './src/services/api';
import LinearGradient from 'react-native-linear-gradient';

const AdminBroadcast: React.FC = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!title.trim() || !message.trim()) {
            Alert.alert('Error', 'Please fill in both title and message');
            return;
        }

        try {
            setLoading(true);
            const response = await api.broadcastNotification({
                title: title.trim(),
                message: message.trim(),
            });

            if (response.success) {
                Alert.alert('Success', response.message);
                setTitle('');
                setMessage('');
            } else {
                Alert.alert('Error', response.message || 'Failed to send broadcast');
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'An error occurred while sending');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <LinearGradient colors={[theme.colors.primary, theme.colors.primaryDark]} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Push Broadcast</Text>
                <View style={{ width: 40 }} />
            </LinearGradient>

            <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
                <View style={styles.infoCard}>
                    <Text style={styles.infoIcon}>📢</Text>
                    <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                        This message will be sent to every registered user in your application immediately.
                    </Text>
                </View>

                <Text style={[styles.label, { color: theme.colors.text }]}>Notification Title</Text>
                <TextInput
                    style={[styles.input, {
                        backgroundColor: theme.colors.card,
                        color: theme.colors.text,
                        borderColor: theme.colors.border
                    }]}
                    placeholder="e.g. Weekend Flash Sale! 🍕"
                    placeholderTextColor={theme.colors.textMuted}
                    value={title}
                    onChangeText={setTitle}
                />

                <Text style={[styles.label, { color: theme.colors.text }]}>Message Content</Text>
                <TextInput
                    style={[styles.input, styles.textArea, {
                        backgroundColor: theme.colors.card,
                        color: theme.colors.text,
                        borderColor: theme.colors.border
                    }]}
                    placeholder="e.g. Get 50% off on all burgers this weekend. Use code WEEKEND50 at checkout!"
                    placeholderTextColor={theme.colors.textMuted}
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                />

                <TouchableOpacity
                    style={[styles.sendButton, { backgroundColor: theme.colors.primary }]}
                    onPress={handleSend}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.sendButtonText}>🚀 Send Broadcast Now</Text>
                    )}
                </TouchableOpacity>

                <Text style={[styles.disclaimer, { color: theme.colors.textMuted }]}>
                    Note: This action cannot be undone. Please review your message carefully before sending.
                </Text>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    backButtonText: {
        fontSize: 24,
        color: '#FFFFFF',
    },
    content: {
        padding: 20,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3498DB15',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    infoIcon: {
        fontSize: 32,
        marginRight: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        borderRadius: 12,
        padding: 16,
        fontSize: 15,
        marginBottom: 20,
        borderWidth: 1,
    },
    textArea: {
        height: 150,
        paddingTop: 16,
    },
    sendButton: {
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    sendButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disclaimer: {
        fontSize: 12,
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 18,
    },
});

export default AdminBroadcast;
