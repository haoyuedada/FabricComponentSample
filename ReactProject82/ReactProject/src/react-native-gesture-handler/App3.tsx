import 'react-native-gesture-handler'
import React from 'react'
import {
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity as RNTouchable,
  View,
} from 'react-native'
import {
  GestureHandlerRootView,
  TouchableOpacity as RNGHTouchable,
} from 'react-native-gesture-handler'

// true：复现场景；false：移除内层 RNGH 按钮，作为对照。
const USE_RNGH = true
const ITEMS = Array.from({ length: 20 }, (_, index) => index)

export default class GestureDemo extends React.Component {
  state = {
    dragIndex: -1,
    dx: 0,
    dy: 0,
    scrollEnabled: true,
  }

  dragging = -1
  moved = false

  log = message => console.log('[GestureDemo]', message)

  finish = reason => {
    if (this.dragging !== -1) {
      this.log(`item ${this.dragging}: ${reason}`)
    }
    this.dragging = -1
    this.moved = false
    this.setState({
      dragIndex: -1,
      dx: 0,
      dy: 0,
      scrollEnabled: true,
    })
  }

  pan = PanResponder.create({
    // 与原页面一致：长按后在 MOVE capture 中接管。
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => false,
    onMoveShouldSetPanResponder: () => this.dragging !== -1,
    onMoveShouldSetPanResponderCapture: () => this.dragging !== -1,

    onPanResponderGrant: () => this.log('RN PanResponder grant'),
    onPanResponderMove: (_, { dx, dy }) => {
      if (this.dragging === -1) return
      if (!this.moved) this.log('RN PanResponder first move')
      this.moved = true
      this.setState({ dx, dy })
    },
    onPanResponderRelease: () => this.finish('RN release'),
    onPanResponderTerminate: () => this.finish('RN terminate'),
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => false,
  })

  render() {
    const { dragIndex, dx, dy, scrollEnabled } = this.state

    return (
      <GestureHandlerRootView style={styles.root}>
        <Text style={styles.hint}>
          内层 RNGH：{String(USE_RNGH)}
          {'\n'}直接上下滑动，或长按 300ms 后拖动。
        </Text>

        <ScrollView
          style={styles.list}
          scrollEnabled={scrollEnabled}
          onScrollBeginDrag={() => this.log('ScrollView begin drag')}
        >
          {ITEMS.map(index => {
            const content = (
              <Text style={styles.text}>条目 {index}：长按拖动</Text>
            )

            return (
              <View
                key={index}
                {...this.pan.panHandlers}
                onTouchCancel={() => {
                  this.log(`item ${index}: RN touch cancel`)
                  this.finish('touch cancelled')
                }}
                onTouchEnd={() => this.finish('RN touch end')}
                style={[
                  styles.item,
                  dragIndex === index && {
                    zIndex: 1,
                    backgroundColor: '#DBEAFE',
                    transform: [{ translateX: dx }, { translateY: dy }],
                  },
                ]}
              >
                <RNTouchable
                  activeOpacity={1}
                  delayLongPress={300}
                  onPressIn={() => this.log(`item ${index}: RN press in`)}
                  onPressOut={() => this.log(`item ${index}: RN press out`)}
                  onLongPress={() => {
                    this.log(`item ${index}: RN long press`)
                    this.dragging = index
                    this.moved = false
                    this.setState({
                      dragIndex: index,
                      dx: 0,
                      dy: 0,
                      scrollEnabled: false,
                    })
                  }}
                >
                  {USE_RNGH ? (
                    // 故意不设置 onPress，与原页面的内层按钮一致。
                    <RNGHTouchable>{content}</RNGHTouchable>
                  ) : (
                    content
                  )}
                </RNTouchable>
              </View>
            )
          })}
        </ScrollView>
      </GestureHandlerRootView>
    )
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F6', padding: 16 },
  hint: { fontSize: 14, marginBottom: 16 },
  list: { flex: 1 },
  item: { backgroundColor: '#FFFFFF', marginBottom: 10, borderRadius: 6 },
  text: { padding: 24, fontSize: 16 },
})