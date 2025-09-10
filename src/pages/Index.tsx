import { useState } from 'react';
import Map, { Pin } from '@/components/Map';
import PinSheet from '@/components/PinSheet';
import PinList from '@/components/PinList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePins } from '@/hooks/usePins';
import { Download, Upload, MapPin, Compass, Map as MapIcon } from 'lucide-react';
import OfflineMapsSheet from '@/components/OfflineMapsSheet';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const { pins, filteredPins, isLoading, filters, setFilters, addPin, updatePin, deletePin, takePhoto, exportPins, importPins } = usePins();
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isOfflineMapsOpen, setIsOfflineMapsOpen] = useState(false);
  const { toast } = useToast();

  const handlePinClick = (pin: Pin) => {
    setSelectedPin(pin);
    setIsSheetOpen(true);
  };

  const handleAddPin = (newPin: Omit<Pin, 'id'>) => {
    const pin = addPin(newPin);
    setSelectedPin(pin);
    setIsSheetOpen(true);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        await importPins(file);
      }
    };
    input.click();
  };

  const handleExport = async () => {
    if (pins.length === 0) {
      toast({
        title: 'No pins to export',
        description: 'Add some pins to your map before exporting.',
        variant: 'destructive',
      });
      return;
    }
    await exportPins();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-earth">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading your pins...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* SEO Meta Tags */}
      <title>PinExplorer - Offline Pin Mapping for Android</title>
      <meta name="description" content="Lightweight Android app for dropping pins on maps with notes and photos. Store offline, export, and explore with PinExplorer." />
      
      <div className="flex flex-col h-screen bg-background overflow-hidden">
        {/* Header */}
        <header className="bg-gradient-primary text-primary-foreground p-4 shadow-elevated">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">PinExplorer</h1>
                <p className="text-sm text-primary-foreground/80">
                  {pins.length} {pins.length === 1 ? 'pin' : 'pins'} saved
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="map"
                size="sm"
                onClick={() => setIsOfflineMapsOpen(true)}
                className="text-primary-foreground border-primary-foreground/20"
              >
                <MapIcon className="w-4 h-4" />
              </Button>
              <Button
                variant="map"
                size="sm"
                onClick={handleImport}
                className="text-primary-foreground border-primary-foreground/20"
              >
                <Upload className="w-4 h-4" />
              </Button>
              <Button
                variant="map"
                size="sm"
                onClick={handleExport}
                className="text-primary-foreground border-primary-foreground/20"
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Map Container */}
        <main className="flex-1 relative">
          <Map
            pins={pins}
            onAddPin={handleAddPin}
            onPinClick={handlePinClick}
            className="w-full h-full"
          />

          {/* Floating Pin List Button */}
          <div className="absolute bottom-20 left-4 z-[1000]">
            <PinList 
              pins={pins} 
              filteredPins={filteredPins}
              filters={filters}
              onFiltersChange={setFilters}
              onPinSelect={handlePinClick} 
            />
          </div>

          {/* Pin Count Badge */}
          {pins.length > 0 && (
            <div className="absolute top-4 right-4 z-[1000]">
              <div className="bg-card/90 text-card-foreground px-3 py-1 rounded-full shadow-soft backdrop-blur-sm flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-medium">{pins.length}</span>
              </div>
            </div>
          )}
        </main>

        {/* Pin Details Sheet */}
        <PinSheet
          pin={selectedPin}
          isOpen={isSheetOpen}
          onClose={() => {
            setIsSheetOpen(false);
            setSelectedPin(null);
          }}
          onSave={updatePin}
          onDelete={deletePin}
          onTakePhoto={takePhoto}
        />

        {/* Offline Maps Sheet */}
        <OfflineMapsSheet
          isOpen={isOfflineMapsOpen}
          onClose={() => setIsOfflineMapsOpen(false)}
        />
      </div>
    </>
  );
};

export default Index;
