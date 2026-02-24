import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface BookReviewPost {
    media: Array<RichMedia>;
    postType: PostType;
    title?: string;
    isDeleted: boolean;
    isPublished: boolean;
    richText?: string;
    lastUpdated: Time;
    author: Principal;
    coverImage?: ExternalBlob;
    genre?: Genre;
    timestamp: Time;
    rating?: number;
    postId: string;
}
export interface PostCommon {
    media: Array<RichMedia>;
    postType: PostType;
    title?: string;
    isDeleted: boolean;
    isPublished: boolean;
    richText?: string;
    lastUpdated: Time;
    author: Principal;
    coverImage?: ExternalBlob;
    genre?: Genre;
    timestamp: Time;
    rating?: number;
    postId: string;
}
export interface RichMedia {
    metadata?: string;
    blob: ExternalBlob;
    name: string;
    type: {
        __kind__: "music";
        music: {
            duration?: bigint;
            album?: string;
            genre?: string;
            artist?: string;
            bitrate?: bigint;
        };
    } | {
        __kind__: "video";
        video: {
            duration?: bigint;
            playbackSpeed?: number;
            resolution?: string;
            subtitles?: string;
        };
    } | {
        __kind__: "image";
        image: {
            resolution?: string;
        };
    };
    uploadTimestamp: Time;
    isActive: boolean;
    mediaId: string;
    uploadedBy: Principal;
}
export interface JournalPost {
    media: Array<RichMedia>;
    postType: PostType;
    title?: string;
    isDeleted: boolean;
    isPublished: boolean;
    richText?: string;
    lastUpdated: Time;
    author: Principal;
    coverImage?: ExternalBlob;
    genre?: Genre;
    timestamp: Time;
    rating?: number;
    postId: string;
}
export interface Quote {
    bookTitle: string;
    owner: Principal;
    text: string;
    quoteId: string;
    author: string;
    timestamp: Time;
}
export interface UserProfile {
    bio: string;
    principal: Principal;
    postIds: Array<string>;
    displayName: string;
    avatarUrls: Array<string>;
    createdAt: Time;
    updatedAt: Time;
    followers: Array<Principal>;
    following: Array<Principal>;
}
export enum Genre {
    nonFiction = "nonFiction",
    historical = "historical",
    scifi = "scifi",
    mystery = "mystery",
    horror = "horror",
    romance = "romance",
    fantasy = "fantasy"
}
export enum PostType {
    journal = "journal",
    bookReview = "bookReview"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(postType: PostType, genre: Genre | null, rating: number | null, title: string | null, richText: string | null, coverImage: ExternalBlob | null, media: Array<RichMedia>): Promise<string>;
    deletePost(postId: string): Promise<void>;
    deleteQuote(quoteId: string): Promise<void>;
    getAllMedia(): Promise<Array<RichMedia>>;
    getBookReviews(): Promise<Array<BookReviewPost>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getJournals(): Promise<Array<JournalPost>>;
    getMedia(mediaId: string): Promise<RichMedia | null>;
    getPost(postId: string): Promise<PostCommon | null>;
    getPostsByAuthor(author: Principal): Promise<Array<PostCommon>>;
    getQuotes(): Promise<Array<Quote>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveQuote(text: string, bookTitle: string, author: string): Promise<string>;
    searchPosts(searchTerm: string, genre: Genre | null): Promise<Array<PostCommon>>;
    updatePost(postId: string, genre: Genre | null, rating: number | null, title: string | null, richText: string | null, coverImage: ExternalBlob | null, media: Array<RichMedia>): Promise<void>;
    updateUserProfile(displayName: string, avatarUrls: Array<string>, bio: string): Promise<void>;
    uploadMedia(type: {
        __kind__: "music";
        music: {
            duration?: bigint;
            album?: string;
            genre?: string;
            artist?: string;
            bitrate?: bigint;
        };
    } | {
        __kind__: "video";
        video: {
            duration?: bigint;
            playbackSpeed?: number;
            resolution?: string;
            subtitles?: string;
        };
    } | {
        __kind__: "image";
        image: {
            resolution?: string;
        };
    }, name: string, metadata: string | null, blob: ExternalBlob): Promise<RichMedia>;
}
