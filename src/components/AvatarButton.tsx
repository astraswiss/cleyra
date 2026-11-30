import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { RoundButton } from '@/components/RoundButton';

type AvatarButtonProps = {
  name: string | null | undefined;
  label: string;
  onPress: () => void;
};

// Round button with the user's initial, top right of the home screen.
export function AvatarButton({ name, label, onPress }: AvatarButtonProps) {
  const initial = name?.trim().charAt(0).toUpperCase() || '?';

  return (
    <RoundButton label={label} onPress={onPress}>
      <AppText style={styles.initial}>{initial}</AppText>
    </RoundButton>
  );
}

const styles = StyleSheet.create({
  initial: { fontWeight: '600' },
});
