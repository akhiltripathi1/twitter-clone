import React, { useRef, useState } from 'react';
import { Image, X } from 'lucide-react';
import Avatar from '../common/Avatar';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Tweet } from '../../types';

interface TweetComposerProps {
  onTweetCreated?: (tweet: Tweet) => void;
  replyToId?: string;
  placeholder?: string;
  compact?: boolean;
}

const TweetComposer: React.FC<TweetComposerProps> = ({
  onTweetCreated,
  replyToId,
  placeholder = "What's happening?",
  compact = false,
}) => {
  const { user } = useAuthStore();
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_CHARS = 280;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !image) return;
    if (content.length > MAX_CHARS) return toast.error('Tweet is too long');

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', content);
      if (image) formData.append('image', image);
      if (replyToId) formData.append('replyTo', replyToId);

      const { data } = await api.post('/tweets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setContent('');
      removeImage();
      onTweetCreated?.(data);
      toast.success('Tweet posted!');
    } catch {
      toast.error('Failed to post tweet');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const remaining = MAX_CHARS - content.length;
  const isOverLimit = remaining < 0;

  return (
    <form onSubmit={handleSubmit} className={`p-4 border-b border-slate-800 ${compact ? 'py-3' : ''}`}>
      <div className="flex gap-3">
        <Avatar src={user.avatar} name={user.name} size={compact ? 'sm' : 'md'} />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={placeholder}
            rows={compact ? 2 : 3}
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 resize-none outline-none text-base leading-relaxed"
          />

          {imagePreview && (
            <div className="relative mt-2">
              <img src={imagePreview} alt="preview" className="rounded-2xl max-h-48 object-cover" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-black/60 rounded-full p-1 hover:bg-black/80"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sky-500 hover:text-sky-400 p-2 rounded-full hover:bg-sky-500/10 transition-colors"
              >
                <Image className="w-5 h-5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-3">
              {content.length > 0 && (
                <span
                  className={`text-sm font-medium ${
                    isOverLimit ? 'text-red-500' : remaining < 20 ? 'text-yellow-500' : 'text-slate-500'
                  }`}
                >
                  {remaining}
                </span>
              )}
              <button
                type="submit"
                disabled={loading || isOverLimit || (!content.trim() && !image)}
                className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-5 rounded-full text-sm transition-colors"
              >
                {loading ? 'Posting...' : replyToId ? 'Reply' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default TweetComposer;
