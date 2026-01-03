import React, { useState, useEffect, useCallback, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default marker icons (ES Module compatible)
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_POSITION = [30.045, 31.233]; // Cairo default
const DEFAULT_ZOOM = 15;
// Component to update map view when position changes
const MapViewUpdater = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom());
    }
  }, [position, map]);
  return null;
};

/**
 * Reusable Map Address Component
 * @param {Object} props
 * @param {string} props.address - Current address value
 * @param {string} props.location - Google Maps URL or coordinates string
 * @param {function} props.onAddressChange - Callback when address changes
 * @param {function} props.onLocationChange - Callback when location changes
 * @param {boolean} props.readOnly - Disable editing
 * @param {number} props.mapHeight - Map container height (default: 300)
 */
const MapAddress = ({
  address = "",
  location = "",
  onAddressChange,
  onLocationChange,
  readOnly = false,
  mapHeight = 300,
}) => {
  const [currentAddress, setCurrentAddress] = useState(address);
  const [position, setPosition] = useState(DEFAULT_POSITION);
  const [isSearching, setIsSearching] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  // Parse location from Google Maps URL or coordinates
  const parseLocation = useCallback((loc) => {
    if (!loc) return null;
    
    // Handle Google Maps URL: https://www.google.com/maps?q=29.9796486,31.2547696
    const urlMatch = loc.match(/q=([-\d.]+),([-\d.]+)/);
    if (urlMatch) {
      return [parseFloat(urlMatch[1]), parseFloat(urlMatch[2])];
    }
    
    // Handle direct coordinates "lat,lng"
    const coordMatch = loc.match(/([-\d.]+),([-\d.]+)/);
    if (coordMatch) {
      return [parseFloat(coordMatch[1]), parseFloat(coordMatch[2])];
    }
    
    return null;
  }, []);
  useEffect(() => {
    setCurrentAddress(address);
    const parsed = parseLocation(location);
    if (parsed) {
      setPosition(parsed);
      setMapKey(prev => prev + 1); // Force map re-render
    }
  }, [address, location, parseLocation]);

  // Format position to Google Maps URL
  const formatLocationUrl = useCallback((lat, lng) => {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  }, []);

  // Initialize from props
  useEffect(() => {
    setCurrentAddress(address);
    const parsed = parseLocation(location);
    if (parsed) {
      setPosition(parsed);
    }
  }, [address, location, parseLocation]);

  // Reverse geocode: get address from coordinates
  const reverseGeocode = useCallback(async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      );
      const data = await response.json();
      return data?.display_name || "";
    } catch (error) {
      console.error("Reverse geocode error:", error);
      return "";
    }
  }, []);

  // Forward geocode: get coordinates from address
  const forwardGeocode = useCallback(async (searchAddress) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchAddress)}`
      );
      const data = await response.json();
      if (data?.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          address: data[0].display_name,
        };
      }
      return null;
    } catch (error) {
      console.error("Forward geocode error:", error);
      return null;
    }
  }, []);

  // Update location and notify parent
  const updateLocation = useCallback(async (lat, lng, newAddress = null) => {
    const addr = newAddress || await reverseGeocode(lat, lng);
    const locationUrl = formatLocationUrl(lat, lng);
    
    setPosition([lat, lng]);
    setCurrentAddress(addr);
    
    if (onAddressChange) onAddressChange(addr);
    if (onLocationChange) onLocationChange(locationUrl);
  }, [reverseGeocode, formatLocationUrl, onAddressChange, onLocationChange]);

  // Handle marker drag
  const handleDragEnd = useCallback((e) => {
    if (readOnly) return;
    const { lat, lng } = e.target.getLatLng();
    updateLocation(lat, lng);
  }, [readOnly, updateLocation]);

  // Handle search button click
  const handleSearch = useCallback(async () => {
    if (!currentAddress.trim()) return;
    
    setIsSearching(true);
    try {
      const result = await forwardGeocode(currentAddress);
      if (result) {
        updateLocation(result.lat, result.lng, result.address);
      }
    } finally {
      setIsSearching(false);
    }
  }, [currentAddress, forwardGeocode, updateLocation]);

  // Handle Enter key in search
  const handleKeyPress = useCallback((e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  }, [handleSearch]);

  // Marker event handlers
  const markerHandlers = useMemo(() => ({
    dragend: handleDragEnd,
  }), [handleDragEnd]);

  return (
    <Box sx={{ mb: 2 }}>
    {/* Address Search */}
    <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
      <TextField
        label="Address"
        value={currentAddress}
        onChange={(e) => setCurrentAddress(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Enter address to search..."
        size="small"
        fullWidth
        disabled={readOnly}
      />
      <Button
        variant="outlined"
        onClick={handleSearch}
        disabled={readOnly || isSearching || !currentAddress.trim()}
        sx={{ minWidth: 170 }}
      >
        {isSearching ? "Searching..." : "Go To Address"}
      </Button>
    </Box>

    {/* Map Container - ADD key prop */}
    <Box sx={{ height: mapHeight, width: "100%", borderRadius: 1, overflow: "hidden", border: "1px solid #ddd" }}>
      <MapContainer
        key={mapKey}  // ADD THIS - forces re-render when position changes
        center={position}
        zoom={DEFAULT_ZOOM}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <Marker
          position={position}
          draggable={!readOnly}
          eventHandlers={markerHandlers}
        >
          <Popup>{currentAddress || "Drag to select location"}</Popup>
        </Marker>
        <MapViewUpdater position={position} />
      </MapContainer>
    </Box>

    {/* Hint text */}
    {!readOnly && (
      <Box sx={{ mt: 1, fontSize: 12, color: "text.secondary" }}>
        💡 Search an address or drag the marker to set location
      </Box>
    )}
  </Box>
  );
};

export default React.memo(MapAddress);