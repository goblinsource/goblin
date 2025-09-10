import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface OfflineRegion {
  id: string;
  name: string;
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  minZoom: number;
  maxZoom: number;
  downloadedAt: Date;
  size: number; // in MB
  tileCount: number;
}

interface RegionTemplate {
  name: string;
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

const REGION_TEMPLATES: RegionTemplate[] = [
  {
    name: 'Greater London',
    bounds: { north: 51.7, south: 51.3, east: 0.3, west: -0.6 }
  },
  {
    name: 'Central London',
    bounds: { north: 51.55, south: 51.45, east: -0.05, west: -0.25 }
  },
  {
    name: 'Manhattan, NYC',
    bounds: { north: 40.82, south: 40.7, east: -73.9, west: -74.02 }
  },
  {
    name: 'Paris Center',
    bounds: { north: 48.9, south: 48.82, east: 2.42, west: 2.22 }
  }
];

const STORAGE_KEY = 'pinexplorer_offline_regions';
const TILES_STORAGE_KEY = 'pinexplorer_offline_tiles';

export const useOfflineMaps = () => {
  const [regions, setRegions] = useState<OfflineRegion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadProgress, setDownloadProgress] = useState<{ regionId: string; progress: number } | null>(null);
  const { toast } = useToast();

  // Load offline regions on init
  useEffect(() => {
    loadRegions();
  }, []);

