import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BankMark } from "@/components/BankMark";
import { Stepper } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { addToCart, setSpots, useCart } from "@/lib/cart";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useListings } from "@/lib/listings";
import { money } from "@/lib/money";
import { space } from "@/lib/theme";

function Fact({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <>
      <View className="min-h-[52px] flex-row items-center justify-between gap-item py-item">
        <Text className="text-[15px] leading-[20px] text-muted-foreground">{label}</Text>
        <Text className="flex-1 text-right font-sans-medium">{value}</Text>
      </View>
      {last ? null : <View className="h-hairline bg-border" />}
    </>
  );
}

export default function TradelineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { status, tradelines, reload } = useListings();
  const cart = useCart();
  const item = tradelines.find((t) => t.id === id);
  const inCart = cart.find((line) => line.id === id);

  if (!item) {
    const waiting = status === "loading";
    return (
      <View className="flex-1 items-start gap-item bg-background px-margin pt-group">
        {waiting ? (
          <>
            <View className="h-[64px] w-[64px] rounded-control bg-muted" />
            <View className="h-[28px] w-2/3 rounded-control bg-muted" />
            <View className="h-[44px] w-1/3 rounded-control bg-muted" />
          </>
        ) : (
          <>
            <Text variant="subtitle">{status === "ready" ? "This tradeline is no longer available" : "This tradeline didn't load"}</Text>
            {status === "ready" ? (
              <Button onPress={() => router.back()}>Back to tradelines</Button>
            ) : (
              <Button onPress={() => void reload()}>Try again</Button>
            )}
          </>
        )}
      </View>
    );
  }

  const facts: { label: string; value: string }[] = [
    { label: "Credit limit", value: money(item.creditLimit) },
    { label: "Account age", value: `${item.accountAgeYears} ${item.accountAgeYears === 1 ? "year" : "years"}` },
    ...(item.utilizationPercent === null ? [] : [{ label: "Utilization", value: `${item.utilizationPercent}%` }]),
    { label: "Reports to", value: item.reportsTo },
    { label: "Purchase by", value: item.purchaseBy },
    { label: "Spots left", value: String(item.spotsAvailable) },
    ...(item.note ? [{ label: "Notes", value: item.note }] : []),
  ];

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: space.group }]}
      >
        <BankMark bank={item.bank} size={64} />
        <Text accessibilityRole="header" className="mt-inset font-serif text-[28px] leading-[36px]">
          {item.bank}
        </Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">Listing {item.id}</Text>

        <View className="mt-group flex-row items-baseline gap-stack">
          <Text className="font-serif text-[48px] leading-[58px]" style={{ fontVariant: ["tabular-nums"] }}>
            {money(item.price)}
          </Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">per spot</Text>
        </View>

        <View className="mt-group">
          {facts.map((fact, i) => (
            <Fact key={fact.label} label={fact.label} value={fact.value} last={i === facts.length - 1} />
          ))}
        </View>

        <Text variant="caption" className="mt-group">
          Posting and score effects vary by credit profile and are not guaranteed.
        </Text>
      </ScrollView>

      <View className="gap-item bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + space.item }}>
        <View style={readable} className="gap-item">
          {inCart ? (
            <>
              <Stepper
                label="Authorized user spots"
                detail={`${money(item.price * inCart.qty)} in your cart`}
                value={inCart.qty}
                min={1}
                max={inCart.maxQty}
                onChange={(qty) => setSpots(item.id, qty)}
              />
              <Button className="min-h-[52px]" onPress={() => router.navigate("/cart")}>
                Go to cart
              </Button>
            </>
          ) : item.spotsAvailable > 0 ? (
            <Button
              className="min-h-[52px]"
              onPress={() => {
                addToCart(item);
                success();
                toast.show({ message: `${item.bank} added to your cart` });
              }}
            >
              {`Add to cart for ${money(item.price)}`}
            </Button>
          ) : (
            <Text className="text-center text-muted-foreground">No spots left on this tradeline</Text>
          )}
        </View>
      </View>
    </View>
  );
}
