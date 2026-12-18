import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BankMark } from "@/components/BankMark";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useListings, type Tradeline } from "@/lib/listings";
import { money } from "@/lib/money";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

type Sort = "price" | "limit" | "age";

const sorts: Record<Sort, (a: Tradeline, b: Tradeline) => number> = {
  price: (a, b) => a.price - b.price || a.id.localeCompare(b.id),
  limit: (a, b) => b.creditLimit - a.creditLimit || a.price - b.price,
  age: (a, b) => b.accountAgeYears - a.accountAgeYears || a.price - b.price,
};

function Row({ item }: { item: Tradeline }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.bank}, ${money(item.creditLimit)} limit, ${item.accountAgeYears} years, ${money(item.price)}`}
      onPress={() => router.push({ pathname: "/tradeline/[id]", params: { id: item.id } })}
      className="min-h-[72px] flex-row items-center gap-item px-margin py-item active:bg-muted"
    >
      <BankMark bank={item.bank} />
      <View className="flex-1 gap-inline">
        <Text variant="subtitle">{item.bank}</Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">
          {money(item.creditLimit)} limit, {item.accountAgeYears} {item.accountAgeYears === 1 ? "year" : "years"}
        </Text>
      </View>
      <View className="items-end gap-inline">
        <Text className="font-serif text-[22px] leading-[28px]" style={{ fontVariant: ["tabular-nums"] }}>
          {money(item.price)}
        </Text>
        <Text variant="caption">by {item.purchaseBy}</Text>
      </View>
      <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
    </Pressable>
  );
}

function Separator() {
  // Starts at the text edge: margin + mark + gap.
  return <View className="h-hairline bg-border" style={{ marginLeft: space.margin + 44 + space.item }} />;
}

function Skeleton() {
  return (
    <View accessibilityLabel="Loading tradelines">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} className="min-h-[72px] flex-row items-center gap-item px-margin py-item">
          <View className="h-[44px] w-[44px] rounded-control bg-muted" />
          <View className="flex-1 gap-stack">
            <View className="h-[16px] w-2/3 rounded-control bg-muted" />
            <View className="h-[12px] w-1/2 rounded-control bg-muted" />
          </View>
          <View className="h-[20px] w-[56px] rounded-control bg-muted" />
        </View>
      ))}
    </View>
  );
}

export default function TradelinesScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const c = useThemeColors();
  const { status, tradelines, reload } = useListings();
  const [bank, setBank] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("price");
  const [refreshing, setRefreshing] = useState(false);

  const banks = useMemo(() => [...new Set(tradelines.map((t) => t.bank))].sort(), [tradelines]);
  const rows = useMemo(
    () => tradelines.filter((t) => !bank || t.bank === bank).sort(sorts[sort]),
    [tradelines, bank, sort],
  );

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  const header = (
    <View className="gap-inset pb-stack">
      <View className="gap-inline px-margin">
        <Text accessibilityRole="header" className="font-serif text-[34px] leading-[42px]">
          Tradelines
        </Text>
        {status === "ready" ? (
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            {rows.length} available{bank ? ` from ${bank}` : " today"}
          </Text>
        ) : null}
      </View>
      {status === "ready" ? (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
          >
            {[null, ...banks].map((name) => {
              const selected = bank === name;
              return (
                <Pressable
                  key={name ?? "all"}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    tick();
                    setBank(name);
                  }}
                  className={`min-h-[44px] items-center justify-center rounded-control px-inset ${selected ? "bg-primary" : "bg-secondary active:bg-muted"}`}
                >
                  <Text
                    className={`text-[15px] leading-[20px] ${selected ? "font-sans-semibold text-primary-foreground" : "font-sans-medium text-secondary-foreground"}`}
                  >
                    {name ?? "All banks"}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View className="px-margin">
            <SegmentedControl
              options={[
                { label: "Lowest price", value: "price" },
                { label: "Highest limit", value: "limit" },
                { label: "Oldest", value: "age" },
              ]}
              value={sort}
              onChange={setSort}
            />
          </View>
        </>
      ) : null}
    </View>
  );

  const empty =
    status === "loading" ? (
      <Skeleton />
    ) : (
      <View className="items-start gap-item px-margin pt-group">
        <Text variant="subtitle">
          {status === "ready"
            ? "No tradelines match this bank right now"
            : status === "unavailable"
              ? "Listings can't be shown here"
              : "The listings didn't load"}
        </Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">
          {status === "ready"
            ? "Choose another bank to see what is available."
            : status === "unavailable"
              ? "Open the app on your phone to browse live tradelines."
              : "Check your connection and try again."}
        </Text>
        {status === "ready" ? (
          <Button variant="tinted" onPress={() => setBank(null)}>
            Show all banks
          </Button>
        ) : status === "failed" ? (
          <Button onPress={() => void reload()}>Try again</Button>
        ) : null}
      </View>
    );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={rows}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <Row item={item} />}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={c.primary} />}
      contentContainerStyle={[
        readable,
        {
          paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
          paddingBottom: clearance + space.group,
        },
      ]}
    />
  );
}
