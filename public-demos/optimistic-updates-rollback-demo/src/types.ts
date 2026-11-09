export type MutationStatus = "pending" | "committed" | "rolled_back";

export type OptimisticMutation<T> = {
  id: string;
  status: MutationStatus;
  snapshot: T;
};

export type LikeState = {
  liked: boolean;
  likeCount: number;
};
