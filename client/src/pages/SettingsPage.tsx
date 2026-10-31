import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Layout from '../components/layout/Layout';
import Avatar from '../components/common/Avatar';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import toast from 'react-hot-toast';

interface SettingsForm {
  name: string;
  bio: string;
  location: string;
  website: string;
}

const SettingsPage: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<SettingsForm>({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      location: user?.location || '',
      website: user?.website || '',
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: SettingsForm) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('bio', data.bio);
      formData.append('location', data.location);
      formData.append('website', data.website);
      if (avatarFile) formData.append('avatar', avatarFile);
      if (coverFile) formData.append('coverImage', coverFile);

      const { data: updated } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUser(updated);
      toast.success('Profile updated!');
      navigate(`/profile/${updated.username}`);
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout showRightSidebar={false}>
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800 flex items-center gap-6 px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="text-slate-100 p-2 rounded-full hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-slate-100">Edit profile</h1>
      </div>

      <div className="max-w-lg mx-auto">
        {/* Cover Image */}
        <div className="relative h-40 bg-slate-800 cursor-pointer group" onClick={() => coverRef.current?.click()}>
          {(coverPreview || user?.coverImage) && (
            <img
              src={coverPreview || user?.coverImage}
              alt="cover"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-8 h-8 text-white" />
          </div>
          <input ref={coverRef} type="file" accept="image/*" onChange={handleCoverChange} className="hidden" />
        </div>

        {/* Avatar */}
        <div className="relative -mt-12 ml-4 mb-4">
          <div className="relative inline-block">
            <div className="ring-4 ring-slate-950 rounded-full">
              <Avatar src={avatarPreview || user?.avatar} name={user?.name} size="xl" />
            </div>
            <button
              type="button"
              onClick={() => avatarRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 hover:opacity-100 transition-opacity"
            >
              <Camera className="w-6 h-6 text-white" />
            </button>
          </div>
          <input ref={avatarRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-4 pb-8 space-y-4">
          <div>
            <label className="text-slate-400 text-sm mb-1.5 block">Name</label>
            <input
              type="text"
              {...register('name', { required: 'Name is required', maxLength: { value: 50, message: 'Max 50 chars' } })}
              className="w-full bg-transparent border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="text-slate-400 text-sm mb-1.5 block">Bio</label>
            <textarea
              {...register('bio', { maxLength: { value: 160, message: 'Max 160 chars' } })}
              rows={3}
              className="w-full bg-transparent border border-slate-700 rounded-lg px-4 py-3 text-slate-100 resize-none focus:outline-none focus:border-sky-500 transition-colors"
              placeholder="Write a brief bio about yourself"
            />
            {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio.message}</p>}
          </div>

          <div>
            <label className="text-slate-400 text-sm mb-1.5 block">Location</label>
            <input
              type="text"
              {...register('location', { maxLength: { value: 30, message: 'Max 30 chars' } })}
              className="w-full bg-transparent border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
              placeholder="Your location"
            />
          </div>

          <div>
            <label className="text-slate-400 text-sm mb-1.5 block">Website</label>
            <input
              type="url"
              {...register('website')}
              className="w-full bg-transparent border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
              placeholder="https://yourwebsite.com"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white font-bold py-3 rounded-full transition-colors"
          >
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default SettingsPage;
