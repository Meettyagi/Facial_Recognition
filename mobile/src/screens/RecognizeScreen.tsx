/**
 * Recognition screen - capture and recognize face
 */
import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import CameraCapture from '../components/CameraCapture';
import { recognizeFace } from '../api';
import RNFS from 'react-native-fs';

export default function RecognizeScreen() {
    const [showCamera, setShowCamera] = useState(false);
    const [threshold, setThreshold] = useState(0.5);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handlePhotoTaken = async (photoPath: string) => {
        setShowCamera(false);
        setLoading(true);

        try {
            // Upload photo to backend for recognition
            const response = await recognizeFace(`file://${photoPath}`, threshold);

            // PRIVACY: Delete photo immediately after upload
            await RNFS.unlink(photoPath);
            console.log('✅ Photo deleted from device');

            setResult(response);

            if (response.match) {
                Alert.alert(
                    '✅ Match Found!',
                    `User ID: ${response.user_id}\nSimilarity: ${(response.similarity * 100).toFixed(2)}%`
                );
            } else {
                Alert.alert(
                    '❌ No Match',
                    `No matching face found.\nBest similarity: ${(response.similarity * 100).toFixed(2)}%`
                );
            }

        } catch (error: any) {
            // Delete photo even if recognition failed
            try {
                await RNFS.unlink(photoPath);
            } catch (e) {
                console.error('Failed to delete photo:', e);
            }

            Alert.alert(
                'Error',
                error.response?.data?.detail || 'Recognition failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    if (showCamera) {
        return <CameraCapture onPhotoTaken={handlePhotoTaken} buttonText="Recognize Face" />;
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.title}>Recognize Face</Text>
                <Text style={styles.subtitle}>
                    Capture a photo to check if this face is registered
                </Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.label}>
                    Similarity Threshold: {threshold.toFixed(2)}
                </Text>
                <View style={styles.thresholdContainer}>
                    <TouchableOpacity
                        style={styles.thresholdButton}
                        onPress={() => setThreshold(Math.max(0.3, threshold - 0.05))}
                    >
                        <Text style={styles.thresholdButtonText}>−</Text>
                    </TouchableOpacity>
                    <View style={styles.thresholdValue}>
                        <Text style={styles.thresholdValueText}>{threshold.toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.thresholdButton}
                        onPress={() => setThreshold(Math.min(0.9, threshold + 0.05))}
                    >
                        <Text style={styles.thresholdButtonText}>+</Text>
                    </TouchableOpacity>
                </View>
                <Text style={styles.thresholdHint}>
                    Lower = more lenient, Higher = more strict
                </Text>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={() => setShowCamera(true)}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>🔍 Open Camera</Text>
                    )}
                </TouchableOpacity>

                {result && (
                    <View style={[styles.resultBox, result.match ? styles.resultSuccess : styles.resultInfo]}>
                        <Text style={styles.resultTitle}>
                            {result.match ? '✅ Match Found!' : '❌ No Match'}
                        </Text>
                        <Text style={styles.resultText}>{result.message}</Text>
                        {result.match && (
                            <Text style={styles.resultDetail}>User ID: {result.user_id}</Text>
                        )}
                        <Text style={styles.resultDetail}>
                            Similarity: {(result.similarity * 100).toFixed(2)}%
                        </Text>
                    </View>
                )}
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
        marginBottom: 12,
        fontWeight: '500',
    },
    thresholdContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    thresholdButton: {
        backgroundColor: '#0F0F18',
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    thresholdButtonText: {
        color: '#8A50FF',
        fontSize: 24,
        fontWeight: '600',
    },
    thresholdValue: {
        backgroundColor: '#0F0F18',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 12,
        marginHorizontal: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    thresholdValueText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '600',
    },
    thresholdHint: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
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
    resultBox: {
        marginTop: 24,
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
    },
    resultSuccess: {
        backgroundColor: 'rgba(72, 187, 120, 0.1)',
        borderLeftColor: '#48BB78',
    },
    resultInfo: {
        backgroundColor: 'rgba(66, 153, 225, 0.1)',
        borderLeftColor: '#4299E1',
    },
    resultTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    resultText: {
        color: '#999',
        fontSize: 14,
        marginBottom: 4,
    },
    resultDetail: {
        color: '#666',
        fontSize: 12,
        marginTop: 4,
    },
});
