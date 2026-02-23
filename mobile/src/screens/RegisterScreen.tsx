/**
 * Registration screen - capture and register face
 */
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import CameraCapture from '../components/CameraCapture';
import { registerFace } from '../api';
import RNFS from 'react-native-fs';

export default function RegisterScreen() {
    const [showCamera, setShowCamera] = useState(false);
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);

    const handlePhotoTaken = async (photoPath: string) => {
        setShowCamera(false);
        setLoading(true);

        try {
            // Upload photo to backend
            const response = await registerFace(`file://${photoPath}`, userId || undefined);

            // PRIVACY: Delete photo immediately after upload
            await RNFS.unlink(photoPath);
            console.log('✅ Photo deleted from device');

            Alert.alert(
                'Success',
                `Face registered successfully!\nID: ${response.id}`,
                [{ text: 'OK', onPress: () => setUserId('') }]
            );

        } catch (error: any) {
            // Delete photo even if upload failed
            try {
                await RNFS.unlink(photoPath);
            } catch (e) {
                console.error('Failed to delete photo:', e);
            }

            Alert.alert(
                'Error',
                error.response?.data?.detail || 'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    if (showCamera) {
        return <CameraCapture onPhotoTaken={handlePhotoTaken} buttonText="Register Face" />;
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.title}>Register New Face</Text>
                <Text style={styles.subtitle}>
                    Capture a clear photo of your face to register in the system
                </Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.label}>User ID (Optional)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter user ID"
                    placeholderTextColor="#666"
                    value={userId}
                    onChangeText={setUserId}
                    editable={!loading}
                />

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={() => setShowCamera(true)}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text style={styles.buttonText}>📸 Open Camera</Text>
                        </>
                    )}
                </TouchableOpacity>

                <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>🔒 Privacy Guarantee</Text>
                    <Text style={styles.infoText}>
                        • Photos are processed in-memory only{'\n'}
                        • Images are never stored on server{'\n'}
                        • Only facial embeddings are saved{'\n'}
                        • Photos deleted from device after upload
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0F',
    },
    content: {
        padding: 20,
    },
    header: {
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#999',
        lineHeight: 20,
    },
    card: {
        backgroundColor: '#1A1A24',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    label: {
        fontSize: 14,
        color: '#999',
        marginBottom: 8,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#0F0F18',
        borderRadius: 12,
        padding: 16,
        color: '#fff',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#8A50FF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#8A50FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    infoBox: {
        marginTop: 24,
        padding: 16,
        backgroundColor: 'rgba(138, 80, 255, 0.1)',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#8A50FF',
    },
    infoTitle: {
        color: '#8A50FF',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    infoText: {
        color: '#999',
        fontSize: 13,
        lineHeight: 20,
    },
});
