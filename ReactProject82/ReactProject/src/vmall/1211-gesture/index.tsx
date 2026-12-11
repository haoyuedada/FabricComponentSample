import React, { ReactNode } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';
import { PanGestureHandler, PanGestureHandlerProps } from 'react-native-gesture-handler';

declare module 'react-native-gesture-handler' {
  interface PanGestureHandlerProps {
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
  }
}

export default function VPanGestureHandler({ children, style, ...restProps }: PanGestureHandlerProps) {
  console.log("chy VPanGestureHandler: restProps:", JSON.stringify(restProps))
  return (
    <PanGestureHandler 
      {...restProps}
      >
      <Animated.View>
        {children}
      </Animated.View>
    </PanGestureHandler>
  );
}
