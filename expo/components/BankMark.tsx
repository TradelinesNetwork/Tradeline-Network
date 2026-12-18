import { Text, View } from "react-native";

import { bankInitials } from "@/lib/money";

/** The issuer's two letters on the app's gold tile; one mark for a bank wherever it appears. */
export function BankMark({ bank, size = 44 }: { bank: string; size?: number }) {
  return (
    <View
      accessible={false}
      className="items-center justify-center rounded-control bg-secondary"
      style={{ width: size, height: size }}
    >
      <Text className="font-serif text-secondary-foreground" style={{ fontSize: size * 0.36, lineHeight: size * 0.5 }}>
        {bankInitials(bank)}
      </Text>
    </View>
  );
}
