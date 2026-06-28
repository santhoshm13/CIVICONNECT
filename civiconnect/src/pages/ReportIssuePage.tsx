import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { 
  MapPin, 
  HardHat, 
  Droplet, 
  Lightbulb, 
  Trash2, 
  AlertTriangle, 
  Trees, 
  Bus, 
  ShieldAlert,
  ChevronLeft, 
  ChevronRight,
  UploadCloud,
  X,
  Camera,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Compass,
  Activity
} from "lucide-react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

const defaultCenter = { lat: 20.5937, lng: 78.9629 };
const defaultZoom = 5;

// Custom colored markers for each issue category using Leaflet divIcon
const createCustomMarker = (category: string) => {
  const colors: Record<string, string> = {
    Roads: '#F97316',
    Water: '#0EA5E9',
    Electricity: '#EAB308',
    Sanitation: '#22C55E',
    PublicSafety: '#EF4444',
    Parks: '#84CC16',
    Transport: '#8B5CF6',
    Other: '#6B7280'
  };
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background: ${colors[category] || '#6B7280'};
      width: 24px;
      height: 24px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2.5px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24]
  });
};

const userLocationIcon = L.divIcon({
  className: 'user-location-marker',
  html: `<div style="
    background: #3B82F6;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

// Programmatic Pan and Zoom for React Leaflet Map
function MapController({ center, zoom }: { center: { lat: number; lng: number }; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], zoom);
  }, [center, zoom, map]);
  return null;
}

// React Leaflet Map Click Handler
function MapEvents({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

// Free reverse geocoding with OpenStreetMap Nominatim
const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await response.json();
    return data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  } catch (error) {
    console.error(error);
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
};

export const ReportIssuePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // Step 1 State: Location
  const [address, setAddress] = useState("Connaught Place, New Delhi, Delhi 110001");
  const [coordinates, setCoordinates] = useState(defaultCenter);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searching, setSearching] = useState(false);
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [mapZoom, setMapZoom] = useState(defaultZoom);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const pos = { lat: latitude, lng: longitude };
          setUserLocation(pos);
          setCoordinates(pos);
          setMapCenter(pos);
          setMapZoom(15);
          const addr = await reverseGeocode(latitude, longitude);
          setAddress(addr);
        },
        () => {
          console.log("Location permission denied, using default center");
          toast.warning("Location permission denied. Please search for your location manually using the search bar.");
        },
        { enableHighAccuracy: true }
      );
    }
  }, []);

  const handleSearchChange = async (val: string) => {
    setSearchQuery(val);
    if (val.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5&countrycodes=in`
      );
      const data = await response.json();
      setSuggestions(data);
      setShowDropdown(true);
    } catch (err) {
      console.error("Search error", err);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSuggestion = (s: any) => {
    const lat = parseFloat(s.lat);
    const lng = parseFloat(s.lon);
    setCoordinates({ lat, lng });
    setAddress(s.display_name);
    setMapCenter({ lat, lng });
    setMapZoom(17);
    setSearchQuery(s.display_name);
    setShowDropdown(false);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoordinates({ lat: latitude, lng: longitude });
          setMapCenter({ lat: latitude, lng: longitude });
          setMapZoom(17);
          const addr = await reverseGeocode(latitude, longitude);
          setAddress(addr);
          toast.success("Location synchronized successfully.");
        },
        (error) => {
          console.error(error);
          toast.warning("Location permission denied. Please search for your location manually using the search bar.");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser.");
    }
  };

  const onMapClick = async (lat: number, lng: number) => {
    setCoordinates({ lat, lng });
    const addr = await reverseGeocode(lat, lng);
    setAddress(addr);
  };

  // Step 2 State: Category
  const [category, setCategory] = useState<string>("Roads");

  // Step 3 State: Details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Step 4 State: Media
  const [images, setImages] = useState<string[]>([]);
  
  // Wizard flow step tracker
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Media uploading handlers

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).slice(0, 5 - images.length).forEach((file: any) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImages(prev => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !address) {
      setError("Please select an address or pinpoint a location first.");
      return;
    }
    if (currentStep === 2 && !category) {
      setError("Please choose a category to proceed.");
      return;
    }
    if (currentStep === 3) {
      if (!title || title.length < 5) {
        setError("Title is required and must be at least 5 characters.");
        return;
      }
      if (!description || description.length < 15) {
        setError("Description is required and must be at least 15 characters to explain the hazard.");
        return;
      }
    }
    setError(null);
    setCurrentStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setError(null);
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        title,
        description,
        category,
        priority,
        location: address,
        coordinates,
        images,
        isAnonymous
      };

      await api.post("/issues", payload);
      toast.success("Thank you! Your civic issue has been logged, prioritized, and assigned to city technicians.");
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to submit civic issue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { name: "Roads", icon: <HardHat className="w-5 h-5" />, color: "text-[#2563EB]", bg: "bg-[#F0F9FF]", desc: "Potholes, paving, lane markings, sidewalks" },
    { name: "Water", icon: <Droplet className="w-5 h-5" />, color: "text-[#059669]", bg: "bg-[#ECFDF5]", desc: "Water pipe bursts, street flooding, drainage leaks" },
    { name: "Electricity", icon: <Lightbulb className="w-5 h-5" />, color: "text-[#D97706]", bg: "bg-[#FFFBEB]", desc: "Broken streetlights, dangling wires, outages" },
    { name: "Sanitation", icon: <Trash2 className="w-5 h-5" />, color: "text-[#E11D48]", bg: "bg-[#FFF1F2]", desc: "Overflowing public dumpsters, litter heaps" },
    { name: "PublicSafety", icon: <AlertTriangle className="w-5 h-5" />, color: "text-[#7C3AED]", bg: "bg-[#F5F3FF]", desc: "Security risks, structural safety, blockages" },
    { name: "Parks", icon: <Trees className="w-5 h-5" />, color: "text-emerald-700", bg: "bg-emerald-50", desc: "Damaged playground gear, fallen park trees" },
    { name: "Transport", icon: <Bus className="w-5 h-5" />, color: "text-blue-700", bg: "bg-blue-50", desc: "Broken traffic signs, damaged bus terminals" },
    { name: "Other", icon: <ShieldAlert className="w-5 h-5" />, color: "text-gray-700", bg: "bg-gray-100", desc: "General public infrastructure issues" }
  ];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8" id="report-issue-wizard">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="font-sans font-extrabold text-3xl text-[#111827] tracking-tight">Report Civic Issue</h1>
          <p className="text-sm text-[#6B7280]">
            Help city divisions resolve hazards. Progress through the 5-step wizard.
          </p>
        </div>

        {/* Step Indicators / Progress bar */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between">
            {Array.from({ length: 5 }).map((_, i) => {
              const stepNum = i + 1;
              const isCompleted = currentStep > stepNum;
              const isActive = currentStep === stepNum;
              return (
                <div key={i} className="flex flex-col items-center flex-grow relative">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono border-2 transition-colors z-10 ${
                    isCompleted ? "bg-[#2563EB] text-white border-[#2563EB]" :
                    isActive ? "bg-[#F0F9FF] text-[#2563EB] border-[#2563EB]" :
                    "bg-white text-[#9CA3AF] border-[#E5E7EB]"
                  }`}>
                    {isCompleted ? <CheckCircle className="w-5.5 h-5.5" /> : stepNum}
                  </div>
                  <span className={`text-[10px] font-bold uppercase mt-2 ${isActive ? "text-[#2563EB]" : "text-[#6B7280]"}`}>
                    {stepNum === 1 ? "Location" : stepNum === 2 ? "Category" : stepNum === 3 ? "Details" : stepNum === 4 ? "Media" : "Review"}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Progress bar line */}
          <div className="relative mt-4 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
            <div 
              className="bg-[#2563EB] h-full transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Error notification banner */}
        {error && (
          <div className="p-3.5 bg-[#FFF1F2] border border-[#FFF1F2] text-[#E11D48] rounded-xl flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Step Content Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-sm min-h-[300px]">
          
          {/* STEP 1: Location */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-[#111827]">Where is the problem located?</h3>
                <p className="text-xs text-[#6B7280]">Select the exact location or search by address below. You can also drag the marker to adjust the exact position.</p>
              </div>

              {/* Nominatim Search input */}
              <div className="relative z-50">
                <div className="relative">
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
                    placeholder="Search for a location in India..."
                    className="w-full px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  {searchQuery && (
                    <button 
                      type="button" 
                      onClick={() => { setSearchQuery(""); setSuggestions([]); setShowDropdown(false); }}
                      className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {searching && (
                  <div className="absolute right-10 top-3">
                    <Activity className="w-4 h-4 animate-spin text-[#2563EB]" />
                  </div>
                )}
                {showDropdown && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-[#E5E7EB] rounded-lg shadow-xl max-h-60 overflow-y-auto z-50">
                    {suggestions.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectSuggestion(s)}
                        className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F3F4F6] text-[#374151] border-b border-gray-100 last:border-b-0 block"
                      >
                        {s.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Geolocation Button */}
              <button 
                type="button" 
                onClick={getCurrentLocation}
                className="w-full py-2.5 bg-[#F0F9FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider rounded-lg border border-[#2563EB]/20 flex items-center justify-center gap-1.5 hover:bg-[#2563EB] hover:text-white transition-all"
              >
                <Compass className="w-4 h-4" /> Sync With My GPS Location
              </button>

              {/* Interactive OpenStreetMap Leaflet Canvas */}
              <div className="border border-[#E5E7EB] rounded-xl overflow-hidden relative h-96 bg-gray-50 shadow-inner z-10">
                <MapContainer
                  center={[coordinates.lat, coordinates.lng]}
                  zoom={mapZoom}
                  style={{ width: "100%", height: "100%" }}
                  zoomControl={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  
                  {/* Issue Dropped Pin Marker */}
                  <Marker 
                    position={[coordinates.lat, coordinates.lng]}
                    draggable={true}
                    icon={createCustomMarker(category)}
                    eventHandlers={{
                      dragend: async (e) => {
                        const marker = e.target;
                        const pos = marker.getLatLng();
                        setCoordinates({ lat: pos.lat, lng: pos.lng });
                        const addr = await reverseGeocode(pos.lat, pos.lng);
                        setAddress(addr);
                      }
                    }}
                  />

                  {/* User Current Geolocation Blue Marker */}
                  {userLocation && (
                    <Marker
                      position={[userLocation.lat, userLocation.lng]}
                      icon={userLocationIcon}
                    />
                  )}

                  <MapController center={coordinates} zoom={mapZoom} />
                  <MapEvents onClick={onMapClick} />
                </MapContainer>

                {/* Floating Geolocation Button */}
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  className="absolute bottom-4 right-4 z-[400] p-2.5 bg-white rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center text-gray-700"
                  title="Center and drop pin on current location"
                >
                  <MapPin className="w-5 h-5 text-[#2563EB]" />
                </button>
              </div>

              {/* Selected location display card */}
              <div className="p-4 bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#2563EB] mt-0.5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-[#111827]">Selected Pinpoint Address</p>
                  <p className="text-[#374151] mt-0.5 leading-relaxed font-semibold">{address}</p>
                  <p className="text-gray-400 font-mono mt-1 text-[10px]">Coordinates: {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Category */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-[#111827]">Select Issue Category</h3>
                <p className="text-xs text-[#6B7280]">Select the division that corresponds to the local complaint.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat, idx) => (
                  <div 
                    key={idx}
                    onClick={() => setCategory(cat.name)}
                    className={`p-4 border rounded-xl cursor-pointer transition-all flex items-start gap-3.5 ${
                      category === cat.name 
                        ? "border-[#2563EB] bg-[#F0F9FF] ring-2 ring-[#2563EB]/15" 
                        : "border-[#E5E7EB] bg-white hover:bg-[#FAFAF8]"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl flex-shrink-0 ${cat.bg} ${cat.color}`}>
                      {cat.icon}
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-sm text-[#111827] flex items-center gap-1.5">
                        {cat.name}
                        {category === cat.name && <span className="w-1.5 h-1.5 bg-[#2563EB] rounded-full inline-block" />}
                      </p>
                      <p className="text-xs text-[#6B7280] leading-relaxed">{cat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Details */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-[#111827]">Describe the complaint</h3>
                <p className="text-xs text-[#6B7280]">Provide clean details so local crews understand the issue immediately.</p>
              </div>

              {/* Title Input */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                  Brief Issue Title <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deep Pothole on Guerrero & 22nd crosswalk"
                  className="w-full px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                />
                <p className="text-[10px] text-[#6B7280]">Keep it clear, concise, and specific.</p>
              </div>

              {/* Description Input */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                    Detailed Hazard Description <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] font-mono font-bold text-[#6B7280]">
                    {description.length}/500 chars
                  </span>
                </div>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                  placeholder="Explain what the hazard looks like, what safety concerns it raises, and how long it has been visible. Give details to help our crews find it."
                  rows={4}
                  className="w-full px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB] leading-relaxed"
                />
                <p className="text-[10px] text-[#6B7280]">Minimum 15 characters required.</p>
              </div>

              {/* Priority Chips */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                  Hazard Priority Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(["Low", "Medium", "High", "Critical"] as const).map(p => {
                    const activeColors = {
                      Low: "bg-blue-50 border-[#2563EB] text-[#2563EB]",
                      Medium: "bg-[#FFFBEB] border-[#D97706] text-[#D97706]",
                      High: "bg-orange-50 border-orange-600 text-orange-700",
                      Critical: "bg-[#FFF1F2] border-[#E11D48] text-[#E11D48]"
                    };

                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setPriority(p)}
                        className={`py-2 text-xs font-bold rounded-lg border text-center transition-all ${
                          priority === p 
                            ? activeColors[p] + " ring-1 ring-current/15 shadow-sm"
                            : "bg-white border-[#E5E7EB] text-[#6B7280] hover:bg-[#FAFAF8]"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Anonymous Checkbox */}
              <div className="p-4 bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl flex items-start gap-3">
                <input 
                  type="checkbox" 
                  id="anonymous-toggle"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-[#2563EB] border-[#E5E7EB] focus:ring-[#2563EB] rounded"
                />
                <div className="text-xs">
                  <label htmlFor="anonymous-toggle" className="font-bold text-[#111827] select-none cursor-pointer">
                    Report Anonymously
                  </label>
                  <p className="text-[#6B7280] mt-0.5 leading-relaxed">
                    Toggle to hide your profile info from public feed and cards. Government administrators can still contact you for follow-up details if necessary.
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* STEP 4: Media Upload */}
          {currentStep === 4 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-[#111827]">Upload Physical Proof</h3>
                <p className="text-xs text-[#6B7280]">Uploading dynamic visual evidence helps technicians locate and resolve issues 3x faster.</p>
              </div>

              {/* Drag and drop upload zone */}
              <div className="border-2 border-dashed border-[#E5E7EB] hover:border-[#2563EB] rounded-2xl p-8 text-center cursor-pointer transition-colors relative bg-[#FAFAF8]">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={images.length >= 5}
                />
                <UploadCloud className="w-10 h-10 text-[#2563EB] mx-auto mb-3" />
                <h4 className="font-bold text-sm text-[#111827]">Drag and drop images here</h4>
                <p className="text-xs text-[#6B7280] mt-1">Accepting image files (JPG, PNG). Maximum 5 images.</p>
                
                <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-lg shadow-sm text-xs font-bold text-[#374151]">
                  <Camera className="w-4 h-4 text-[#2563EB]" /> Simulate Camera Capture
                </div>
              </div>

              {/* Upload Grid */}
              {images.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">Uploaded Visuals ({images.length}/5)</span>
                  <div className="grid grid-cols-5 gap-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="aspect-square bg-gray-100 rounded-xl overflow-hidden border border-[#E5E7EB] relative group">
                        <img src={img} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          type="button" 
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-black/60 text-white hover:bg-rose-600 rounded-full transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Review */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-[#111827]">Review Civic Report</h3>
                <p className="text-xs text-[#6B7280]">Verify all parameters below are accurate before final submission.</p>
              </div>

              {/* Overview Details Card */}
              <div className="bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Issue Title</span>
                    <span className="block font-extrabold text-[#111827] mt-1 text-sm">{title}</span>
                  </div>
                  <div>
                    <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Selected Category</span>
                    <span className="block font-bold text-[#2563EB] mt-1 text-sm">{category}</span>
                  </div>
                  <div>
                    <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Report Priority</span>
                    <span className="block font-bold text-rose-600 mt-1 text-sm">{priority} Priority</span>
                  </div>
                  <div>
                    <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Submission Visibility</span>
                    <span className="block font-bold text-[#374151] mt-1 text-sm">{isAnonymous ? "Anonymous Citizen" : "Public (Alex Rivera)"}</span>
                  </div>
                </div>

                <div className="text-xs pt-3 border-t">
                  <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Detailed Description</span>
                  <p className="text-[#374151] leading-relaxed mt-1">{description}</p>
                </div>

                <div className="text-xs pt-3 border-t flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#2563EB] flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Exact Location</span>
                    <p className="text-[#374151] mt-0.5 font-mono">{address}</p>
                  </div>
                </div>

                {images.length > 0 && (
                  <div className="text-xs pt-3 border-t space-y-2">
                    <span className="block font-bold text-[#6B7280] uppercase tracking-wider">Uploaded Media ({images.length})</span>
                    <div className="flex gap-2.5">
                      {images.map((img, idx) => (
                        <img key={idx} src={img} alt="Preview" className="w-12 h-12 object-cover rounded-lg border" />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Citizen pledge reminder */}
              <div className="p-4 bg-[#ECFDF5] border border-[#ECFDF5] text-[#059669] rounded-xl flex items-start gap-2.5 text-xs leading-relaxed">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-[#059669]" />
                <div>
                  <p className="font-bold">Verified Submission Integrity</p>
                  <p className="text-emerald-800 mt-0.5">By submitting, you represent that this report is factual and complies with community guidelines. You will receive 50 points and notification updates on resolution progress.</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Wizard Footer Navigation */}
        <div className="flex justify-between items-center bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-3 border border-[#E5E7EB] hover:bg-[#FAFAF8] text-[#374151] text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 active:scale-97 transition-all"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-5 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 active:scale-97 transition-all ml-auto shadow-sm"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-3 bg-[#059669] hover:bg-[#047857] disabled:bg-[#059669]/60 text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 active:scale-97 transition-all ml-auto shadow-sm"
            >
              {loading ? "Submitting..." : "Submit Civic Report"} <CheckCircle className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </Layout>
  );
};
