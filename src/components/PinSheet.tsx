import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Camera, Save, Trash2, MapPin, Clock, Tag } from 'lucide-react';
import { Pin } from './Map';
import { useToast } from '@/hooks/use-toast';
import TagInput from '@/components/TagInput';

interface PinSheetProps {
  pin: Pin | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (pin: Pin) => void;
  onDelete: (pinId: string) => void;
  onTakePhoto?: () => Promise<string | null>;
}

const PinSheet = ({ pin, isOpen, onClose, onSave, onDelete, onTakePhoto }: PinSheetProps) => {
  const [title, setTitle] = useState(pin?.title || '');
  const [note, setNote] = useState(pin?.note || '');
  const [tags, setTags] = useState<string[]>(pin?.tags || []);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Reset form when pin changes
  useEffect(() => {
    if (pin) {
      setTitle(pin.title);
      setNote(pin.note);
      setTags(pin.tags || []);
    }
  }, [pin]);

  const handleSave = async () => {
    if (!pin) return;
    
    setIsLoading(true);
    try {
      const updatedPin: Pin = {
        ...pin,
        title: title.trim() || `Pin ${new Date().toLocaleString()}`,
        note: note.trim(),
        tags: tags,
      };
      onSave(updatedPin);
      toast({
        title: "Pin saved",
        description: "Your pin has been updated successfully.",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save pin. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    if (!onTakePhoto) return;
    
    setIsLoading(true);
    try {
      const photoData = await onTakePhoto();
      if (photoData && pin) {
        const updatedPin: Pin = {
          ...pin,
          photo: photoData,
        };
        onSave(updatedPin);
        toast({
          title: "Photo added",
          description: "Photo has been added to your pin.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to take photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (!pin) return;
    onDelete(pin.id);
    toast({
      title: "Pin deleted",
      description: "Your pin has been removed from the map.",
    });
    onClose();
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (!pin) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl">
        <SheetHeader className="text-left">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">
              {pin.lat.toFixed(6)}, {pin.lng.toFixed(6)}
            </span>
          </div>
          <SheetTitle className="text-xl">Edit Pin</SheetTitle>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Created {formatDate(pin.createdAt)}</span>
          </div>
          <SheetDescription>
            Add notes, photos, and customize your pin details.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Photo Section */}
          {pin.photo && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Photo</Label>
              <div className="relative">
                <img
                  src={pin.photo}
                  alt="Pin photo"
                  className="w-full h-48 object-cover rounded-lg shadow-soft"
                />
              </div>
            </div>
          )}

          {onTakePhoto && (
            <Button
              variant="map"
              onClick={handleTakePhoto}
              disabled={isLoading}
              className="w-full"
            >
              <Camera className="w-4 h-4 mr-2" />
              {pin.photo ? 'Replace Photo' : 'Take Photo'}
            </Button>
          )}

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter pin title..."
              className="bg-card border-border"
            />
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note" className="text-sm font-medium">
              Notes
            </Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add your observations, thoughts, or details..."
              rows={4}
              className="bg-card border-border resize-none"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags
            </Label>
            <TagInput
              tags={tags}
              onChange={setTags}
              placeholder="Add tags (press Enter)..."
            />
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="exploration"
              onClick={handleSave}
              disabled={isLoading}
              className="flex-1"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isLoading}
              size="icon"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default PinSheet;
