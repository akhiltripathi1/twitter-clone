import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Link as LinkIcon } from 'lucide-react';
import { format } from 'date-fns';
import Layout from '../components/layout/Layout';
import TweetCard from '../components/tweet/TweetCard';
import Avatar from '../components/common/Avatar';
import FollowButton from '../components/common/FollowButton';
import { User, Tweet } from '../types';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

type TabType = 'tweets' | 'likes';

const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuthStore();
  const [profile, setProfile] = useState<User | null>(null);
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('tweets');
  const [loading, setLoading] = useState(true);

  const isOwnProfile = currentUser?.username === username;
  const isFollowing = currentUser && profile
    ? (profile.followers as string[]).includes(currentUser._id)
    : false;

  const fetchProfile = useCallback(async () => {
    if (!username) return;
    try {
      setLoading(true);
      const { data } = await api.get(`/users/${username}`);
      setProfile(data);
    } catch {
      toast.error('User not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [username, navigate]);

  const fetchTweets = useCallback(async (tab: TabType) => {
    if (!username) return;
    try {
      const endpoint = tab === 'tweets' ? `/users/${username}/tweets` : `/users/${username}/likes`;
      const { data } = await api.get(endpoint);
      setTweets(data);
    } catch {
      toast.error('Failed to load tweets');
    }
  }, [username]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (profile) fetchTweets(activeTab);
  }, [profile, activeTab, fetchTweets]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!profile) return null;

  return (
    <Layout>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800 flex items-center gap-6 px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="text-slate-100 p-2 rounded-full hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-100">{profile.name}</h1>
          <p className="text-slate-500 text-sm">{tweets.length} posts</p>
        </div>
      </div>

      {/* Cover Image */}
      <div className="relative">
        <div className="h-48 bg-slate-800 overflow-hidden">
          {profile.coverImage ? (
            <img src={profile.coverImage} alt="cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-800" />
          )}
        </div>

        {/* Avatar */}
        <div className="absolute -bottom-16 left-4">
          <div className="ring-4 ring-slate-950 rounded-full">
            <Avatar src={profile.avatar} name={profile.name} size="xl" />
          </div>
        </div>
      </div>

      {/* Profile Actions */}
      <div className="flex justify-end p-4 pt-4 pb-0 gap-3">
        {isOwnProfile ? (
          <button
            onClick={() => navigate('/settings')}
            className="border border-slate-600 text-slate-100 font-semibold px-5 py-2 rounded-full hover:bg-slate-800 transition-colors text-sm"
          >
            Edit profile
          </button>
        ) : (
          <FollowButton
            userId={profile._id}
            initialFollowing={!!isFollowing}
            onToggle={(following) => {
              setProfile((prev) => {
                if (!prev || !currentUser) return prev;
                const followers = following
                  ? [...(prev.followers as string[]), currentUser._id]
                  : (prev.followers as string[]).filter((id) => id !== currentUser._id);
                return { ...prev, followers };
              });
            }}
          />
        )}
      </div>

      {/* User Info */}
      <div className="px-4 pt-16 pb-4">
        <h2 className="text-xl font-bold text-slate-100">{profile.name}</h2>
        <p className="text-slate-500">@{profile.username}</p>

        {profile.bio && <p className="text-slate-200 mt-3 leading-relaxed">{profile.bio}</p>}

        <div className="flex flex-wrap gap-4 mt-3 text-slate-500 text-sm">
          {profile.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{profile.location}</span>
            </div>
          )}
          {profile.website && (
            <div className="flex items-center gap-1">
              <LinkIcon className="w-4 h-4" />
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="text-sky-500 hover:underline"
              >
                {profile.website.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
          {profile.createdAt && (
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>Joined {format(new Date(profile.createdAt), 'MMMM yyyy')}</span>
            </div>
          )}
        </div>

        <div className="flex gap-6 mt-4 text-sm">
          <button
            onClick={() => navigate(`/profile/${profile.username}/following`)}
            className="hover:underline"
          >
            <span className="text-slate-100 font-bold">{(profile.following as string[]).length}</span>
            <span className="text-slate-500 ml-1">Following</span>
          </button>
          <button
            onClick={() => navigate(`/profile/${profile.username}/followers`)}
            className="hover:underline"
          >
            <span className="text-slate-100 font-bold">{(profile.followers as string[]).length}</span>
            <span className="text-slate-500 ml-1">Followers</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        {(['tweets', 'likes'] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={`flex-1 py-4 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-slate-100 border-b-2 border-sky-500'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tweets */}
      {tweets.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-400 font-bold text-lg">No tweets yet</p>
        </div>
      ) : (
        tweets.map((tweet) => (
          <TweetCard
            key={tweet._id}
            tweet={tweet}
            onDelete={(id) => setTweets((prev) => prev.filter((t) => t._id !== id))}
            onUpdate={(updated) => setTweets((prev) => prev.map((t) => t._id === updated._id ? updated : t))}
          />
        ))
      )}
    </Layout>
  );
};

export default ProfilePage;
