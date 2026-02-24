import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { type UserProfile, type PostCommon, type Quote, type RichMedia, PostType, Genre, ExternalBlob } from '../backend';

// ─── User Profile ────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useUpdateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ displayName, avatarUrls, bio }: { displayName: string; avatarUrls: string[]; bio: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateUserProfile(displayName, avatarUrls, bio);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Posts ───────────────────────────────────────────────────────────────────

export function useGetAllPosts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PostCommon[]>({
    queryKey: ['posts'],
    queryFn: async () => {
      if (!actor) return [];
      const [reviews, journals] = await Promise.all([
        actor.getBookReviews(),
        actor.getJournals(),
      ]);
      return [...reviews, ...journals].sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetPost(postId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PostCommon | null>({
    queryKey: ['post', postId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPost(postId);
    },
    enabled: !!actor && !actorFetching && !!postId,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      postType: PostType;
      genre: Genre | null;
      rating: number | null;
      title: string | null;
      richText: string | null;
      coverImage: ExternalBlob | null;
      media: RichMedia[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPost(
        params.postType,
        params.genre,
        params.rating,
        params.title,
        params.richText,
        params.coverImage,
        params.media
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useUpdatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      postId: string;
      genre: Genre | null;
      rating: number | null;
      title: string | null;
      richText: string | null;
      coverImage: ExternalBlob | null;
      media: RichMedia[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePost(
        params.postId,
        params.genre,
        params.rating,
        params.title,
        params.richText,
        params.coverImage,
        params.media
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['post', variables.postId] });
    },
  });
}

export function useDeletePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deletePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useSearchPosts(searchTerm: string, genre: Genre | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PostCommon[]>({
    queryKey: ['searchPosts', searchTerm, genre],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchPosts(searchTerm, genre);
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Quotes ──────────────────────────────────────────────────────────────────

export function useGetQuotes() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Quote[]>({
    queryKey: ['quotes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getQuotes();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSaveQuote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ text, bookTitle, author }: { text: string; bookTitle: string; author: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveQuote(text, bookTitle, author);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    },
  });
}

export function useDeleteQuote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (quoteId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteQuote(quoteId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    },
  });
}
