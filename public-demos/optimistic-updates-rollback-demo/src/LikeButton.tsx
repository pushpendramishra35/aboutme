import { Pressable, Text, View } from "react-native";
import { useOptimisticMutation } from "./useOptimisticMutation";
import type { LikeState } from "./types";

type LikeButtonProps = {
  postId: string;
  initial: LikeState;
  likePost: (postId: string, liked: boolean) => Promise<LikeState>;
};

export function LikeButton({ postId, initial, likePost }: LikeButtonProps) {
  const { value, status, mutate } = useOptimisticMutation<LikeState>(initial, {
    apply: (current) => ({
      liked: !current.liked,
      likeCount: current.likeCount + (current.liked ? -1 : 1),
    }),
    request: (next) => likePost(postId, next.liked),
  });

  return (
    <Pressable onPress={mutate} accessibilityRole="button" accessibilityLabel="Like post">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, opacity: status === "rolled_back" ? 0.6 : 1 }}>
        <Text>{value.liked ? "♥" : "♡"}</Text>
        <Text>{value.likeCount}</Text>
        {status === "pending" ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#b45309" }} /> : null}
      </View>
    </Pressable>
  );
}
