import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Upload() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Add Soul</Text>
        <TouchableOpacity>
          <Ionicons name="flash-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.cameraPlaceholder}>
        <View style={styles.recordOuter}>
          <View style={styles.recordInner} />
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerTab}><Text style={styles.activeText}>Photo</Text></TouchableOpacity>
        <TouchableOpacity style={styles.footerTab}><Text style={styles.inactiveText}>Video</Text></TouchableOpacity>
        <TouchableOpacity style={styles.footerTab}><Text style={styles.inactiveText}>Live</Text></TouchableOpacity>
      </View>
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
    alignItems: 'center',
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#rgba(255, 255, 255, 0.4',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 50,
  },
  recordInner: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#EE1D52',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  footerTab: {
    marginHorizontal: 15,
  },
  activeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  inactiveText: {
    color: '#rgba(255, 255, 255, 0.6)',
  },
});
