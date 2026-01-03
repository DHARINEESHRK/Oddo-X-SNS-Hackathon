import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, Plus, Calendar, DollarSign, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface City {
    id: number;
    name: string;
    state_province: string;
    country_name: string;
    image_url: string;
    cost_index: number;
}

interface AddStopModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (stopData: any) => Promise<void>;
}

export function AddStopModal({ isOpen, onClose, onAdd }: AddStopModalProps) {
    const [step, setStep] = useState<'search' | 'details'>('search');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<City[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedCity, setSelectedCity] = useState<City | null>(null);
    const [details, setDetails] = useState({
        arrival_date: '',
        accommodation_budget: '',
        notes: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (searchQuery.length >= 2) {
                setIsSearching(true);
                try {
                    const token = localStorage.getItem('accessToken');
                    const response = await fetch(`http://localhost:5000/api/cities?search=${encodeURIComponent(searchQuery)}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    const data = await response.json();
                    if (data.success) {
                        setSearchResults(data.data.cities);
                    }
                } catch (error) {
                    console.error('Search error:', error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleCitySelect = (city: City) => {
        setSelectedCity(city);
        setStep('details');
        setSearchQuery('');
        setSearchResults([]);
    };

    const handleSubmit = async () => {
        if (!selectedCity) return;
        setIsSubmitting(true);
        try {
            await onAdd({
                city_id: selectedCity.id,
                arrival_date: details.arrival_date, // Backend checks this
                accommodation_budget: parseFloat(details.accommodation_budget) || 0,
                notes: details.notes
            });
            handleClose();
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setStep('search');
        setSearchQuery('');
        setSearchResults([]);
        setSelectedCity(null);
        setDetails({ arrival_date: '', accommodation_budget: '', notes: '' });
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                    />
                    <motion.div
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 w-full max-w-md overflow-hidden"
                        initial={{ opacity: 0, scale: 0.95, y: '-40%' }}
                        animate={{ opacity: 1, scale: 1, y: '-50%' }}
                        exit={{ opacity: 0, scale: 0.95, y: '-40%' }}
                    >
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-semibold text-gray-800">
                                {step === 'search' ? 'Add Destination' : 'Trip Details'}
                            </h2>
                            <button onClick={handleClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6">
                            {step === 'search' ? (
                                <div className="space-y-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Search for a city..."
                                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            autoFocus
                                        />
                                        {isSearching && (
                                            <Loader2 className="absolute right-3 top-3 text-blue-500 animate-spin" size={18} />
                                        )}
                                    </div>

                                    <div className="max-h-[300px] overflow-y-auto space-y-2">
                                        {searchResults.map((city) => (
                                            <motion.button
                                                key={city.id}
                                                className="w-full p-3 flex items-center gap-4 hover:bg-blue-50 rounded-xl transition-colors text-left group"
                                                onClick={() => handleCitySelect(city)}
                                                whileHover={{ x: 4 }}
                                            >
                                                <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                                                    <img src={city.image_url} alt={city.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-800 group-hover:text-blue-700">{city.name}</h3>
                                                    <p className="text-sm text-gray-500">{city.state_province}, {city.country_name}</p>
                                                </div>
                                            </motion.button>
                                        ))}
                                        {searchQuery.length > 2 && searchResults.length === 0 && !isSearching && (
                                            <p className="text-center text-gray-500 py-4">No cities found matching "{searchQuery}"</p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                        <img src={selectedCity?.image_url} alt={selectedCity?.name} className="w-16 h-16 rounded-lg object-cover" />
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-lg">{selectedCity?.name}</h3>
                                            <p className="text-sm text-blue-600 font-medium">{selectedCity?.state_province}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Date (Optional)</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-3 top-3 text-gray-400" size={18} />
                                                <input
                                                    type="date"
                                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    value={details.arrival_date}
                                                    onChange={(e) => setDetails({ ...details, arrival_date: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Accommodation Budget</label>
                                            <div className="relative">
                                                <DollarSign className="absolute left-3 top-3 text-gray-400" size={18} />
                                                <input
                                                    type="number"
                                                    placeholder="0.00"
                                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    value={details.accommodation_budget}
                                                    onChange={(e) => setDetails({ ...details, accommodation_budget: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                            <textarea
                                                placeholder="Any plans for this stop?"
                                                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none h-24 resize-none"
                                                value={details.notes}
                                                onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-4 flex gap-3">
                                        <button
                                            className="flex-1 py-2.5 px-4 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
                                            onClick={() => setStep('search')}
                                        >
                                            Back
                                        </button>
                                        <button
                                            className="flex-1 py-2.5 px-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-70 flex justify-center items-center gap-2"
                                            onClick={handleSubmit}
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                                            Add to Trip
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
