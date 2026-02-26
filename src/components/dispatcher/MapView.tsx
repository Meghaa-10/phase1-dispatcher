import { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Notification } from '@/types/fsm';
import { getRegionTaskCounts } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { MapPin } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface MapViewProps {
  notifications: Notification[];
}

// Real lat/lng coordinates for all regions
interface RegionCoord {
  name: string;
  area: 'Yorkshire' | 'Scotland';
  lat: number;
  lng: number;
}

const regionCoordinates: RegionCoord[] = [
  // Scotland
  { name: 'Inverness', area: 'Scotland', lat: 57.4778, lng: -4.2247 },
  { name: 'Aberdeen', area: 'Scotland', lat: 57.1497, lng: -2.0943 },
  { name: 'Perth', area: 'Scotland', lat: 56.3952, lng: -3.4372 },
  { name: 'Dundee', area: 'Scotland', lat: 56.4620, lng: -2.9707 },
  { name: 'Stirling', area: 'Scotland', lat: 56.1165, lng: -3.9369 },
  { name: 'Edinburgh', area: 'Scotland', lat: 55.9533, lng: -3.1883 },
  { name: 'Glasgow', area: 'Scotland', lat: 55.8642, lng: -4.2518 },
  { name: 'Falkirk', area: 'Scotland', lat: 56.0019, lng: -3.7839 },
  { name: 'Ayr', area: 'Scotland', lat: 55.4588, lng: -4.6292 },
  { name: 'Dumfries', area: 'Scotland', lat: 55.0700, lng: -3.6050 },
  // Yorkshire
  { name: 'Skipton', area: 'Yorkshire', lat: 53.9609, lng: -2.0174 },
  { name: 'Harrogate', area: 'Yorkshire', lat: 53.9921, lng: -1.5418 },
  { name: 'York', area: 'Yorkshire', lat: 53.9583, lng: -1.0803 },
  { name: 'Scarborough', area: 'Yorkshire', lat: 54.2811, lng: -0.3990 },
  { name: 'Bradford', area: 'Yorkshire', lat: 53.7960, lng: -1.7594 },
  { name: 'Leeds', area: 'Yorkshire', lat: 53.8008, lng: -1.5491 },
  { name: 'Wakefield', area: 'Yorkshire', lat: 53.6833, lng: -1.4977 },
  { name: 'Huddersfield', area: 'Yorkshire', lat: 53.6458, lng: -1.7850 },
  { name: 'Doncaster', area: 'Yorkshire', lat: 53.5228, lng: -1.1285 },
  { name: 'Sheffield', area: 'Yorkshire', lat: 53.3811, lng: -1.4701 },
];

// Map center: midpoint between Scotland and Yorkshire
const MAP_CENTER: [number, number] = [55.4, -2.5];
const MAP_ZOOM = 6;

const getMarkerColor = (count: number, maxCount: number): string => {
  if (count === 0) return '#94a3b8'; // slate-400
  const ratio = count / maxCount;
  if (ratio > 0.75) return '#ef4444'; // red-500
  if (ratio > 0.5) return '#f97316'; // orange-500
  if (ratio > 0.25) return '#eab308'; // yellow-500
  return '#22c55e'; // green-500
};

const getMarkerRadius = (count: number, maxCount: number): number => {
  if (count === 0) return 8;
  const ratio = count / maxCount;
  return 10 + ratio * 14; // 10-24px radius
};

const getIntensityColor = (count: number, maxCount: number): string => {
  if (count === 0) return 'bg-muted';
  const ratio = count / maxCount;
  if (ratio > 0.75) return 'bg-destructive';
  if (ratio > 0.5) return 'bg-priority-p1';
  if (ratio > 0.25) return 'bg-priority-p2';
  return 'bg-priority-p3';
};

// Component to invalidate map size after mount (fixes grey tiles)
const MapResizer = () => {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 100);
  }, [map]);
  return null;
};

export function MapView({ notifications }: MapViewProps) {
  const regionCounts = useMemo(() => getRegionTaskCounts(notifications), [notifications]);
  const maxCount = useMemo(() => Math.max(...Object.values(regionCounts), 1), [regionCounts]);

  const sortedRegions = useMemo(() => {
    return [...regionCoordinates].sort((a, b) => {
      const countA = regionCounts[a.name] || 0;
      const countB = regionCounts[b.name] || 0;
      return countB - countA;
    });
  }, [regionCounts]);

  return (
    <ScrollArea className="flex-1">
      <div className="p-6">
        {/* Map Container */}
        <div className="relative rounded-xl border border-border overflow-hidden" style={{ height: '600px' }}>
          <MapContainer
            center={MAP_CENTER}
            zoom={MAP_ZOOM}
            scrollWheelZoom={true}
            className="h-full w-full z-0"
            style={{ height: '100%', width: '100%', borderRadius: '0.75rem' }}
          >
            <MapResizer />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {regionCoordinates.map(region => {
              const count = regionCounts[region.name] || 0;
              const color = getMarkerColor(count, maxCount);
              const radius = getMarkerRadius(count, maxCount);

              return (
                <CircleMarker
                  key={region.name}
                  center={[region.lat, region.lng]}
                  radius={radius}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.85,
                    color: '#ffffff',
                    weight: 2.5,
                    opacity: 1,
                  }}
                >
                  <Tooltip
                    direction="top"
                    offset={[0, -radius]}
                    permanent={count > 0}
                    className="region-tooltip"
                  >
                    <div className="text-center">
                      <div className="font-bold text-sm">{region.name}</div>
                      <div className="text-xs">
                        {count} task{count !== 1 ? 's' : ''} &middot; {region.area}
                      </div>
                    </div>
                  </Tooltip>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center gap-6 justify-center">
          <span className="text-xs text-muted-foreground font-medium">Task Intensity:</span>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-slate-400 border border-white shadow-sm" />
            <span className="text-xs text-muted-foreground">None</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-green-500 border border-white shadow-sm" />
            <span className="text-xs text-muted-foreground">Low</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-yellow-500 border border-white shadow-sm" />
            <span className="text-xs text-muted-foreground">Medium</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-orange-500 border border-white shadow-sm" />
            <span className="text-xs text-muted-foreground">High</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-red-500 border border-white shadow-sm" />
            <span className="text-xs text-muted-foreground">Critical</span>
          </div>
        </div>

        {/* Region breakdown table */}
        <div className="mt-6 bg-card rounded-lg border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-muted/50">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Region Task Breakdown
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-px bg-border">
            {sortedRegions.map(region => {
              const count = regionCounts[region.name] || 0;
              return (
                <div key={region.name} className="bg-card p-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-foreground">{region.name}</div>
                    <div className="text-xs text-muted-foreground">{region.area}</div>
                  </div>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                    getIntensityColor(count, maxCount),
                    count > 0 ? 'text-card' : 'text-muted-foreground'
                  )}>
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
