// The app's places, defined once for the phone tab bar and the Quick view bar.
export const tabs = [
  {
    name: "index",
    title: "Tradelines",
    sf: { default: "creditcard", selected: "creditcard.fill" },
    md: "credit_card",
    web: "credit_card",
  },
  {
    name: "cart",
    title: "Cart",
    sf: { default: "cart", selected: "cart.fill" },
    md: "shopping_cart",
    web: "shopping_cart",
  },
] as const;
