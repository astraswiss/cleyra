import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { TextField } from '@/components/TextField';
import { spacing } from '@/theme';

type AddressValue = { street: string; postal_code: string; city: string };

type AddressFieldsProps = {
  value: AddressValue;
  onChange: (changes: Partial<AddressValue>) => void;
};

// Street on one line, postal code and city side by side.
export function AddressFields({ value, onChange }: AddressFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <TextField
        label={t('address.street')}
        value={value.street}
        onChangeText={(street) => onChange({ street })}
        autoComplete="street-address"
        textContentType="streetAddressLine1"
        maxLength={500}
      />
      <View style={styles.row}>
        <View style={styles.postalCode}>
          <TextField
            label={t('address.postalCode')}
            value={value.postal_code}
            onChangeText={(postal_code) => onChange({ postal_code })}
            autoComplete="postal-code"
            textContentType="postalCode"
            keyboardType="number-pad"
            maxLength={10}
          />
        </View>
        <View style={styles.city}>
          <TextField
            label={t('address.city')}
            value={value.city}
            onChangeText={(city) => onChange({ city })}
            textContentType="addressCity"
            maxLength={100}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  postalCode: { width: 100 },
  city: { flex: 1 },
});
