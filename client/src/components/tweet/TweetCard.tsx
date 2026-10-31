import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Repeat2, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Tweet } from '../../types';
import { useAuthStore } from '../../store/authStore';
import Avatar from '../common/Avatar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

interface TweetCardProps {
  tweet: Tweet;
  onDelete?: (id: string) => void;
  onUpdate?: (tweet: Tweet) => void;
}

const TweetCard: React.FC<TweetCardProps> = ({ tweet, onDelete, onUpdate }) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [localTweet, setLocalTweet] = useState(tweet);

  const isLiked = user ? localTweet.likes.includes(user._id) : false;
  const isRetweeted = user ? localTweet.retweets.includes(user._id) : false;
  const isOwner = user?._id === localTweet.author._id;

  const displayTweet = localTweet.isRetweet && localTweet.retweetOf ? localTweet.retweetOf : localTweet;

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return toast.error('Please login');
    try {
      const { data } = await api.post(`/tweets/${localTweet._id}/like`);
      setLocalTweet(data);
      onUpdate?.(data);
    } catch {
      toast.error('Failed to like tweet');
    }
  };

  const handleRetweet = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return toast.error('Please login');
    try {
      const { data } = await api.post(`/tweets/${localTweet._id}/retweet`);
      setLocalTweet(data.tweet);
      onUpdate?.(data.tweet);
      toast.success(data.undone ? 'Retweet removed' : 'Retweeted!');
    } catch {
      toast.error('Failed to retweet');
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this tweet?')) return;
    try {
      await api.delete(`/tweets/${localTweet._id}`);
      toast.success('Tweet deleted');
      onDelete?.(localTweet._id);
    } catch {
      toast.error('Failed to delete tweet');
    }
  };

  const handleCardClick = () => {
    navigate(`/tweet/${localTweet._id}`);
  };

  return (
    <article
      className="border-b border-slate-800 p-4 hover:bg-slate-900/50 cursor-pointer transition-colors"
      onClick={handleCardClick}
    >
      {localTweet.isRetweet && (
        <div className="flex items-center gap-2 text-slate-500 text-xs mb-2 ml-10">
          <Repeat2 className="w-3 h-3" />
          <span>{localTweet.author.name} retweeted</span>
        </div>
      )}

      <div className="flex gap-3">
        <Link
          to={`/profile/${displayTweet.author.username}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Avatar src={displayTweet.author.avatar} name={displayTweet.author.name} size="md" />
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/profile/${displayTweet.author.username}`}
              className="font-semibold text-slate-100 hover:underline text-sm"
              onClick={(e) => e.stopPropagation()}
            >
              {displayTweet.author.name}
            </Link>
            <span className="text-slate-500 text-sm">@{displayTweet.author.username}</span>
            <span className="text-slate-600 text-xs">·</span>
            <span className="text-slate-500 text-xs">
              {formatDistanceToNow(new Date(displayTweet.createdAt), { addSuffix: true })}
            </span>
          </div>

          {displayTweet.content && (
            <p className="text-slate-100 mt-1 text-sm leading-relaxed whitespace-pre-wrap break-words">
              {displayTweet.content}
            </p>
          )}

          {displayTweet.image && (
            <img
              src={displayTweet.image}
              alt="tweet media"
              className="mt-3 rounded-2xl max-h-80 w-full object-cover border border-slate-800"
              onClick={(e) => e.stopPropagation()}
            />
          )}

          <div className="flex items-center justify-between mt-3 max-w-xs">
            <button
              className="flex items-center gap-1.5 text-slate-500 hover:text-sky-400 transition-colors group"
              onClick={(e) => { e.stopPropagation(); navigate(`/tweet/${localTweet._id}`); }}
            >
              <div className="p-1.5 rounded-full group-hover:bg-sky-500/10">
                <MessageCircle className="w-4 h-4" />
              </div>
              <span className="text-xs">{localTweet.replies?.length || 0}</span>
            </button>

            <button
              className={`flex items-center gap-1.5 transition-colors group ${
                isRetweeted ? 'text-green-400' : 'text-slate-500 hover:text-green-400'
              }`}
              onClick={handleRetweet}
            >
              <div className="p-1.5 rounded-full group-hover:bg-green-500/10">
                <Repeat2 className="w-4 h-4" />
              </div>
              <span className="text-xs">{localTweet.retweets?.length || 0}</span>
            </button>

            <button
              className={`flex items-center gap-1.5 transition-colors group ${
                isLiked ? 'text-pink-500' : 'text-slate-500 hover:text-pink-500'
              }`}
              onClick={handleLike}
            >
              <div className="p-1.5 rounded-full group-hover:bg-pink-500/10">
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </div>
              <span className="text-xs">{localTweet.likes?.length || 0}</span>
            </button>

            {isOwner && (
              <button
                className="flex items-center gap-1.5 text-slate-500 hover:text-red-500 transition-colors group"
                onClick={handleDelete}
              >
                <div className="p-1.5 rounded-full group-hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default TweetCard;
