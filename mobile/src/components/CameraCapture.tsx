/**
 * Camera capture component using react-native-vision-camera
 * Privacy: Photos are deleted immediately after upload
 */
import React, { useRef, useState } from 'react';
import {
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import RNFS from 'react-native-fs';

interface CameraCaptureProps {
    onPhotoTaken: (photoPath: string) => void;
    buttonText?: string;
}

export default function CameraCapture({ onPhotoTaken, buttonText = 'Capture Photo' }: CameraCaptureProps) {
    const camera = useRef<Camera>(null);
    const device = useCameraDevice('front');
    const { hasPermission, requestPermission } = useCameraPermission();
    const [isTakingPhoto, setIsTakingPhoto] = useState(false);

    const handleTakePhoto = async () => {
        if (!camera.current) {
            Alert.alert('Error', 'Camera not ready');
            return;
        }

        try {
            setIsTakingPhoto(true);

            const photo = await camera.current.takePhoto({
                flash: 'off',
                enableShutterSound: false,
            });

            // Photo path is temporary - will be deleted after upload
            onPhotoTaken(photo.path);

        } catch (error) {
            console.error('Failed to take photo:', error);
            Alert.alert('Error', 'Failed to capture photo');
        } finally {
            setIsTakingPhoto(false);
        }
    };

    if (!hasPermission) {
        return (
            <View style={styles.container}>
                <Text style={styles.permissionText}>Camera permission required</Text>
                <TouchableOpacity style={styles.button} onPress={requestPermission}>
                    <Text style={styles.buttonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!device) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#8A50FF" />
                <Text style={styles.permissionText}>Loading camera...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Camera
                ref={camera}
                style={styles.camera}
                device={device}
                isActive={true}
                photo={true}
            />

            <View style={styles.controls}>
                <TouchableOpacity
                    style={[styles.captureButton, isTakingPhoto && styles.captureButtonDisabled]}
                    onPress={handleTakePhoto}
                    disabled={isTakingPhoto}
                >
                    {isTakingPhoto ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.captureButtonText}>{buttonText}</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0F',
    },
    camera: {
        flex: 1,
    },
    controls: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    captureButton: {
        backgroundColor: '#8A50FF',
        paddingHorizontal: 40,
        paddingVertical: 16,
        borderRadius: 12,
        minWidth: 200,
        alignItems: 'center',
        shadowColor: '#8A50FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    captureButtonDisabled: {
        opacity: 0.5,
    },
    captureButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    permissionText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#8A50FF',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        alignSelf: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
