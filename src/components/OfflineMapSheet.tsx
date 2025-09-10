import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useOfflineMaps } from '@/hooks/useOfflineMaps';
import { Download, Trash2, MapPin, HardDrive, Wifi, WifiOff } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface OfflineMapsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const OfflineMapsSheet = ({ isOpen, onClose }: OfflineMapsSheetProps) => {
  const { 
    regions, 
    downloadProgress, 
    regionTemplates, 
    downloadRegion, 
    deleteRegion, 
    getTotalStorageUsed 
  } = useOfflineMaps();
  
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [customName, setCustomName] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    const template = regionTemplates[selectedTemplate];
    const name = customName.trim() || template.name;
    
    setIsDownloading(true);
    await downloadRegion(name, template.bounds);
    setIsDownloading(false);
    setCustomName('');
  };

  const handleDelete = async (regionId: string) => {
    await deleteRegion(regionId);
  };

  const formatSize = (sizeInMB: number): string => {
    if (sizeInMB < 1) return `${Math.round(sizeInMB * 1000)}KB`;
    return `${Math.round(sizeInMB * 10) / 10}MB`;
  };

  const totalStorage = getTotalStorageUsed();

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <WifiOff className="w-5 h-5" />
            Offline Maps
          </SheetTitle>
        </SheetHeader>

        {/* Storage Usage */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Storage Used</span>
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <HardDrive className="w-3 h-3" />
              {formatSize(totalStorage)}
            </span>
          </div>
          <Progress value={Math.min((totalStorage / 500) * 100, 100)} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {regions.length} region{regions.length !== 1 ? 's' : ''} downloaded
          </p>
        </div>

        <Separator className="mb-6" />

        {/* Download New Region */}
        <div className="mb-6">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Download Region
          </h3>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="region-select">Select Region</Label>
              <select
                id="region-select"
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 bg-input border border-border rounded-md text-sm"
              >
                {regionTemplates.map((template, index) => (
                  <option key={index} value={index}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="custom-name">Custom Name (Optional)</Label>
              <Input
                id="custom-name"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={regionTemplates[selectedTemplate]?.name}
                className="mt-1"
              />
            </div>

            {downloadProgress && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Downloading...</span>
                  <span>{Math.round(downloadProgress.progress)}%</span>
                </div>
                <Progress value={downloadProgress.progress} className="h-2" />
              </div>
            )}

            <Alert>
              <Wifi className="w-4 h-4" />
              <AlertDescription className="text-xs">
                Downloading requires internet connection. Region will be available offline after download.
              </AlertDescription>
            </Alert>

            <Button 
              onClick={handleDownload} 
              disabled={isDownloading || !!downloadProgress}
              className="w-full"
              variant="default"
            >
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? 'Downloading...' : 'Download Region'}
            </Button>
          </div>
        </div>

        <Separator className="mb-6" />

        {/* Downloaded Regions */}
        <div>
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Downloaded Regions
          </h3>
          
          {regions.length === 0 ? (
            <div className="text-center py-8">
              <WifiOff className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No offline maps downloaded yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {regions.map((region) => (
                <div key={region.id} className="bg-card p-4 rounded-lg border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{region.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {region.tileCount} tiles • {formatSize(region.size)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Downloaded {region.downloadedAt.toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(region.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default OfflineMapsSheet;
