import { useState, useEffect } from 'react';
import { Plus, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { supabase, WardrobeItem, OutfitIdea } from '../lib/supabase';
import { uploadImage } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { normalizeColors } from '../lib/llm';

const OCCASIONS = ['casual', 'work', 'formal', 'smart-casual', 'date', 'athletic'];
const SEASONALITY = ['all-season', 'spring-summer', 'fall-winter', 'summer-only', 'winter-only'];

export default function OutfitIdeas() {
  const { user } = useAuth();
  const [outfits, setOutfits] = useState<OutfitIdea[]>([]);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [normalizingColors, setNormalizingColors] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    targetOccasion: 'casual',
    colorsCsv: '',
    seasonality: 'all-season',
    notes: '',
    selectedItems: [] as string[],
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    loadOutfits();
    loadWardrobeItems();
  }, []);

  const loadOutfits = async () => {
    const { data, error } = await supabase
      .from('outfit_ideas')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOutfits(data);
    }
  };

  const loadWardrobeItems = async () => {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .order('name');

    if (!error && data) {
      setWardrobeItems(data);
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

  const toggleItemSelection = (itemId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedItems: prev.selectedItems.includes(itemId)
        ? prev.selectedItems.filter(id => id !== itemId)
        : [...prev.selectedItems, itemId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      setNormalizingColors(true);
      const normalizedColors = formData.colorsCsv
        ? await normalizeColors(formData.colorsCsv)
        : [];
      setNormalizingColors(false);

      let imageUrl = undefined;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const { error } = await supabase.from('outfit_ideas').insert({
        user_id: user.id,
        name: formData.name,
        occasion: formData.targetOccasion as any,
        target_occasion: formData.targetOccasion,
        wardrobe_item_ids: formData.selectedItems,
        colors_csv: formData.colorsCsv,
        seasonality: formData.seasonality,
        notes: formData.notes,
        normalized_colors: normalizedColors,
        image_url: imageUrl,
      });

      if (error) throw error;

      await loadOutfits();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error adding outfit:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      targetOccasion: 'casual',
      colorsCsv: '',
      seasonality: 'all-season',
      notes: '',
      selectedItems: [],
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const deleteOutfit = async (id: string) => {
    await supabase.from('outfit_ideas').delete().eq('id', id);
    await loadOutfits();
  };

  const getOutfitItems = (itemIds: string[]) => {
    return wardrobeItems.filter(item => itemIds.includes(item.id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Outfit Ideas</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Outfit
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {outfits.map((outfit) => {
          const items = getOutfitItems(outfit.wardrobe_item_ids);
          return (
            <div key={outfit.id} className="bg-white rounded-lg shadow overflow-hidden relative group">
              {outfit.image_url ? (
                <img
                  src={outfit.image_url}
                  alt={outfit.name}
                  className="w-full h-64 object-cover"
                />
              ) : (
                <div className="w-full h-64 bg-slate-100 flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-2 p-4">
                    {items.slice(0, 4).map((item) => (
                      <img
                        key={item.id}
                        src={item.image_url}
                        alt={item.name}
                        className="w-24 h-24 object-cover rounded"
                      />
                    ))}
                  </div>
                </div>
              )}
              <button
                onClick={() => deleteOutfit(outfit.id)}
                className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="p-4">
                <h3 className="font-semibold text-lg text-slate-900">{outfit.name}</h3>
                <p className="text-sm text-slate-600 capitalize mt-1">
                  {outfit.target_occasion} • {outfit.seasonality}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {outfit.normalized_colors?.map((color, idx) => (
                    <span key={idx} className="text-xs bg-slate-100 px-2 py-1 rounded">{color}</span>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-2">{items.length} items</p>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">Create Outfit Idea</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }}>
                <X className="w-6 h-6 text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Outfit Photo (Optional)</label>
                <label className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center cursor-pointer hover:border-slate-400 transition-colors">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded" />
                  ) : (
                    <>
                      <ImageIcon className="w-12 h-12 text-slate-400 mb-2" />
                      <span className="text-sm text-slate-600">Click to upload complete outfit photo</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Outfit Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Occasion</label>
                  <select
                    value={formData.targetOccasion}
                    onChange={(e) => setFormData({ ...formData, targetOccasion: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    {OCCASIONS.map(occ => (
                      <option key={occ} value={occ} className="capitalize">{occ}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Seasonality</label>
                  <select
                    value={formData.seasonality}
                    onChange={(e) => setFormData({ ...formData, seasonality: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    {SEASONALITY.map(season => (
                      <option key={season} value={season} className="capitalize">
                        {season.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Colors (comma-separated, optional)
                </label>
                <input
                  type="text"
                  value={formData.colorsCsv}
                  onChange={(e) => setFormData({ ...formData, colorsCsv: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  placeholder="navy, white, gray"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Leave empty to auto-detect from selected items
                </p>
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

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Select Items ({formData.selectedItems.length})
                </label>
                <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto border border-slate-200 rounded-lg p-2">
                  {wardrobeItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleItemSelection(item.id)}
                      className={`relative border-2 rounded-lg overflow-hidden ${
                        formData.selectedItems.includes(item.id)
                          ? 'border-slate-900'
                          : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-24 object-cover"
                      />
                      {formData.selectedItems.includes(item.id) && (
                        <div className="absolute inset-0 bg-slate-900 bg-opacity-30 flex items-center justify-center">
                          <div className="bg-white rounded-full p-1">
                            <svg className="w-4 h-4 text-slate-900" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      )}
                      <p className="text-xs p-1 text-center bg-white">{item.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || formData.selectedItems.length === 0}
                className="w-full bg-slate-900 text-white py-3 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {normalizingColors ? 'Normalizing colors with AI...' : 'Creating...'}
                  </>
                ) : (
                  'Create Outfit'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
