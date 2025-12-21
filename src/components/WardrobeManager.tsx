import { useState, useEffect } from 'react';
import { Plus, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { supabase, WardrobeItem } from '../lib/supabase';
import { uploadImage } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { normalizeColors } from '../lib/llm';

const OCCASIONS = ['casual', 'work', 'formal', 'smart-casual', 'date', 'athletic'];

export default function WardrobeManager() {
  const { user } = useAuth();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [normalizingColors, setNormalizingColors] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'top' as const,
    colorsCsv: '',
    season: [] as string[],
    formality: 'casual' as const,
    occasions: ['casual'] as string[],
    warmth: 3,
    waterproof: false,
    notes: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setItems(data);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSeasonToggle = (season: string) => {
    setFormData(prev => ({
      ...prev,
      season: prev.season.includes(season)
        ? prev.season.filter(s => s !== season)
        : [...prev.season, season]
    }));
  };

  const handleOccasionToggle = (occasion: string) => {
    setFormData(prev => ({
      ...prev,
      occasions: prev.occasions.includes(occasion)
        ? prev.occasions.filter(o => o !== occasion)
        : [...prev.occasions, occasion]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile || !user) return;

    setLoading(true);
    try {
      setNormalizingColors(true);
      const normalizedColors = await normalizeColors(formData.colorsCsv);
      setNormalizingColors(false);

      const imageUrl = await uploadImage(imageFile);

      const { error } = await supabase.from('wardrobe_items').insert({
        user_id: user.id,
        name: formData.name,
        category: formData.category,
        color: formData.colorsCsv.split(',')[0] || 'unknown',
        colors_csv: formData.colorsCsv,
        season: formData.season,
        formality: formData.formality,
        occasions: formData.occasions,
        warmth: formData.warmth,
        waterproof: formData.waterproof,
        notes: formData.notes,
        normalized_colors: normalizedColors,
        image_url: imageUrl,
      });

      if (error) throw error;

      await loadItems();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error adding item:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'top',
      colorsCsv: '',
      season: [],
      formality: 'casual',
      occasions: ['casual'],
      warmth: 3,
      waterproof: false,
      notes: '',
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const deleteItem = async (id: string) => {
    await supabase.from('wardrobe_items').delete().eq('id', id);
    await loadItems();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">My Wardrobe</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Item
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-lg shadow overflow-hidden relative group">
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-48 object-cover"
            />
            <button
              onClick={() => deleteItem(item.id)}
              className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="p-3">
              <h3 className="font-semibold text-slate-900">{item.name}</h3>
              <p className="text-sm text-slate-600 capitalize">{item.category}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {item.normalized_colors?.slice(0, 3).map((color, idx) => (
                  <span key={idx} className="text-xs bg-slate-100 px-2 py-1 rounded">{color}</span>
                ))}
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                  Warmth: {item.warmth}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">Add Wardrobe Item</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }}>
                <X className="w-6 h-6 text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Photo</label>
                <label className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center cursor-pointer hover:border-slate-400 transition-colors">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded" />
                  ) : (
                    <>
                      <ImageIcon className="w-12 h-12 text-slate-400 mb-2" />
                      <span className="text-sm text-slate-600">Click to upload photo</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    required
                  />
                </label>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="dress">Dress</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="shoes">Shoes</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Colors (comma-separated, e.g., "navy, white, gray")
                </label>
                <input
                  type="text"
                  value={formData.colorsCsv}
                  onChange={(e) => setFormData({ ...formData, colorsCsv: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  placeholder="navy, white, gray"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Formality</label>
                  <select
                    value={formData.formality}
                    onChange={(e) => setFormData({ ...formData, formality: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="casual">Casual</option>
                    <option value="business casual">Business Casual</option>
                    <option value="formal">Formal</option>
                    <option value="athletic">Athletic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Warmth (1=light, 5=heavy)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formData.warmth}
                    onChange={(e) => setFormData({ ...formData, warmth: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Seasons</label>
                <div className="flex flex-wrap gap-2">
                  {['spring', 'summer', 'fall', 'winter'].map((season) => (
                    <button
                      key={season}
                      type="button"
                      onClick={() => handleSeasonToggle(season)}
                      className={`px-3 py-1 rounded-lg capitalize ${
                        formData.season.includes(season)
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {season}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Suitable Occasions</label>
                <div className="flex flex-wrap gap-2">
                  {OCCASIONS.map((occasion) => (
                    <button
                      key={occasion}
                      type="button"
                      onClick={() => handleOccasionToggle(occasion)}
                      className={`px-3 py-1 rounded-lg capitalize ${
                        formData.occasions.includes(occasion)
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {occasion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="waterproof"
                  checked={formData.waterproof}
                  onChange={(e) => setFormData({ ...formData, waterproof: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="waterproof" className="text-sm font-medium text-slate-700">
                  Waterproof / Weather-resistant
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Notes (optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  rows={2}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white py-3 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {normalizingColors ? 'Normalizing colors with AI...' : 'Adding...'}
                  </>
                ) : (
                  'Add Item'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
