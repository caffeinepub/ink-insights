import Map "mo:core/Map";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Array "mo:core/Array";
import List "mo:core/List";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Include authorization and storage mixins
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Data Types
  public type PostType = {
    #bookReview;
    #journal;
  };

  public type Genre = {
    #fantasy;
    #romance;
    #mystery;
    #scifi;
    #nonFiction;
    #horror;
    #historical;
  };

  public type RichMedia = {
    mediaId : Text;
    type_ : {
      #image : { resolution : ?Text };
      #video : {
        resolution : ?Text;
        playbackSpeed : ?Float;
        duration : ?Nat;
        subtitles : ?Text;
      };
      #music : {
        duration : ?Nat;
        bitrate : ?Nat;
        album : ?Text;
        artist : ?Text;
        genre : ?Text;
      };
    };
    blob : Storage.ExternalBlob;
    name : Text;
    metadata : ?Text;
    uploadedBy : Principal;
    uploadTimestamp : Time.Time;
    isActive : Bool;
  };

  public type UserProfile = {
    principal : Principal;
    displayName : Text;
    avatarUrls : [Text];
    bio : Text;
    postIds : [Text];
    followers : [Principal];
    following : [Principal];
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  public type PostCommon = {
    postId : Text;
    author : Principal;
    postType : PostType;
    genre : ?Genre;
    rating : ?Nat8;
    title : ?Text;
    richText : ?Text;
    coverImage : ?Storage.ExternalBlob;
    media : [RichMedia];
    timestamp : Time.Time;
    lastUpdated : Time.Time;
    isPublished : Bool;
    isDeleted : Bool;
  };

  public type BookReviewPost = PostCommon;
  public type JournalPost = PostCommon;

  public type Quote = {
    quoteId : Text;
    owner : Principal;
    text : Text;
    bookTitle : Text;
    author : Text;
    timestamp : Time.Time;
  };

  // Storage
  let posts = Map.empty<Text, PostCommon>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let quotes = Map.empty<Text, Quote>();
  let mediaStore = Map.empty<Text, RichMedia>();

  func generateIdWithPrefix(prefix : Text) : Text {
    let timestamp = Time.now().toText();
    let randomSuffix = "123";
    prefix # timestamp # randomSuffix;
  };

  func createPostCommon(
    author : Principal,
    postType : PostType,
    genre : ?Genre,
    rating : ?Nat8,
    title : ?Text,
    richText : ?Text,
    coverImage : ?Storage.ExternalBlob,
    media : [RichMedia],
  ) : PostCommon {
    {
      postId = generateIdWithPrefix("post");
      author;
      postType;
      genre;
      rating;
      title;
      richText;
      coverImage;
      media;
      timestamp = Time.now();
      lastUpdated = Time.now();
      isPublished = false;
      isDeleted = false;
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    let now = Time.now();
    let sanitized : UserProfile = {
      principal = caller;
      displayName = profile.displayName;
      avatarUrls = profile.avatarUrls;
      bio = profile.bio;
      postIds = profile.postIds;
      followers = [];
      following = [];
      createdAt = now;
      updatedAt = now;
    };
    userProfiles.add(caller, sanitized);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func updateUserProfile(displayName : Text, avatarUrls : [Text], bio : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    let existingPostIds : [Text] = switch (userProfiles.get(caller)) {
      case (null) { [] };
      case (?p) { p.postIds };
    };

    let now = Time.now();
    let updatedProfile : UserProfile = {
      principal = caller;
      displayName;
      avatarUrls;
      bio;
      postIds = existingPostIds;
      followers = [];
      following = [];
      createdAt = now;
      updatedAt = now;
    };

    userProfiles.add(caller, updatedProfile);
  };

  public shared ({ caller }) func createPost(
    postType : PostType,
    genre : ?Genre,
    rating : ?Nat8,
    title : ?Text,
    richText : ?Text,
    coverImage : ?Storage.ExternalBlob,
    media : [RichMedia],
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let newPost = createPostCommon(caller, postType, genre, rating, title, richText, coverImage, media);
    posts.add(newPost.postId, newPost);

    switch (userProfiles.get(caller)) {
      case (null) { () };
      case (?profile) {
        let updatedProfile : UserProfile = {
          principal = profile.principal;
          displayName = profile.displayName;
          avatarUrls = profile.avatarUrls;
          bio = profile.bio;
          postIds = profile.postIds.concat([newPost.postId]);
          followers = profile.followers;
          following = profile.following;
          createdAt = profile.createdAt;
          updatedAt = Time.now();
        };
        userProfiles.add(caller, updatedProfile);
      };
    };

    newPost.postId;
  };

  public query func getPost(postId : Text) : async ?PostCommon {
    posts.get(postId);
  };

  public shared ({ caller }) func updatePost(
    postId : Text,
    genre : ?Genre,
    rating : ?Nat8,
    title : ?Text,
    richText : ?Text,
    coverImage : ?Storage.ExternalBlob,
    media : [RichMedia],
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Error: Post not found") };
      case (?existingPost) {
        if (existingPost.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the author can update this post");
        };

        let updatedPost : PostCommon = {
          postId = existingPost.postId;
          author = existingPost.author;
          postType = existingPost.postType;
          genre;
          rating;
          title;
          richText;
          coverImage;
          media;
          timestamp = existingPost.timestamp;
          lastUpdated = Time.now();
          isPublished = true;
          isDeleted = false;
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  public shared ({ caller }) func deletePost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Error: Post not found") };
      case (?post) {
        if (post.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the author can delete this post");
        };

        posts.remove(postId);

        let profileOwner = post.author;
        switch (userProfiles.get(profileOwner)) {
          case (null) { () };
          case (?profile) {
            let updatedProfile : UserProfile = {
              principal = profile.principal;
              displayName = profile.displayName;
              avatarUrls = profile.avatarUrls;
              bio = profile.bio;
              postIds = profile.postIds.filter(func(id : Text) : Bool { id != postId });
              followers = profile.followers;
              following = profile.following;
              createdAt = profile.createdAt;
              updatedAt = Time.now();
            };
            userProfiles.add(profileOwner, updatedProfile);
          };
        };
      };
    };
  };

  public query func searchPosts(searchTerm : Text, genre : ?Genre) : async [PostCommon] {
    let allPosts = posts.values().toArray();
    let filtered = allPosts.filter(
      func(post : PostCommon) : Bool {
        var matchesSearch = false;
        switch (post.title) {
          case (?t) {
            if (t.contains(#text searchTerm)) {
              matchesSearch := true;
            };
          };
          case (null) {};
        };
        switch (post.richText) {
          case (?rt) {
            if (rt.contains(#text searchTerm)) {
              matchesSearch := true;
            };
          };
          case (null) {};
        };

        let matchesGenre = switch (genre) {
          case (null) { true };
          case (?filterGenre) {
            switch (post.genre) {
              case (null) { false };
              case (?postGenre) { filterGenre == postGenre };
            };
          };
        };
        matchesSearch and matchesGenre;
      },
    );
    filtered;
  };

  public shared ({ caller }) func saveQuote(text : Text, bookTitle : Text, author : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save quotes");
    };

    let quoteId = generateIdWithPrefix("quote");
    let newQuote : Quote = {
      quoteId;
      owner = caller;
      text;
      bookTitle;
      author;
      timestamp = Time.now();
    };

    quotes.add(quoteId, newQuote);
    quoteId;
  };

  public shared ({ caller }) func deleteQuote(quoteId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete quotes");
    };

    switch (quotes.get(quoteId)) {
      case (null) { Runtime.trap("Error: Quote not found") };
      case (?quote) {
        if (quote.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the owner can delete this quote");
        };
        quotes.remove(quoteId);
      };
    };
  };

  public query ({ caller }) func getQuotes() : async [Quote] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their quotes");
    };
    let allQuotes = quotes.values().toArray();
    allQuotes.filter(func(q : Quote) : Bool { q.owner == caller });
  };

  public shared ({ caller }) func uploadMedia(
    type_ : {
      #image : { resolution : ?Text };
      #video : {
        resolution : ?Text;
        playbackSpeed : ?Float;
        duration : ?Nat;
        subtitles : ?Text;
      };
      #music : {
        duration : ?Nat;
        bitrate : ?Nat;
        album : ?Text;
        artist : ?Text;
        genre : ?Text;
      };
    },
    name : Text,
    metadata : ?Text,
    blob : Storage.ExternalBlob,
  ) : async RichMedia {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload media");
    };

    let mediaId = generateIdWithPrefix("media");
    let now = Time.now();
    let newMedia : RichMedia = {
      mediaId;
      type_;
      blob;
      name;
      metadata;
      uploadedBy = caller;
      uploadTimestamp = now;
      isActive = true;
    };

    mediaStore.add(mediaId, newMedia);
    newMedia;
  };

  public query func getMedia(mediaId : Text) : async ?RichMedia {
    mediaStore.get(mediaId);
  };

  public query func getAllMedia() : async [RichMedia] {
    let allMedia = mediaStore.values().toArray();
    allMedia.filter(func(m : RichMedia) : Bool { m.isActive });
  };

  public query func getBookReviews() : async [BookReviewPost] {
    let allPosts = posts.values().toArray();
    allPosts.filter(func(post : PostCommon) : Bool { post.postType == #bookReview });
  };

  public query func getJournals() : async [JournalPost] {
    let allPosts = posts.values().toArray();
    allPosts.filter(func(post : PostCommon) : Bool { post.postType == #journal });
  };

  public query func getPostsByAuthor(author : Principal) : async [PostCommon] {
    let allPosts = posts.values().toArray();
    allPosts.filter(func(post : PostCommon) : Bool { post.author == author });
  };
};
