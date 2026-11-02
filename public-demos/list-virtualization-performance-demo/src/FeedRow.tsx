import { memo } from "react";
import { Text, View } from "react-native";

export type FeedItem = {
  id: string;
  title: string;
  subtitle: string;
  updatedAt: number;
};

type FeedRowProps = {
  item: FeedItem;
};

function FeedRowBase({ item }: FeedRowProps) {
  return (
    <View style={{ height: 56, flexDirection: "row", alignItems: "center", paddingHorizontal: 16 }}>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontWeight: "600" }}>{item.title}</Text>
        <Text numberOfLines={1} style={{ color: "#6b7280", fontSize: 12 }}>{item.subtitle}</Text>
      </View>
    </View>
  );
}

// Equality check keyed on the fields the row actually renders, not the
// object reference — a new item array on every fetch shouldn't force a
// re-render of rows whose displayed fields haven't changed.
export const FeedRow = memo(FeedRowBase, (prev, next) => {
  return (
    prev.item.id === next.item.id &&
    prev.item.title === next.item.title &&
    prev.item.subtitle === next.item.subtitle &&
    prev.item.updatedAt === next.item.updatedAt
  );
});
