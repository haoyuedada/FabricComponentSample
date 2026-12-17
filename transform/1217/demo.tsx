import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import BleManager, { Peripheral } from 'react-native-ble-manager';

const App = () => {
  const [devices, setDevices] = useState<Peripheral[]>([]);
  const [log, setLog] = useState('点击按钮开始扫描');
  const initRef = useRef(false);

  useEffect(() => {
    // 使用前请先打开设备蓝牙
    // 初始化（StrictMode 下 useEffect 会执行两次，用标志位保证 start 只调用一次）
    if (!initRef.current) {
      initRef.current = true;
      BleManager.start().catch((err) => setLog('初始化失败: ' + err));
    }
    // 监听扫描结果
    const listener = BleManager.addListener('BleManagerDiscoverPeripheral', (p) => {
      setDevices((prev) => (prev.some((d) => d.id === p.id) ? prev : [...prev, p]));
    });
    return () => listener.remove();
  }, []);

  // 扫描 5 秒
  const scan = () => {
    setDevices([]);
    setLog('扫描中...');
    BleManager.scan([], 5, true).catch((err) => setLog('扫描失败: ' + err));
  };

  return (
    <View style={styles.container}>
      <Button title="扫描设备" onPress={scan} />
      <Text style={styles.log}>{log}</Text>
      {devices.slice(0, 5).map((d) => (
        <Text key={d.id} onPress={()=>{
          BleManager.connect(d.id)
        }}>{(d.name || '未知设备') + ' | ' + d.id}</Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 48 },
  log: { marginVertical: 8, color: '#333' },
});

export default App;

