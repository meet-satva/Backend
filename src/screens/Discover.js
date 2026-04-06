import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Discover() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor="#888"
        />
        <Ionicons name="scan" size={20} color="#fff" />
      </View>
      <ScrollView>
        <TrendingSection title="Trending Hashtags" />
        <TrendingSection title="Suggested accounts" />
        <TrendingSection title="Trending sounds" />
      </ScrollView>
    </SafeAreaView>
  );
}

const TrendingSection = ({ title }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
      {[1, 2, 3, 4, 5].map((item) => (
        <View key={item} style={styles.placeholderCard} />
      ))}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginVertical: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#222',
    color: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 4,
    marginRight: 10,
  },
  section: {
    marginTop: 20,
    paddingLeft: 15,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  placeholderCard: {
    width: 100,
    height: 140,
    backgroundColor: '#222',
    marginRight: 10,
    borderRadius: 8,
  },
});
