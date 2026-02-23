import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from 'react-native';
import CameraCapture from '../components/CameraCapture';
import { markAttendance, checkTodayAttendance } from '../api';
import RNFS from 'react-native-fs';

interface AttendanceScreenProps {
    user: any;
}

export default function AttendanceScreen({ user }: AttendanceScreenProps) {
    const [showCamera, setShowCamera] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alreadyMarked, setAlreadyMarked] = useState(false);
    const [attendanceInfo, setAttendanceInfo] = useState<any>(null);

    useEffect(() => {
        checkIfMarkedToday();
    }, []);

    const checkIfMarkedToday = async () => {
        try {
            const response = await checkTodayAttendance();
            setAlreadyMarked(response.marked);
            setAttendanceInfo(response.attendance);
        } catch (error) {
            console.error('Failed to check attendance:', error);
        }
    };

    const handleCapture = async (photoPath: string) => {
        setShowCamera(false);
        setLoading(true);

        try {
            // Mark attendance with photo
            const response = await markAttendance(photoPath);

            // Delete photo immediately
            await RNFS.unlink(photoPath);

            if (response.success) {
                Alert.alert(
                    '✅ Attendance Marked!',
                    `${response.message}\n\nEmployee: ${user.name}\nConfidence: ${(response.attendance.confidence * 100).toFixed(1)}%`,
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                setAlreadyMarked(true);
                                setAttendanceInfo(response.attendance);
                            },
                        },
                    ]
                );
            } else {
                Alert.alert('❌ Failed', response.message);
            }
        } catch (error: any) {
            // Delete photo even on error
            try {
                await RNFS.unlink(photoPath);
            } catch (e) { }

            Alert.alert(
                'Error',
                error.response?.data?.detail || 'Failed to mark attendance'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setShowCamera(false);
    };

    if (showCamera) {
        return (
            <CameraCapture
                onCapture={handleCapture}
                onCancel={handleCancel}
            />
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>📸 Mark Attendance</Text>
                <Text style={styles.subtitle}>Use camera to mark your attendance</Text>
            </View>

            <View style={styles.userCard}>
                <Text style={styles.userName}>👤 {user.name}</Text>
                <Text style={styles.userInfo}>ID: {user.employee_id}</Text>
                <Text style={styles.userInfo}>Department: {user.department || 'N/A'}</Text>
            </View>

            {alreadyMarked && attendanceInfo ? (
                <View style={styles.statusCard}>
                    <Text style={styles.statusIcon}>✅</Text>
                    <Text style={styles.statusTitle}>Attendance Already Marked</Text>
                    <Text style={styles.statusText}>
                        Marked at: {new Date(attendanceInfo.timestamp).toLocaleTimeString()}
                    </Text>
                    <Text style={styles.statusSubtext}>
                        You can only mark attendance once per day
                    </Text>
                </View>
            ) : (
                <>
                    <View style={styles.infoCard}>
                        <Text style={styles.infoTitle}>📋 Instructions</Text>
                        <Text style={styles.infoText}>1. Click "Take Selfie" button</Text>
                        <Text style={styles.infoText}>2. Position your face in the frame</Text>
                        <Text style={styles.infoText}>3. Capture a clear photo</Text>
                        <Text style={styles.infoText}>4. Photo will be deleted immediately</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={() => setShowCamera(true)}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>📸 Take Selfie</Text>
                        )}
                    </TouchableOpacity>
                </>
            )}

            <View style={styles.privacyBadge}>
                <Text style={styles.privacyIcon}>🔒</Text>
                <View>
                    <Text style={styles.privacyTitle}>Privacy Guaranteed</Text>
                    <Text style={styles.privacyText}>
                        Photo deleted immediately • Never stored • Only face data used
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0a0f',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
    },
    userCard: {
        backgroundColor: '#1a1a24',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    userInfo: {
        fontSize: 14,
        color: '#aaa',
        marginTop: 4,
    },
    statusCard: {
        backgroundColor: 'rgba(72, 187, 120, 0.1)',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(72, 187, 120, 0.3)',
        marginBottom: 24,
    },
    statusIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#48bb78',
        marginBottom: 8,
    },
    statusText: {
        fontSize: 14,
        color: '#aaa',
        marginBottom: 4,
    },
    statusSubtext: {
        fontSize: 12,
        color: '#666',
        marginTop: 8,
    },
    infoCard: {
        backgroundColor: '#1a1a24',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    infoText: {
        fontSize: 14,
        color: '#aaa',
        marginTop: 8,
    },
    button: {
        backgroundColor: '#8a50ff',
        borderRadius: 16,
        padding: 18,
        alignItems: 'center',
        shadowColor: '#8a50ff',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    privacyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 'auto',
        padding: 16,
        backgroundColor: 'rgba(138, 80, 255, 0.1)',
        borderRadius: 12,
        gap: 12,
    },
    privacyIcon: {
        fontSize: 32,
    },
    privacyTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    privacyText: {
        fontSize: 11,
        color: '#888',
    },
});
