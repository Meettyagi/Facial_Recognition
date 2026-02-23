import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import AttendanceScreen from './src/screens/AttendanceScreen';
import AttendanceHistoryScreen from './src/screens/AttendanceHistoryScreen';
import { getUser, clearAuth } from './src/utils/auth';

type Tab = 'attendance' | 'history';

export default function App() {
    const [user, setUser] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<Tab>('attendance');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const storedUser = await getUser();
            if (storedUser) {
                setUser(storedUser);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoginSuccess = (userData: any) => {
        setUser(userData);
    };

    const handleLogout = async () => {
        await clearAuth();
        setUser(null);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    if (!user) {
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>🎯 Attendance App</Text>
                    <Text style={styles.headerSubtitle}>Welcome, {user.name}</Text>
                </View>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>🚪 Logout</Text>
                </TouchableOpacity>
            </View>

            {/* Tab Content */}
            <View style={styles.content}>
                {activeTab === 'attendance' && <AttendanceScreen user={user} />}
                {activeTab === 'history' && <AttendanceHistoryScreen />}
            </View>

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity
                    style={[styles.navButton, activeTab === 'attendance' && styles.navButtonActive]}
                    onPress={() => setActiveTab('attendance')}
                >
                    <Text style={[styles.navIcon, activeTab === 'attendance' && styles.navIconActive]}>
                        📸
                    </Text>
                    <Text style={[styles.navText, activeTab === 'attendance' && styles.navTextActive]}>
                        Attendance
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.navButton, activeTab === 'history' && styles.navButtonActive]}
                    onPress={() => setActiveTab('history')}
                >
                    <Text style={[styles.navIcon, activeTab === 'history' && styles.navIconActive]}>
                        📋
                    </Text>
                    <Text style={[styles.navText, activeTab === 'history' && styles.navTextActive]}>
                        History
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0a0f',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0a0a0f',
    },
    loadingText: {
        fontSize: 16,
        color: '#888',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    logoutButton: {
        padding: 8,
        paddingHorizontal: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    logoutText: {
        fontSize: 12,
        color: '#fff',
    },
    content: {
        flex: 1,
    },
    bottomNav: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#333',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    navButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navButtonActive: {
        backgroundColor: 'rgba(138, 80, 255, 0.1)',
    },
    navIcon: {
        fontSize: 24,
        marginBottom: 4,
        opacity: 0.5,
    },
    navIconActive: {
        opacity: 1,
    },
    navText: {
        fontSize: 12,
        color: '#888',
    },
    navTextActive: {
        color: '#8a50ff',
        fontWeight: '600',
    },
});