  const loadRegions = async () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedRegions = JSON.parse(stored).map((region: any) => ({
          ...region,
          downloadedAt: new Date(region.downloadedAt),
        }));
        setRegions(parsedRegions);
      }
    } catch (error) {
      console.error('Failed to load offline regions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveRegions = (newRegions: OfflineRegion[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRegions));
      setRegions(newRegions);
    } catch (error) {
      console.error('Failed to save regions:', error);
      toast({
        title: 'Error',
        description: 'Failed to save regions to local storage.',
        variant: 'destructive',
      });
    }
  };

  const calculateTileCount = (bounds: OfflineRegion['bounds'], minZoom: number, maxZoom: number): number => {
    let totalTiles = 0;
    for (let z = minZoom; z <= maxZoom; z++) {
      const tilesPerRow = Math.pow(2, z);
      const xMin = Math.floor((bounds.west + 180) / 360 * tilesPerRow);
      const xMax = Math.floor((bounds.east + 180) / 360 * tilesPerRow);
      const yMin = Math.floor((1 - Math.log(Math.tan(bounds.north * Math.PI / 180) + 1 / Math.cos(bounds.north * Math.PI / 180)) / Math.PI) / 2 * tilesPerRow);
      const yMax = Math.floor((1 - Math.log(Math.tan(bounds.south * Math.PI / 180) + 1 / Math.cos(bounds.south * Math.PI / 180)) / Math.PI) / 2 * tilesPerRow);
      totalTiles += (xMax - xMin + 1) * (yMax - yMin + 1);
    }
    return totalTiles;
  };

  const downloadRegion = async (name: string, bounds: OfflineRegion['bounds'], minZoom: number = 8, maxZoom: number = 16): Promise<boolean> => {
    const regionId = `region_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      setDownloadProgress({ regionId, progress: 0 });
      
      const tileCount = calculateTileCount(bounds, minZoom, maxZoom);
      const estimatedSize = tileCount * 0.02; // Rough estimate: 20KB per tile
      
      // Check storage quota (rough check)
      if (estimatedSize > 100) { // More than 100MB
        toast({
          title: 'Region too large',
          description: 'This region would require too much storage. Try a smaller area or lower zoom levels.',
          variant: 'destructive',
        });
        setDownloadProgress(null);
        return false;
      }

      const tiles: { [key: string]: string } = {};
      let downloadedTiles = 0;

      // Download tiles for each zoom level
      for (let z = minZoom; z <= maxZoom; z++) {
        const tilesPerRow = Math.pow(2, z);
        const xMin = Math.floor((bounds.west + 180) / 360 * tilesPerRow);
        const xMax = Math.floor((bounds.east + 180) / 360 * tilesPerRow);
        const yMin = Math.floor((1 - Math.log(Math.tan(bounds.north * Math.PI / 180) + 1 / Math.cos(bounds.north * Math.PI / 180)) / Math.PI) / 2 * tilesPerRow);
        const yMax = Math.floor((1 - Math.log(Math.tan(bounds.south * Math.PI / 180) + 1 / Math.cos(bounds.south * Math.PI / 180)) / Math.PI) / 2 * tilesPerRow);

        for (let x = xMin; x <= xMax; x++) {
          for (let y = yMin; y <= yMax; y++) {
            try {
              const tileUrl = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
              const response = await fetch(tileUrl);
              if (response.ok) {
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onload = () => {
                  tiles[`${z}/${x}/${y}`] = reader.result as string;
                };
                reader.readAsDataURL(blob);
                
                downloadedTiles++;
                setDownloadProgress({ regionId, progress: (downloadedTiles / tileCount) * 100 });
                
                // Add small delay to prevent overwhelming the server
                await new Promise(resolve => setTimeout(resolve, 50));
              }
            } catch (error) {
              console.warn(`Failed to download tile ${z}/${x}/${y}:`, error);
            }
          }
        }
      }

      // Save tiles to storage
      const existingTiles = JSON.parse(localStorage.getItem(TILES_STORAGE_KEY) || '{}');
      const updatedTiles = { ...existingTiles, [`region_${regionId}`]: tiles };
      localStorage.setItem(TILES_STORAGE_KEY, JSON.stringify(updatedTiles));

      // Create region record
      const newRegion: OfflineRegion = {
        id: regionId,
        name,
        bounds,
        minZoom,
        maxZoom,
        downloadedAt: new Date(),
        size: estimatedSize,
        tileCount: downloadedTiles,
      };

      const updatedRegions = [...regions, newRegion];
      saveRegions(updatedRegions);

      toast({
        title: 'Download complete',
        description: `Downloaded ${downloadedTiles} tiles for ${name}`,
      });

      setDownloadProgress(null);
      return true;
    } catch (error) {
      console.error('Download failed:', error);
      toast({
        title: 'Download failed',
        description: 'Failed to download offline map. Please try again.',
        variant: 'destructive',
      });
      setDownloadProgress(null);
      return false;
    }
  };

  const deleteRegion = async (regionId: string): Promise<boolean> => {
    try {
      // Remove tiles from storage
      const existingTiles = JSON.parse(localStorage.getItem(TILES_STORAGE_KEY) || '{}');
      delete existingTiles[`region_${regionId}`];
      localStorage.setItem(TILES_STORAGE_KEY, JSON.stringify(existingTiles));

      // Remove region record
      const updatedRegions = regions.filter(region => region.id !== regionId);
      saveRegions(updatedRegions);

      const deletedRegion = regions.find(region => region.id === regionId);
      toast({
        title: 'Region deleted',
        description: `Deleted offline map for ${deletedRegion?.name}`,
      });

      return true;
    } catch (error) {
      console.error('Delete failed:', error);
      toast({
        title: 'Delete failed',
        description: 'Failed to delete offline map. Please try again.',
        variant: 'destructive',
      });
      return false;
    }
  };

  const getOfflineTile = (z: number, x: number, y: number): string | null => {
    try {
      const allTiles = JSON.parse(localStorage.getItem(TILES_STORAGE_KEY) || '{}');
      
      // Check each region for the tile
      for (const regionKey of Object.keys(allTiles)) {
        const regionTiles = allTiles[regionKey];
        const tileKey = `${z}/${x}/${y}`;
        if (regionTiles[tileKey]) {
          return regionTiles[tileKey];
        }
      }
      return null;
    } catch (error) {
      console.error('Failed to get offline tile:', error);
      return null;
    }
  };

  const getTotalStorageUsed = (): number => {
    return regions.reduce((total, region) => total + region.size, 0);
  };

  return {
    regions,
    isLoading,
    downloadProgress,
    regionTemplates: REGION_TEMPLATES,
    downloadRegion,
    deleteRegion,
    getOfflineTile,
    getTotalStorageUsed,
  };
};
