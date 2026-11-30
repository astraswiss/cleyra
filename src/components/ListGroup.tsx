import { Children, createContext, Fragment, useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

const InGroup = createContext(false);

/** Fields and rows draw themselves without their own border inside a group. */
export const useInGroup = () => useContext(InGroup);

/** For windows opened from inside a group: their content is not part of it. */
export function OutsideGroup({ children }: { children: ReactNode }) {
  return <InGroup.Provider value={false}>{children}</InGroup.Provider>;
}

// Thin line between two rows of a group.
export function Divider() {
  return <View style={styles.line} />;
}

// White rounded box for rows or form fields that belong together.
export function ListGroup({ children }: { children: ReactNode }) {
  return (
    <InGroup.Provider value>
      <View style={styles.group}>
        {Children.toArray(children).map((child, index) => (
          // toArray gives every child a stable key; it is reused for the wrapper.
          <Fragment key={(child as { key?: string }).key ?? index}>
            {index > 0 ? <Divider /> : null}
            {child}
          </Fragment>
        ))}
      </View>
    </InGroup.Provider>
  );
}

const styles = StyleSheet.create({
  group: {
    overflow: 'hidden', // the pressed colour of a row follows the round corners
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  line: { height: 1, marginHorizontal: spacing.md, backgroundColor: colors.border },
});
