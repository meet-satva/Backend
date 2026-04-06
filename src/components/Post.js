import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Image, Dimensions, TouchableOpacity, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function Post({ post, onCommentPress }) {
  const [liked, setLiked] = useState(false);
  const likeScale = useRef(new Animated.Value(0)).current;

  const handleLike = () => {
    setLiked(!liked);
    if (!liked) {
      Animated.sequence([
        Animated.timing(likeScale, {
          toValue: 1.2,
          duration: 100,
          easing: Easing.bezier(0.175, 0.885, 0.32, 1.275),
          useNativeDriver: true,
        }),
        Animated.timing(likeScale, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      likeScale.setValue(0);
    }
  };

  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: post.imageUrl }} 
        style={styles.backgroundImage} 
        resizeMode="cover"
      />
      
      {/* Action Buttons (Right Side) */}
      <View style={styles.rightOverlay}>
        <View style={styles.profileContainer}>
          <Image source={{ uri: post.profilePic }} style={styles.profilePic} />
          <View style={styles.addIconContainer}>
            <Ionicons name="add" size={12} color="#fff" />
          </View>
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
          <Animated.View style={{ transform: [{ scale: liked ? likeScale : 1 }] }}>
            <Ionicons name="heart" size={40} color={liked ? '#EE1D52' : '#fff'} />
          </Animated.View>
          <Text style={styles.actionText}>{post.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onCommentPress}>
          <Ionicons name="chatbubble-ellipses" size={38} color="#fff" />
          <Text style={styles.actionText}>{post.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="arrow-redo" size={38} color="#fff" />
          <Text style={styles.actionText}>{post.shares}</Text>
        </TouchableOpacity>

        <View style={styles.recordContainer}>
          <View style={styles.recordOuter}>
            <Image source={{ uri: post.profilePic }} style={styles.recordImage} />
          </View>
        </View>
      </View>

      {/* Info Content (Bottom Left) */}
      <View style={styles.bottomOverlay}>
        <Text style={styles.username}>@{post.username}</Text>
        <Text style={styles.caption}>{post.caption}</Text>
        <View style={styles.audioContainer}>
          <Ionicons name="musical-notes" size={16} color="#fff" />
          <Text style={styles.audioText}>{post.audioName}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: width,
    height: height - 49, // Adjusting for tab bar (approximate height)
    backgroundColor: '#000',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  rightOverlay: {
    position: 'absolute',
    right: 15,
    bottom: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  profilePic: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#fff',
  },
  addIconContainer: {
    position: 'absolute',
    bottom: -8,
    backgroundColor: '#EE1D52',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 15,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
  },
  recordContainer: {
    marginTop: 10,
  },
  recordOuter: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordImage: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 25,
    left: 15,
    width: width * 0.75,
  },
  username: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 8,
  },
  caption: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  audioText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
  },
});
