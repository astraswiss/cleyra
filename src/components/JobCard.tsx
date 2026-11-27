import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { formatTime } from '@/lib/dates';
import { colors, radius, spacing } from '@/theme';

type JobCardProps = {
  startTime: string | null;
  clientName: string;
  address: string | null;
  onPress: () => void;
};

// One job in a list: time, client and address. Tap to open it.
export function JobCard({ startTime, clientName, address, onPress }: JobCardProps) {
  const { t } = useTranslation();
  const time = startTime ? formatTime(startTime) : t('jobs.noTime');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[time, clientName, address].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <AppText style={startTime ? styles.time : styles.noTime}>{startTime ? time : '–'}</AppText>
      <View style={styles.details}>
        <AppText style={styles.client}>{clientName}</AppText>
        {address ? (
          <AppText variant="caption" muted>
            {address}
          </AppText>
        ) : null}
        {startTime ? null : (
          <AppText variant="caption" muted>
            {time}
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  pressed: { backgroundColor: colors.surfaceActive },
  time: { width: 52, fontWeight: '700', fontVariant: ['tabular-nums'] },
  noTime: { width: 52, color: colors.textMuted },
  details: { flex: 1 },
  client: { fontWeight: '600' },
});
