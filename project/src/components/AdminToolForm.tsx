import { useState } from 'react';
import { AITool, ToolLink, ToolVideo } from '../lib/supabase';
import { Plus, X } from 'lucide-react';

interface AdminToolFormProps {
  tool: Partial<AITool> | null;
  toolLinks: ToolLink[];
  toolVideos: ToolVideo[];
  onSave: (tool: Partial<AITool>, links: Partial<ToolLink>[], videos: Partial<ToolVideo>[]) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
  error: string;
}

export default function AdminToolForm({
  tool,
  toolLinks,
  toolVideos,
  onSave,
  onCancel,
  saving,
  error
}: AdminToolFormProps) {
  const [formData, setFormData] = useState<Partial<AITool>>(tool || {});
  const [links, setLinks] = useState<Partial<ToolLink>[]>(
    toolLinks.length > 0 ? toolLinks : []
  );
  const [videos, setVideos] = useState<Partial<ToolVideo>[]>(
    toolVideos.length > 0 ? toolVideos : []
  );

  const handleAddLink = () => {
    setLinks([...links, { url: '', label: null, order_index: links.length }]);
  };

  const handleRemoveLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const handleUpdateLink = (index: number, field: keyof ToolLink, value: string) => {
    const updatedLinks = [...links];
    updatedLinks[index] = { ...updatedLinks[index], [field]: value || null };
    setLinks(updatedLinks);
  };

  const handleAddVideo = () => {
    setVideos([...videos, { video_url: '', title: null, order_index: videos.length }]);
  };

  const handleRemoveVideo = (index: number) => {
    setVideos(videos.filter((_, i) => i !== index));
  };

  const handleUpdateVideo = (index: number, field: keyof ToolVideo, value: string) => {
    const updatedVideos = [...videos];
    updatedVideos[index] = { ...updatedVideos[index], [field]: value || null };
    setVideos(updatedVideos);
  };

  const handleSubmit = async () => {
    await onSave(formData, links, videos);
  };

  return (
    <div className="mb-8 p-6 bg-gray-50 rounded-lg border">
      <h3 className="font-bold text-xl mb-6">{tool?.id ? 'Edit Tool' : 'New Tool'}</h3>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              placeholder="Nama tool"
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <input
              type="text"
              placeholder="Kategori"
              value={formData.category || ''}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
          <textarea
            placeholder="Deskripsi tool"
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
            rows={3}
            required
          />
        </div>

        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-lg">Tool Access Links</h4>
            <button
              onClick={handleAddLink}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Add Link
            </button>
          </div>

          {links.length === 0 ? (
            <div className="text-sm text-gray-500 mb-4">
              Tidak ada link. Klik "Add Link" untuk menambahkan, atau tool akan menggunakan tool_url default.
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              {links.map((link, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="URL *"
                      value={link.url || ''}
                      onChange={(e) => handleUpdateLink(index, 'url', e.target.value)}
                      className="px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Label (opsional)"
                      value={link.label || ''}
                      onChange={(e) => handleUpdateLink(index, 'label', e.target.value)}
                      className="px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <button
                    onClick={() => handleRemoveLink(index)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-lg">Video Tutorials</h4>
            <button
              onClick={handleAddVideo}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Add Video
            </button>
          </div>

          {videos.length === 0 ? (
            <div className="text-sm text-gray-500 mb-4">
              Tidak ada video. Klik "Add Video" untuk menambahkan, atau tool akan menggunakan video_url default.
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              {videos.map((video, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Video URL *"
                      value={video.video_url || ''}
                      onChange={(e) => handleUpdateVideo(index, 'video_url', e.target.value)}
                      className="px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Title (opsional)"
                      value={video.title || ''}
                      onChange={(e) => handleUpdateVideo(index, 'title', e.target.value)}
                      className="px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <button
                    onClick={() => handleRemoveVideo(index)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t pt-6">
          <h4 className="font-semibold text-lg mb-4">Legacy Fields (Backward Compatibility)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Tool URL (fallback)"
              value={formData.tool_url || ''}
              onChange={(e) => setFormData({ ...formData, tool_url: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Video URL (fallback)"
              value={formData.video_url || ''}
              onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Order Index</label>
          <input
            type="number"
            placeholder="Urutan tampilan"
            value={formData.order_index || 0}
            onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:bg-green-400 font-semibold"
          >
            {saving ? 'Saving...' : 'Save Tool'}
          </button>
          <button
            onClick={onCancel}
            disabled={saving}
            className="flex-1 bg-gray-400 text-white py-3 rounded-lg hover:bg-gray-500 transition disabled:bg-gray-300 font-semibold"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
