import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/layout/Layout';
import TweetComposer from '../components/tweet/TweetComposer';
import TweetCard from '../components/tweet/TweetCard';
import type { Tweet } from '../types';
import api from '../api/axios';
import toast from 'react-hot-toast';

const HomePage: React.FC = () => {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchFeed = useCallback(async (pageNum = 1) => {
    try {
      setLoading(true);
      const { data } = await api.get(`/tweets/feed?page=${pageNum}&limit=20`);
      if (pageNum === 1) {
        setTweets(data);
      } else {
        setTweets((prev) => [...prev, ...data]);
      }
      setHasMore(data.length === 20);
    } catch {
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed(1);
  }, [fetchFeed]);

  const handleTweetCreated = (tweet: Tweet) => {
    setTweets((prev) => [tweet, ...prev]);
  };

  const handleTweetDeleted = (id: string) => {
    setTweets((prev) => prev.filter((t) => t._id !== id));
  };

  const handleTweetUpdated = (updatedTweet: Tweet) => {
    setTweets((prev) => prev.map((t) => (t._id === updatedTweet._id ? updatedTweet : t)));
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchFeed(nextPage);
  };

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800">
        <h1 className="text-xl font-bold text-slate-100 px-4 py-4">Home</h1>
      </div>

      <TweetComposer onTweetCreated={handleTweetCreated} />

      {loading && page === 1 ? (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tweets.length === 0 ? (
        <div className="text-center py-16 px-4">
          <p className="text-slate-400 text-xl font-bold mb-2">Nothing to show yet</p>
          <p className="text-slate-600">Follow some people to see their tweets here!</p>
        </div>
      ) : (
        <>
          {tweets.map((tweet) => (
            <TweetCard
              key={tweet._id}
              tweet={tweet}
              onDelete={handleTweetDeleted}
              onUpdate={handleTweetUpdated}
            />
          ))}
          {hasMore && (
            <button
              onClick={loadMore}
              disabled={loading}
              className="w-full py-4 text-sky-500 hover:bg-slate-900 transition-colors text-sm font-medium"
            >
              {loading ? 'Loading...' : 'Load more'}
            </button>
          )}
        </>
      )}
    </Layout>
  );
};

export default HomePage;
