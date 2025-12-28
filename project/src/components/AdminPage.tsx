import { useState, useEffect } from 'react';
import { supabase, AITool, ToolLink, ToolVideo } from '../lib/supabase';
import { X, Edit2, Trash2, Eye, EyeOff, LogOut, GripVertical, Plus } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AdminToolForm from './AdminToolForm';

interface AdminPageProps {
  onClose: () => void;
  isAuthenticated: boolean;
}

interface SortableToolItemProps {
  tool: AITool;
  onToggleActive: (tool: AITool) => void;
  onToggleMaintenance: (tool: AITool) => void;
  onEdit: (tool: AITool) => void;
  onDelete: (id: string) => void;
}

function SortableToolItem({ tool, onToggleActive, onToggleMaintenance, onEdit, onDelete }: SortableToolItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tool.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 bg-white"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded"
      >
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>

      <div className="flex-1">
        <h4 className="font-semibold">{tool.title}</h4>
        <p className="text-sm text-gray-600">{tool.description?.substring(0, 60)}...</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onToggleActive(tool)}
          className={`p-2 rounded-lg transition ${tool.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}
          title={tool.is_active ? 'Active' : 'Inactive'}
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => onToggleMaintenance(tool)}
          className={`p-2 rounded-lg transition ${tool.is_maintenance ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-400'}`}
          title={tool.is_maintenance ? 'Maintenance' : 'Normal'}
        >
          <EyeOff className="w-4 h-4" />
        </button>
        <button
          onClick={() => onEdit(tool)}
          className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(tool.id)}
          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function AdminPage({ onClose, isAuthenticated }: AdminPageProps) {
  const [tools, setTools] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTool, setEditingTool] = useState<AITool | null>(null);
  const [editingLinks, setEditingLinks] = useState<ToolLink[]>([]);
  const [editingVideos, setEditingVideos] = useState<ToolVideo[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    checkAuth();
    fetchAllTools();
  }, []);

  async function checkAuth() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        onClose();
        return;
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      onClose();
    }
  }

  async function handleLogout() {
    try {
      await supabase.auth.signOut();
      onClose();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }

  async function fetchAllTools() {
    try {
      const { data, error } = await supabase
        .from('ai_tools')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setTools(data || []);
    } catch (error) {
      console.error('Error fetching tools:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tools.findIndex((tool) => tool.id === active.id);
      const newIndex = tools.findIndex((tool) => tool.id === over.id);

      const newTools = arrayMove(tools, oldIndex, newIndex);
      setTools(newTools);

      try {
        const updates = newTools.map((tool, index) => ({
          id: tool.id,
          order_index: index,
        }));

        for (const update of updates) {
          await supabase
            .from('ai_tools')
            .update({ order_index: update.order_index })
            .eq('id', update.id);
        }
      } catch (error) {
        console.error('Error updating order:', error);
        fetchAllTools();
      }
    }
  }

  async function handleToggleActive(tool: AITool) {
    try {
      const { error } = await supabase
        .from('ai_tools')
        .update({ is_active: !tool.is_active })
        .eq('id', tool.id);

      if (error) throw error;
      setTools(tools.map(t => t.id === tool.id ? { ...t, is_active: !t.is_active } : t));
    } catch (error) {
      console.error('Error updating tool:', error);
    }
  }

  async function handleToggleMaintenance(tool: AITool) {
    try {
      const { error } = await supabase
        .from('ai_tools')
        .update({ is_maintenance: !tool.is_maintenance })
        .eq('id', tool.id);

      if (error) throw error;
      setTools(tools.map(t => t.id === tool.id ? { ...t, is_maintenance: !t.is_maintenance } : t));
    } catch (error) {
      console.error('Error updating tool:', error);
    }
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin ingin menghapus tool ini?')) {
      try {
        const { error } = await supabase
          .from('ai_tools')
          .delete()
          .eq('id', id);

        if (error) throw error;
        setTools(tools.filter(t => t.id !== id));
      } catch (error) {
        console.error('Error deleting tool:', error);
      }
    }
  }

  async function handleEdit(tool: AITool) {
    try {
      const [linksResult, videosResult] = await Promise.all([
        supabase
          .from('tool_links')
          .select('*')
          .eq('tool_id', tool.id)
          .order('order_index', { ascending: true }),
        supabase
          .from('tool_videos')
          .select('*')
          .eq('tool_id', tool.id)
          .order('order_index', { ascending: true })
      ]);

      setEditingTool(tool);
      setEditingLinks(linksResult.data || []);
      setEditingVideos(videosResult.data || []);
      setShowForm(true);
    } catch (error) {
      console.error('Error fetching tool data:', error);
    }
  }

  function handleAddNew() {
    setEditingTool({
      id: '',
      title: '',
      description: '',
      tool_url: '',
      video_url: '',
      category: 'General',
      is_active: true,
      is_maintenance: false,
      order_index: tools.length,
      created_at: '',
      updated_at: ''
    });
    setEditingLinks([]);
    setEditingVideos([]);
    setShowForm(true);
  }

  function handleCancelEdit() {
    setEditingTool(null);
    setEditingLinks([]);
    setEditingVideos([]);
    setShowForm(false);
    setSaveError('');
  }

  async function handleSave(
    toolData: Partial<AITool>,
    links: Partial<ToolLink>[],
    videos: Partial<ToolVideo>[]
  ) {
    if (!toolData.title || !toolData.description) {
      setSaveError('Title dan description wajib diisi');
      return;
    }

    if (links.length === 0 && !toolData.tool_url) {
      setSaveError('Minimal harus ada 1 tool link atau tool_url fallback');
      return;
    }

    setSaving(true);
    setSaveError('');

    try {
      let toolId = editingTool?.id;

      if (toolId) {
        const { error } = await supabase
          .from('ai_tools')
          .update(toolData)
          .eq('id', toolId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('ai_tools')
          .insert([toolData])
          .select();

        if (error) throw error;
        toolId = data[0].id;
      }

      await supabase.from('tool_links').delete().eq('tool_id', toolId);
      await supabase.from('tool_videos').delete().eq('tool_id', toolId);

      if (links.length > 0) {
        const linksToInsert = links
          .filter(link => link.url)
          .map((link, index) => ({
            tool_id: toolId,
            url: link.url!,
            label: link.label,
            order_index: index
          }));

        if (linksToInsert.length > 0) {
          const { error } = await supabase.from('tool_links').insert(linksToInsert);
          if (error) throw error;
        }
      }

      if (videos.length > 0) {
        const videosToInsert = videos
          .filter(video => video.video_url)
          .map((video, index) => ({
            tool_id: toolId,
            video_url: video.video_url!,
            title: video.title,
            order_index: index
          }));

        if (videosToInsert.length > 0) {
          const { error } = await supabase.from('tool_videos').insert(videosToInsert);
          if (error) throw error;
        }
      }

      await fetchAllTools();
      handleCancelEdit();
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Gagal menyimpan tool';
      setSaveError(errorMsg);
      console.error('Error saving tool:', error);
    } finally {
      setSaving(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <h2 className="text-2xl font-bold mb-6">Admin Access</h2>
          <p className="text-gray-600 mb-6">Tidak ada akses admin untuk halaman ini.</p>
          <button
            onClick={onClose}
            className="w-full bg-gray-900 text-white py-2 rounded-lg hover:bg-gray-800 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">Admin - Manage Tools</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {!showForm && (
                <button
                  onClick={handleAddNew}
                  className="mb-6 flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  <Plus className="w-4 h-4" />
                  Add New Tool
                </button>
              )}

              {showForm && editingTool && (
                <AdminToolForm
                  tool={editingTool}
                  toolLinks={editingLinks}
                  toolVideos={editingVideos}
                  onSave={handleSave}
                  onCancel={handleCancelEdit}
                  saving={saving}
                  error={saveError}
                />
              )}

              {!showForm && (
                <>
                  <div className="mb-4 text-sm text-gray-600">
                    Drag & drop untuk mengubah urutan tools
                  </div>

                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={tools.map(tool => tool.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3">
                        {tools.map((tool) => (
                          <SortableToolItem
                            key={tool.id}
                            tool={tool}
                            onToggleActive={handleToggleActive}
                            onToggleMaintenance={handleToggleMaintenance}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
