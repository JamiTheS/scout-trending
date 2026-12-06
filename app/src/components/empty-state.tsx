import { StyleSheet, Text, View } from 'react-native';

import { Robot, type RobotName } from '@/components/robot';
import { type, usePalette } from '@/theme';

export function EmptyState({ robot, title, body }: { robot: RobotName; title: string; body?: string }) {
  const p = usePalette();
  return (
    <View style={styles.wrap}>
      <Robot name={robot} style={styles.robot} />
      <Text style={[type.title, { color: p.ink, textAlign: 'center' }]}>{title}</Text>
      {body ? <Text style={[type.subhead, { color: p.inkMuted, textAlign: 'center', marginTop: 6 }]}>{body}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 24 },
  robot: { width: 150, height: 160, marginBottom: 8 },
});
