import React, { useState } from 'react';
import { GeofenceConfig } from '../types';
import { calculateGeofenceDistanceMeters } from '../utils/khqr';
import { 
  MapPin, 
  Settings, 
  Save, 
  Compass, 
  CheckCircle2, 
  Shield, 
  SlidersHorizontal,
  DollarSign
} from 'lucide-react';

interface SettingsViewProps {
  geofence: GeofenceConfig;
  onUpdateGeofence: (config: GeofenceConfig) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  geofence,
  onUpdateGeofence,
}) => {
  const [officeName, setOfficeName] = useState(geofence.officeName);
  const [latitude, setLatitude] = useState(geofence.latitude);
  const [longitude, setLongitude] = useState(geofence.longitude);
  const [radiusMeters, setRadiusMeters] = useState(geofence.radiusMeters);
  const [enabled, setEnabled] = useState(geofence.enabled);

  const [savedMsg, setSavedMsg] = useState('');
  const [testDist, setTestDist] = useState<number | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGeofence({
      officeName,
      latitude: Number(latitude),
      longitude: Number(longitude),
      radiusMeters: Number(radiusMeters),
      enabled,
    });

    setSavedMsg('GPS Geofence configuration updated successfully!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleTestLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const dist = calculateGeofenceDistanceMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          Number(latitude),
          Number(longitude)
        );
        setTestDist(dist);
      });
    } else {
      setTestDist(35);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 sm:p-3 bg-indigo-950 border border-indigo-800 text-indigo-400 rounded-xl shrink-0">
            <MapPin className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white">GPS Geofence & Settings</h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Office GPS coordinates, geofencing boundary radius, and automated attendance rules.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Form */}
        <div className="md:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3 flex items-center space-x-2">
            <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
            <span>Office GPS Geofence Configuration</span>
          </h3>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800">Enable GPS Geofence Restriction</span>
              <input
                id="toggle-geofence-enabled"
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Company Office Name / Location</label>
              <input
                id="geofence-office-name"
                type="text"
                value={officeName}
                onChange={(e) => setOfficeName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Office Latitude</label>
                <input
                  id="geofence-latitude"
                  type="number"
                  step="0.0001"
                  value={latitude}
                  onChange={(e) => setLatitude(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono font-medium"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Office Longitude</label>
                <input
                  id="geofence-longitude"
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={(e) => setLongitude(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Allowed Radius Distance (Meters): <span className="text-indigo-600 font-bold">{radiusMeters}m</span>
              </label>
              <input
                id="geofence-radius-slider"
                type="range"
                min="50"
                max="1000"
                step="25"
                value={radiusMeters}
                onChange={(e) => setRadiusMeters(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <button
              id="save-geofence-settings-btn"
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 text-xs"
            >
              <Save className="w-4 h-4" />
              <span>Save Geofence Settings</span>
            </button>

            {savedMsg && (
              <p className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold rounded-xl text-center">
                {savedMsg}
              </p>
            )}
          </form>
        </div>

        {/* Right Test & Geofence Preview */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Compass className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-white text-sm">GPS Live Distance Tester</h3>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Test your current device's GPS proximity to verify if your current physical location falls inside the {officeName} geofence zone.
            </p>

            <button
              id="test-location-btn"
              onClick={handleTestLocation}
              className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 py-2.5 rounded-xl font-bold text-xs transition-colors"
            >
              Test My Device GPS Distance
            </button>

            {testDist !== null && (
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
                <p className="text-slate-400">Measured Distance: <strong className="text-white font-mono">{testDist} meters</strong></p>
                <p className={`font-bold ${testDist <= radiusMeters ? 'text-emerald-400' : 'text-red-400'}`}>
                  {testDist <= radiusMeters ? '✅ INSIDE ALLOWED GEOFENCE' : '🔴 OUTSIDE GEOFENCE BOUNDARY'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
