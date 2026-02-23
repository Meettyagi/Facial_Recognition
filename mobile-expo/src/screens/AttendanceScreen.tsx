import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Button,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { markAttendance, checkTodayAttendance } from '../api';
import * as FileSystem from 'expo-file-system';

interface AttendanceScreenProps {
    user: any;
}

export default function AttendanceScreen({ user }: AttendanceScreenProps) {
    const [showCamera, setShowCamera] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alreadyMarked, setAlreadyMarked] = useState(false);
    const [attendanceInfo, setAttendanceInfo] = useState<any>(null);
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<CameraView>(null);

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

    const takePicture = async () => {
        if (cameraRef.current) {
            setLoading(true);
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    base64: false,
                    quality: 0.7,
                });

                if (photo?.uri) {
                    handleCapture(photo.uri);
                }
            } catch (e) {
                console.error(e);
                setLoading(false);
            }
        }
    };

    const handleCapture = async (photoUri: string) => {
        setShowCamera(false);

        try {
            // Mark attendance with photo
            const response = await markAttendance(photoUri);

            // Delete photo immediately (Expo caches it, this explicitly clears it if possible, 
            // though FS.deleteAsync is mainly for documents/app folders. Expo Camera cache is tmp.)
            try {
                await FileSystem.deleteAsync(photoUri, { idempotent: true });
            } catch (e) {
                // ignore
            }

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
            Alert.alert(
                'Error',
                error.response?.data?.detail || 'Failed to mark attendance'
            );
        } finally {
            setLoading(false);
        }
    };

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.message}>We need your permission to show the camera</Text>
                    <Button onPress={requestPermission} title="grant permission" />
                </View>
            </View>
        );
    }

    if (showCamera) {
        return (
            <View style={styles.cameraContainer}>
                <CameraView style={styles.camera} facing="front" ref={cameraRef}>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCamera(false)}>
                            <Text style={styles.text}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                            {loading ? <ActivityIndicator color="#000" /> : <View style={styles.captureInner} />}
                        </TouchableOpacity>
                    </View>
                </CameraView>
            </View>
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
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
        color: '#fff',
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    camera: {
        flex: 1,
    },
    buttonContainer: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: 'transparent',
        marginBottom: 40,
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        paddingHorizontal: 20,
    },
    cancelButton: {
        padding: 10,
        alignSelf: 'flex-end',
    },
    captureButton: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        alignSelf: 'center',
    },
    captureInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#000',
    },
    text: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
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
