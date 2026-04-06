import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Dimensions, Modal, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Post from '../components/Post';
import { MOCK_POSTS } from '../data/mockData';

const { width, height } = Dimensions.get('window');

export default function HomeFeed() {
  const [showComments, setShowComments] = useState(false);

  const toggleComments = () => setShowComments(!showComments);

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_POSTS}
        renderItem={({ item }) => (
          <Post post={item} onCommentPress={toggleComments} />
        )}
        keyExtractor={(item) => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        decelerationRate="fast"
      />
      
      {/* Top Navigation Overlay */}
      <SafeAreaView style={styles.topNavigation}>
        <TouchableOpacity>
          <Ionicons name="tv-outline" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.topTabs}>
          <TouchableOpacity style={styles.tabItem}>
            <Text style={styles.tabTextInactive}>Following</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabItem, styles.activeTab]}>
            <Text style={styles.tabText}>For You</Text>
            <View style={styles.activeIndicator} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity>
          <Ionicons name="search" size={24} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>

      {/* Mock Comments Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showComments}
        onRequestClose={toggleComments}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={toggleComments}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.commentCount}>1.2K comments</Text>
              <TouchableOpacity onPress={toggleComments}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.commentsList}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
                <View key={item} style={styles.commentItem}>
                  <View style={styles.commentAvatar} />
                  <View style={styles.commentTextContainer}>
                    <Text style={styles.commentUser}>User_{item}</Text>
                    <Text style={styles.commentText}>Wow, this looks amazing! 😍 #tiktokclone #reactnative</Text>
                    <View style={styles.commentFooter}>
                      <Text style={styles.commentTime}>2h</Text>
                      <Text style={styles.commentReply}>Reply</Text>
                    </View>
                  </View>
                  <Ionicons name="heart-outline" size={16} color="#888" />
                </View>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  topNavigation: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  topTabs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    marginHorizontal: 10,
    alignItems: 'center',
  },
  tabText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabTextInactive: {
    color: '#rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    fontWeight: 'bold',
  },
  activeIndicator: {
    width: 20,
    height: 2,
    backgroundColor: '#fff',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    height: height * 0.7,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    paddingHorizontal: 15,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  commentCount: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  commentsList: {
    flex: 1,
  },
  commentItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  commentAvatar: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#eee',
    marginRight: 12,
  },
  commentTextContainer: {
    flex: 1,
  },
  commentUser: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 2,
  },
  commentText: {
    fontSize: 14,
    color: '#000',
    lineHeight: 18,
  },
  commentFooter: {
    flexDirection: 'row',
    marginTop: 5,
  },
  commentTime: {
    fontSize: 12,
    color: '#888',
    marginRight: 15,
  },
  commentReply: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#888',
  },
});
