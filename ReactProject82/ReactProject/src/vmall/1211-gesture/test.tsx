import { useState } from 'react';
import React, { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';
// E:\VmallCarRN-26.1002_666\src\components\VPanGestureHandler\index.tsx
import VPanGestureHandler from './index';

const screenWidth = Dimensions.get('screen').width;

export default () => {

  const [translateY, setTranslateY] = useState(0)

  return (
    <GestureHandlerRootView>
      <VPanGestureHandler
        activeOffsetY={[-20, 20]}
        onGestureEvent={(e) => setTranslateY(e.nativeEvent.translationY)}
      >
        <Text style={{ fontSize: 20}}>{translateY}</Text>
        <ScrollView
          bounces={false}
          scrollEnabled={true}
        >
          <View style={{ width: 200, height: 1800, backgroundColor: 'red' }}>
            <Text>2342423</Text>
          </View>
        </ScrollView>
      </VPanGestureHandler>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  page: {
    width: screenWidth, // 每个页面宽度等于屏幕宽度
    height: 400, // 固定高度
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
