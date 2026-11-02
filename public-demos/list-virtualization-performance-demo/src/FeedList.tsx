import { FlatList } from "react-native";
import { FeedItem, FeedRow } from "./FeedRow";
import { useRowLayout } from "./useRowLayout";

const ROW_HEIGHT = 56;

type FeedListProps = {
  data: FeedItem[];
};

export function FeedList({ data }: FeedListProps) {
  const getItemLayout = useRowLayout(ROW_HEIGHT);

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <FeedRow item={item} />}
      getItemLayout={getItemLayout}
      // Sized for a real viewport of ~8 rows, not the library default guess.
      initialNumToRender={10}
      maxToRenderPerBatch={8}
      windowSize={7}
      removeClippedSubviews
    />
  );
}
