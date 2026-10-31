import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';
import TweetCard from '../components/tweet/TweetCard';
import TweetComposer from '../components/tweet/TweetComposer';
import type { Tweet } from '../types';
import api from '../api/axios';
import toast from 'react-hot-toast';

const TweetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tweet, setTweet] = useState<Tweet | null>(null);
  const [replies, setReplies] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTweet = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [tweetRes, repliesRes] = await Promise.all([
        api.get(`/tweets/${id}`),
        api.get(`/tweets/${id}/replies`),
      ]);
      setTweet(tweetRes.data);
      setReplies(repliesRes.data);
    } catch {
      toast.error('Tweet not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchTweet();
  }, [fetchTweet]);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!tweet) return null;

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800 flex items-center gap-6 px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="text-slate-100 p-2 rounded-full hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-slate-100">Post</h1>
      </div>

      <TweetCard
        tweet={tweet}
        onDelete={() => navigate('/')}
        onUpdate={setTweet}
      />

      <TweetComposer
        replyToId={tweet._id}
        onTweetCreated={(newReply) => setReplies((prev) => [newReply, ...prev])}
        placeholder="Post your reply..."
        compact
      />

      <div className="divide-y divide-slate-800">
        {replies.map((reply) => (
          <TweetCard
            key={reply._id}
            tweet={reply}
            onDelete={(id) => setReplies((prev) => prev.filter((r) => r._id !== id))}
            onUpdate={(updated) => setReplies((prev) => prev.map((r) => r._id === updated._id ? updated : r))}
          />
        ))}
      </div>

      {replies.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">No replies yet. Be the first!</p>
        </div>
      )}
    </Layout>
  );
};

export default TweetDetailPage;
