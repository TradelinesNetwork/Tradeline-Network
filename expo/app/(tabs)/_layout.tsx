import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native/tabsOptions";
import { useCart } from "@/lib/cart";
import { cartSpots } from "@/lib/money";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const platform = usePlatformTabsOptions();
  const c = useThemeColors();
  const spots = cartSpots(useCart());

  return (
    <NativeTabs {...platform} tintColor={c.primary} indicatorColor={c.secondary} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
          {tab.name === "cart" && spots > 0 ? <NativeTabs.Trigger.Badge>{String(spots)}</NativeTabs.Trigger.Badge> : null}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
