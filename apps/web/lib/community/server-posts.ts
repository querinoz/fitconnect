import type { CommunityPost } from "@/lib/data";
import { publicCommunityAuthorName, publicCommunityAvatar } from "@/lib/community/public-author";

export type ServerCommunityPost = CommunityPost & {
  source: "seed" | "user";
  createdAt: string;
};

const userPosts = new Map<string, ServerCommunityPost>();

export function listCommunityPosts(): ServerCommunityPost[] {
  return [...userPosts.values()]
    .map((post) => ({
      ...post,
      author: {
        ...post.author,
        name: publicCommunityAuthorName({ requestedName: post.author.name }),
        avatar: publicCommunityAvatar(post.author.avatar)
      }
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createCommunityPost(
  input: Omit<CommunityPost, "likes" | "comments" | "ago"> & {
    likes?: number;
    comments?: number;
    ago?: string;
  }
): ServerCommunityPost {
  const post: ServerCommunityPost = {
    ...input,
    likes: input.likes ?? 0,
    comments: input.comments ?? 0,
    ago: input.ago ?? "just now",
    source: "user",
    createdAt: new Date().toISOString()
  };
  userPosts.set(post.id, post);
  return post;
}

export function resetCommunityPostsForTests() {
  userPosts.clear();
}
