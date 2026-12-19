import { useState } from 'react';
import { ScrollView, View, Animated, Text } from 'react-native';
import { PanGestureHandler, GestureHandlerRootView } from 'react-native-gesture-handler';

export default function Repro() {
    const [translationY, setTranslationY] = useState(0);
    // return (
    //     <View style={{ width: 100, height: 200, backgroundColor: 'green' }}></View>
    // )
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <PanGestureHandler onGestureEvent={(e) => { setTranslationY(e.nativeEvent.translationY) }}>
                <Animated.View>
                    <View
                        style={{ width: 200, height: 200, backgroundColor: 'red' }}
                    >
                    </View>
                    <ScrollView
                        bounces={false}
                        scrollEnabled={true}>
                        <View
                            style={{ width: "100%", height: 200, backgroundColor: 'blue' }}
                        >
                        </View>
                        <Text>{translationY}</Text>
                    </ScrollView>
                </Animated.View>
            </PanGestureHandler>
        </GestureHandlerRootView>
    );
}
