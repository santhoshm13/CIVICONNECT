import React, { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Issue } from "../types";
import { 
  MapPin, 
  Filter, 
  Layers, 
  Compass, 
  Sliders, 
  Info, 
  AlertCircle,
  CheckCircle,
  Eye,
  Activity,
  Maximize2
} from "lucide-react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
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

export const MapViewPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [mapZoom, setMapZoom] = useState(defaultZoom);

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get("category") || "All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [radius, setRadius] = useState<number>(5); // miles

  useEffect(() => {
    loadIssues();
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(pos);
          setMapCenter(pos);
          setMapZoom(12);
        },
        () => {
          console.log("Location permission denied, using default center");
          toast.warning("Location permission denied. Defaulting to Central India view.");
        },
        { enableHighAccuracy: true }
      );
    }
  }, []);

  const loadIssues = async () => {
    try {
      setLoading(true);
      const data = await api.get<Issue[]>("/issues");
      setIssues(data);
      
      // Auto-focus first issue if any
      if (data.length > 0) {
        setSelectedIssue(data[0]);
      }
    } catch (err) {
      console.error("Failed to load map issues", err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredIssues = () => {
    let results = [...issues];
    if (selectedCategory !== "All") {
      results = results.filter(i => i.category.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (selectedStatus !== "All") {
      results = results.filter(i => i.status.toLowerCase() === selectedStatus.toLowerCase());
    }
    return results;
  };

  const filtered = getFilteredIssues();

  // Color categories helper for pins
  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "roads": return "bg-[#2563EB]";
      case "water": return "bg-[#059669]";
      case "electricity": return "bg-[#D97706]";
      case "sanitation": return "bg-[#E11D48]";
      case "publicsafety": return "bg-[#7C3AED]";
      default: return "bg-gray-600";
    }
  };

  const handleMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const userPos = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        setUserLocation(userPos);
        setMapCenter(userPos);
        setMapZoom(15);
        toast.success("Map centered on your current GPS location.");
      }, () => {
        toast.warning("Geolocation permission denied. Please allow location permissions to center map.");
      });
    } else {
      toast.error("Geolocation is not supported by your browser.");
    }
  };

  return (
    <Layout>
      <div className="flex-grow flex flex-col md:flex-row h-[calc(100vh-4rem)] overflow-hidden" id="map-view-container">
        
        {/* Floating Left Control Panel (Sidebar) */}
        <div className="w-full md:w-80 bg-white border-r border-[#E5E7EB] flex flex-col justify-between p-5 space-y-6 flex-shrink-0 overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-sans font-extrabold text-base text-[#111827] uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4.5 h-4.5 text-[#2563EB]" /> Map Filters
              </h2>
              <span className="px-2.5 py-1 bg-[#F0F9FF] text-[#2563EB] text-xs font-bold rounded-full">
                {filtered.length} visible
              </span>
            </div>

            {/* Category selection dropdown */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider">
                Civic Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E5E7EB] rounded-lg text-xs font-bold focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">All Categories</option>
                <option value="Roads">Roads & Pavement</option>
                <option value="Water">Water Supply</option>
                <option value="Electricity">Electricity & Grid</option>
                <option value="Sanitation">Sanitation</option>
                <option value="PublicSafety">Public Safety</option>
              </select>
            </div>

            {/* Status Selection */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider">
                Resolution Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E5E7EB] rounded-lg text-xs font-bold focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">All Statuses</option>
                <option value="Reported">Reported</option>
                <option value="Verified">Verified</option>
                <option value="InProgress">InProgress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            {/* Radius Selector */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-[#6B7280] uppercase">
                <span>Search Radius</span>
                <span className="text-[#2563EB]">{radius} Miles</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="25" 
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            {/* Legend visual dots */}
            <div className="pt-4 border-t border-[#E5E7EB] space-y-2">
              <span className="block text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider">Category Legend</span>
              <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#374151]">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Roads
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Water
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D97706]" /> Electricity
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" /> Sanitation
                </div>
              </div>
            </div>
          </div>

          {/* Current location lock button */}
          <button
            onClick={handleMyLocation}
            className="w-full py-3 bg-[#F0F9FF] border border-[#2563EB]/20 text-[#2563EB] text-xs font-extrabold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-sm"
          >
            <Compass className="w-4.5 h-4.5 animate-spin" style={{ animationDuration: '6s' }} /> Center My GPS
          </button>
        </div>

        {/* Full screen Map Section (Relative canvas placeholder) */}
        <div className="flex-grow bg-[#F0F9FF] relative overflow-hidden flex items-center justify-center">
          
          <MapContainer
            center={[mapCenter.lat, mapCenter.lng]}
            zoom={mapZoom}
            style={{ width: "100%", height: "100%" }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <MarkerClusterGroup chunkedLoading>
              {filtered.map((item) => {
                return (
                  <Marker
                    key={item.id}
                    position={[item.coordinates.lat, item.coordinates.lng]}
                    title={item.title}
                    icon={createCustomMarker(item.category)}
                    eventHandlers={{
                      click: () => setSelectedIssue(item)
                    }}
                  />
                );
              })}
            </MarkerClusterGroup>

            {/* Show user current geolocation blue marker */}
            {userLocation && (
              <Marker
                position={[userLocation.lat, userLocation.lng]}
                icon={userLocationIcon}
              />
            )}

            <MapController center={mapCenter} zoom={mapZoom} />
          </MapContainer>

          {/* Floating current location target lock button */}
          <button
            type="button"
            onClick={handleMyLocation}
            className="absolute top-4 right-4 z-10 p-2.5 bg-white rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center text-gray-700"
            title="Locate Me"
          >
            <Compass className="w-5 h-5 text-[#2563EB]" />
          </button>

          {/* Marker popup modal overlay (Bottom-centered or Floating) */}
          {selectedIssue && (
            <div className="absolute bottom-6 right-6 left-6 md:left-auto md:w-96 bg-white/95 backdrop-blur rounded-2xl p-4 shadow-2xl border border-[#E5E7EB] z-20 animate-in fade-in slide-in-from-bottom-4 duration-250 flex gap-4">
              <img 
                src={selectedIssue.images[0] || "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=150&auto=format&fit=crop&q=80"} 
                alt="thumbnail" 
                className="w-20 h-20 rounded-xl object-cover border"
              />
              <div className="flex-grow space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="px-2.5 py-0.5 bg-[#F0F9FF] text-[#2563EB] text-[9px] font-bold uppercase rounded">
                    {selectedIssue.category}
                  </span>
                  <span className="text-[10px] font-mono text-[#6B7280]">
                    {selectedIssue.status}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-[#111827] line-clamp-1">{selectedIssue.title}</h4>
                <div className="flex items-center gap-1 text-[11px] text-[#6B7280]">
                  <MapPin className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                  <span className="truncate">{selectedIssue.location}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t">
                  <span className="text-[10px] text-[#9CA3AF]">
                    {selectedIssue.votes.length} upvotes
                  </span>
                  <Link 
                    to={`/issues/${selectedIssue.id}`}
                    className="text-[11px] text-[#2563EB] font-bold hover:underline inline-flex items-center gap-0.5"
                  >
                    View Details <Maximize2 className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </Layout>
  );
};
