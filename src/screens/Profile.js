import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const columnWidth = width / 3;

export default function Profile() {
  const stats = [
    { label: 'Following', value: '128' },
    { label: 'Followers', value: '4.5M' },
    { label: 'Likes', value: '12.2M' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="person-add-outline" size={24} color="#fff" />
        <Text style={styles.headerTitle}>Alex Adventurer</Text>
        <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar} />
            <Text style={styles.profileHandle}>@alex_adventurer</Text>
          </View>

          <View style={styles.statsContainer}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statItem}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.buttonText}>Edit profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallButton}>
              <Ionicons name="bookmark-outline" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={styles.bio}>Digital nomad exploring the world one city at a time. 🌍✨ #travel #lifestyle</Text>
        </View>

        <View style={styles.tabsContainer}>
          <TouchableOpacity style={[styles.tabItem, styles.activeTab]}>
            <Ionicons name="grid-outline" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem}>
            <Ionicons name="heart-outline" size={20} color="#888" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem}>
            <Ionicons name="lock-closed-outline" size={20} color="#888" />
          </TouchableOpacity>
        </View>

        <View style={styles.gridContainer}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((item) => (
            <View key={item} style={styles.gridItem}>
              <View style={styles.postThumbnail} />
              <View style={styles.viewCountContainer}>
                <Ionicons name="play-outline" size={12} color="#fff" />
                <Text style={styles.viewCountText}>1.2M</Text>
              </View>
            </View>
          ))}
        </View>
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
    alignItems: 'center',
    borderBottomWidth: 0.2,
    borderBottomColor: '#222',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileSection: {
    alignItems: 'center',
    paddingTop: 20,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#333',
    marginBottom: 10,
  },
  profileHandle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    marginHorizontal: 15,
  },
  statValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  editButton: {
    backgroundColor: '#333',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 4,
    marginRight: 10,
  },
  smallButton: {
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  bio: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 50,
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#222',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#fff',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    width: columnWidth,
    height: columnWidth * 1.3,
    borderWidth: 0.5,
    borderColor: '#000',
  },
  postThumbnail: {
    flex: 1,
    backgroundColor: '#222',
  },
  viewCountContainer: {
    position: 'absolute',
    bottom: 5,
    left: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewCountText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 3,
  },
});
