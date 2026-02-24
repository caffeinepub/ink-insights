import Map "mo:core/Map";
import Time "mo:core/Time";
import Storage "blob-storage/Storage";

module {
  // Old types
  type OldMedia = {
    mediaId : Text;
    type_ : {
      #image;
      #video;
      #music;
    };
    blob : Blob;
    name : Text;
  };

  type OldPostCommon = {
    postId : Text;
    author : Principal;
    postType : { #bookReview; #journal };
    genre : ?{ #fantasy; #romance; #mystery; #scifi; #nonFiction; #horror; #historical };
    rating : ?Nat8;
    title : ?Text;
    richText : ?Text;
    coverImage : ?Blob;
    media : [OldMedia];
    timestamp : Time.Time;
  };

  type OldUserProfile = {
    principal : Principal;
    displayName : Text;
    avatarUrl : Text;
    bio : Text;
    postIds : [Text];
  };

  type OldQuote = {
    quoteId : Text;
    owner : Principal;
    text : Text;
    bookTitle : Text;
    author : Text;
    timestamp : Time.Time;
  };

  type OldActor = {
    posts : Map.Map<Text, OldPostCommon>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    quotes : Map.Map<Text, OldQuote>;
  };

  // New types
  type RichMedia = {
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

  type NewPostCommon = {
    postId : Text;
    author : Principal;
    postType : { #bookReview; #journal };
    genre : ?{ #fantasy; #romance; #mystery; #scifi; #nonFiction; #horror; #historical };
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

  type NewUserProfile = {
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

  type NewActor = {
    posts : Map.Map<Text, NewPostCommon>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    quotes : Map.Map<Text, OldQuote>;
    mediaStore : Map.Map<Text, RichMedia>;
  };

  public func run(old : OldActor) : NewActor {
    let now = Time.now();

    let newPosts = old.posts.map<Text, OldPostCommon, NewPostCommon>(
      func(_id, oldPost) {
        {
          postId = oldPost.postId;
          author = oldPost.author;
          postType = oldPost.postType;
          genre = oldPost.genre;
          rating = oldPost.rating;
          title = oldPost.title;
          richText = oldPost.richText;
          coverImage = null;
          media = [];
          timestamp = oldPost.timestamp;
          lastUpdated = now;
          isPublished = true;
          isDeleted = false;
        };
      }
    );

    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_p, oldProfile) {
        {
          principal = oldProfile.principal;
          displayName = oldProfile.displayName;
          avatarUrls = [oldProfile.avatarUrl];
          bio = oldProfile.bio;
          postIds = oldProfile.postIds;
          followers = [];
          following = [];
          createdAt = now;
          updatedAt = now;
        };
      }
    );

    {
      posts = newPosts;
      userProfiles = newUserProfiles;
      quotes = old.quotes;
      mediaStore = Map.empty<Text, RichMedia>();
    };
  };
};
