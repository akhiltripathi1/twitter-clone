export interface User {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  coverImage: string;
  bio: string;
  location: string;
  website: string;
  following: string[] | User[];
  followers: string[] | User[];
  createdAt?: string;
}

export interface Tweet {
  _id: string;
  author: User;
  content: string;
  image?: string;
  likes: string[];
  retweets: string[];
  replies: string[];
  replyTo?: string | Tweet;
  retweetOf?: Tweet;
  isRetweet: boolean;
  createdAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  sender: User;
  type: 'like' | 'retweet' | 'follow' | 'reply';
  tweet?: { _id: string; content: string };
  read: boolean;
  createdAt: string;
}

export interface SearchResults {
  users: User[];
  tweets: Tweet[];
}
