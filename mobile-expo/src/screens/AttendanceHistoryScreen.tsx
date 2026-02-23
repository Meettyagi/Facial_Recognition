import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { getAttendanceHistory } from '../api';

export default function AttendanceHistoryScreen() {
    const [records, setRecords] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const response = await getAttendanceHistory(30);
            setRecords(response.records);
        } catch (error) {
            console.error('Failed to load history:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadHistory();
    };

    const renderItem = ({ item }: any) => (
        <View style={styles.recordCard}>
            <View style={styles.recordHeader}>
                <Text style={styles.recordDate}>{item.date}</Text>
                <Text style={styles.recordStatus}>✅ {item.status}</Text>
            </View>
            <Text style={styles.recordTime}>
                🕐 {new Date(item.timestamp).toLocaleTimeString()}
            </Text>
            <Text style={styles.recordConfidence}>
                Confidence: {(item.confidence * 100).toFixed(1)}%
            </Text>
            {item.location && (
                <Text style={styles.recordLocation}>
                    📍 {item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}
                </Text>
            )}
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8a50ff" />
                <Text style={styles.loadingText}>Loading history...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>📋 Attendance History</Text>
                <Text style={styles.subtitle}>Last 30 days</Text>
            </View>

            {records.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>📭</Text>
                    <Text style={styles.emptyText}>No attendance records yet</Text>
                </View>
            ) : (
                <FlatList
                    data={records}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#8a50ff"
                        />
                    }
                />
            )}
        </View>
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
        marginTop: 16,
        fontSize: 16,
        color: '#888',
    },
    header: {
        padding: 20,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
    },
    list: {
        padding: 16,
    },
    recordCard: {
        backgroundColor: '#1a1a24',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    recordHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    recordDate: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    recordStatus: {
        fontSize: 14,
        color: '#48bb78',
    },
    recordTime: {
        fontSize: 14,
        color: '#aaa',
        marginTop: 4,
    },
    recordConfidence: {
        fontSize: 13,
        color: '#8a50ff',
        marginTop: 4,
    },
    recordLocation: {
        fontSize: 12,
        color: '#666',
        marginTop: 4,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 16,
        color: '#666',
    },
});
