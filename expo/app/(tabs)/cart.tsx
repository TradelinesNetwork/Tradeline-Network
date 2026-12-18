import { router } from "expo-router";
import { FlatList, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BankMark } from "@/components/BankMark";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Stepper } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { removeFromCart, restoreToCart, setSpots, useCart } from "@/lib/cart";
import { readable } from "@/lib/layout";
import { cartSubtotal, money, type CartLine } from "@/lib/money";
import { space } from "@/lib/theme";

function Line({ line }: { line: CartLine }) {
  const toast = useToast();
  return (
    <View className="gap-item px-margin py-inset">
      <View className="flex-row items-center gap-item">
        <BankMark bank={line.bank} />
        <View className="flex-1 gap-inline">
          <Text variant="subtitle">{line.bank}</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            {money(line.creditLimit)} limit, buy by {line.purchaseBy}
          </Text>
        </View>
        <Text className="font-serif text-[22px] leading-[28px]" style={{ fontVariant: ["tabular-nums"] }}>
          {money(line.price * line.qty)}
        </Text>
      </View>
      <Stepper
        label="Authorized user spots"
        detail={`${money(line.price)} each`}
        value={line.qty}
        min={1}
        max={line.maxQty}
        onChange={(qty) => setSpots(line.id, qty)}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${line.bank} ${line.id}`}
        onPress={() => {
          const removed = removeFromCart(line.id);
          if (removed) {
            toast.show({ message: `${removed.bank} removed`, action: { label: "Undo", onPress: () => restoreToCart(removed) } });
          }
        }}
        className="min-h-[44px] justify-center self-start active:opacity-60"
      >
        <Text className="font-sans-medium text-[15px] leading-[20px] text-destructive">Remove</Text>
      </Pressable>
    </View>
  );
}

function Separator() {
  return <View className="ml-margin h-hairline bg-border" />;
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const lines = useCart();
  const total = cartSubtotal(lines);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={lines}
      keyExtractor={(line) => line.id}
      renderItem={({ item }) => <Line line={item} />}
      ItemSeparatorComponent={Separator}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        readable,
        {
          flexGrow: 1,
          paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
          paddingBottom: clearance + space.group,
        },
      ]}
      ListHeaderComponent={
        <View className="px-margin pb-stack">
          <Text accessibilityRole="header" className="font-serif text-[34px] leading-[42px]">
            Cart
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View className="items-start gap-item px-margin pt-group">
          <Text variant="subtitle">Your cart is empty</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            Tradelines you choose are kept here until you check out.
          </Text>
          <Button onPress={() => router.navigate("/")}>Browse tradelines</Button>
        </View>
      }
      ListFooterComponent={
        lines.length ? (
          <View className="mx-margin mt-group gap-item rounded-card bg-card p-inset">
            <View className="flex-row items-baseline justify-between">
              <Text className="text-[15px] leading-[20px] text-muted-foreground">Processing fee</Text>
              <Text className="text-[15px] leading-[20px]">$0</Text>
            </View>
            <View className="flex-row items-baseline justify-between">
              <Text variant="subtitle">Total due</Text>
              <Text className="font-serif text-[28px] leading-[36px]" style={{ fontVariant: ["tabular-nums"] }}>
                {money(total)}
              </Text>
            </View>
            <Text variant="caption">Checkout isn't available in the app yet. Your cart is saved on this phone.</Text>
          </View>
        ) : undefined
      }
    />
  );
}
