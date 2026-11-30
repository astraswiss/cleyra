import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { ListGroup } from '@/components/ListGroup';
import { spacing } from '@/theme';

// A group that only holds a text: "no jobs today", the notes of a job.
export function GroupNote({ text, muted = false }: { text: string; muted?: boolean }) {
  return (
    <ListGroup>
      <AppText muted={muted} style={styles.text}>
        {text}
      </AppText>
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  text: { padding: spacing.md },
});
