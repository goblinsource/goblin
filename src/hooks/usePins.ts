import { useState, useEffect, useMemo } from 'react';
import { Pin } from '@/components/Map';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useToast } from '@/hooks/use-toast';
import { PinFilters } from '@/components/PinFilters';

const STORAGE_KEY = 'pinexplorer_pins';

export const usePins = () => {
  const [pins, setPins] = useState<Pin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<PinFilters>({
    searchText: '',
    selectedTags: [],
    dateRange: 'all',
    sortBy: 'newest'
  });
  const { toast } = useToast();

  // Load pins from local storage on init
  useEffect(() => {
    loadPins();
  }, []);

  const loadPins = async () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedPins = JSON.parse(stored).map((pin: any) => ({
          ...pin,
          createdAt: new Date(pin.createdAt),
          tags: pin.tags || [], // Ensure tags array exists for existing pins
        }));
        setPins(parsedPins);
      }
    } catch (error) {
      console.error('Failed to load pins:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const savePins = (newPins: Pin[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPins));
      setPins(newPins);
    } catch (error) {
      console.error('Failed to save pins:', error);
      toast({
        title: 'Error',
        description: 'Failed to save pins to local storage.',
        variant: 'destructive',
      });
    }
  };

  const addPin = (newPin: Omit<Pin, 'id'>) => {
    const pin: Pin = {
      ...newPin,
      id: `pin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    const updatedPins = [...pins, pin];
    savePins(updatedPins);
    toast({
      title: 'Pin added',
      description: 'New pin has been added to your map.',
    });
    return pin;
  };

  const updatePin = (updatedPin: Pin) => {
    const updatedPins = pins.map(pin => 
      pin.id === updatedPin.id ? updatedPin : pin
    );
    savePins(updatedPins);
  };

  const deletePin = (pinId: string) => {
    const updatedPins = pins.filter(pin => pin.id !== pinId);
    savePins(updatedPins);
  };

  const takePhoto = async (): Promise<string | null> => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      return image.dataUrl || null;
    } catch (error) {
      console.error('Failed to take photo:', error);
      toast({
        title: 'Camera Error',
        description: 'Failed to access camera. Please check permissions.',
        variant: 'destructive',
      });
      return null;
    }
  };

  const exportPins = async (): Promise<boolean> => {
    try {
      const exportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        pins: pins,
      };

      const fileName = `pinexplorer_export_${new Date().toISOString().split('T')[0]}.json`;
      const jsonString = JSON.stringify(exportData, null, 2);

      try {
        // Try to use Capacitor Filesystem for mobile
        await Filesystem.writeFile({
          path: fileName,
          data: jsonString,
          directory: Directory.Documents,
          encoding: Encoding.UTF8,
        });

        toast({
          title: 'Export successful',
          description: `Pins exported to ${fileName}`,
        });
        return true;
      } catch {
        // Fallback to web download
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast({
          title: 'Export successful',
          description: `Pins downloaded as ${fileName}`,
        });
        return true;
      }
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: 'Export failed',
        description: 'Failed to export pins. Please try again.',
        variant: 'destructive',
      });
      return false;
    }
  };

  const importPins = async (file: File): Promise<boolean> => {
    try {
      const text = await file.text();
      const importData = JSON.parse(text);

      if (!importData.pins || !Array.isArray(importData.pins)) {
        throw new Error('Invalid file format');
      }

      const importedPins = importData.pins.map((pin: any) => ({
        ...pin,
        id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date(pin.createdAt),
        tags: pin.tags || [], // Ensure tags array exists for imported pins
      }));

      const updatedPins = [...pins, ...importedPins];
      savePins(updatedPins);

      toast({
        title: 'Import successful',
        description: `Imported ${importedPins.length} pins successfully.`,
      });
      return true;
    } catch (error) {
      console.error('Import failed:', error);
      toast({
        title: 'Import failed',
        description: 'Failed to import pins. Please check the file format.',
        variant: 'destructive',
      });
      return false;
    }
  };

  // Filter and sort pins based on current filters
  const filteredPins = useMemo(() => {
    let filtered = [...pins];

    // Filter by search text
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      filtered = filtered.filter(pin => 
        pin.title.toLowerCase().includes(searchLower) ||
        pin.note.toLowerCase().includes(searchLower) ||
        pin.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Filter by selected tags
    if (filters.selectedTags.length > 0) {
      filtered = filtered.filter(pin => 
        filters.selectedTags.every(tag => pin.tags.includes(tag))
      );
    }

    // Filter by date range
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      let dateThreshold: Date;
      switch (filters.dateRange) {
        case 'today':
          dateThreshold = startOfDay;
          break;
        case 'week':
          dateThreshold = new Date(startOfDay.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          dateThreshold = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          break;
        case 'year':
          dateThreshold = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
        default:
          dateThreshold = new Date(0);
      }
      
      filtered = filtered.filter(pin => pin.createdAt >= dateThreshold);
    }

    // Sort pins
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest':
          return a.createdAt.getTime() - b.createdAt.getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'newest':
        default:
          return b.createdAt.getTime() - a.createdAt.getTime();
      }
    });

    return filtered;
  }, [pins, filters]);

  return {
    pins,
    filteredPins,
    isLoading,
    filters,
    setFilters,
    addPin,
    updatePin,
    deletePin,
    takePhoto,
    exportPins,
    importPins,
  };
};
