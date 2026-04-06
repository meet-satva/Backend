import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Inbox() {
  const notifications = [
    { id: 1, user: 'John Doe', action: 'liked your video', time: '2h' },
    { id: 2, user: 'Jane Smith', action: 'commented: "Love this!"', time: '5h' },
    { id: 3, user: 'Travel Guru', action: 'started following you', time: '1d' },
    { id: 4, user: 'Alex Adventurer', action: 'shared your video', time: '2d' },
    { id: 5, user: 'Chef Mario', action: 'liked your video', time: '3d' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inbox</Text>
        <Ionicons name="chatbox-ellipses" size={24} color="#fff" />
      </View>

      <ScrollView style={styles.list}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityTitle}>Activity</Text>
          <TouchableOpacity>
            <Text style={styles.allActivity}>All activity</Text>
          </TouchableOpacity>
        </View>

        {notifications.map((item) => (
          <TouchableOpacity key={item.id} style={styles.notificationItem}>
            <View style={styles.avatar} />
            <View style={styles.textContainer}>
              <Text style={styles.notifText}>
                <Text style={styles.bold}>{item.user}</Text> {item.action}
              </Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
            <View style={styles.videoThumbnail} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#222',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  list: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    alignItems: 'center',
  },
  activityTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  allActivity: {
    color: '#EE1D52',
    fontSize: 14,
  },
  notificationItem: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#333',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  notifText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 18,
  },
  bold: {
    fontWeight: 'bold',
  },
  time: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  videoThumbnail: {
    width: 40,
    height: 54,
    backgroundColor: '#222',
    borderRadius: 4,
    marginLeft: 10,
  },
});
