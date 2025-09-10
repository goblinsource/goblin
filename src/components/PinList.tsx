import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Pin } from '@/components/Map';
import { ListIcon, MapPin, Calendar, Filter } from 'lucide-react';
import PinFiltersSheet, { PinFilters } from '@/components/PinFilters';

interface PinListProps {
  pins: Pin[];
  onPinSelect: (pin: Pin) => void;
  filters: PinFilters;
  onFiltersChange: (filters: PinFilters) => void;
  filteredPins: Pin[];
}

const PinList = ({ pins, onPinSelect, filters, onFiltersChange, filteredPins }: PinListProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col gap-2">
        <Button
          variant="floating"
          size="icon"
          onClick={() => setIsFiltersOpen(true)}
          className="w-10 h-10 shadow-elevated"
        >
          <Filter className="w-4 h-4" />
        </Button>
        <Button
          variant="floating"
          size="icon"
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 shadow-elevated"
        >
          <ListIcon className="w-5 h-5" />
        </Button>
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="w-full sm:w-[400px] flex flex-col">
          <SheetHeader>
            <SheetTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListIcon className="w-5 h-5" />
                Pin List
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFiltersOpen(true)}
                className="flex items-center gap-1"
              >
                <Filter className="w-3 h-3" />
                Filter
              </Button>
            </SheetTitle>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Showing {filteredPins.length} of {pins.length} pins</span>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-6">
            {filteredPins.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <MapPin className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-center text-muted-foreground">
                  {pins.length === 0 
                    ? "No pins added yet. Tap the + button on the map to add your first pin."
                    : "No pins match your current filters. Try adjusting your search criteria."
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-3 py-4">
                {filteredPins.map((pin) => (
                  <div
                    key={pin.id}
                    onClick={() => {
                      onPinSelect(pin);
                      setIsOpen(false);
                    }}
                    className="p-4 bg-card rounded-lg border cursor-pointer hover:bg-accent/50 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <h3 className="font-medium text-sm line-clamp-2 flex-1">
                          {pin.title}
                        </h3>
                      </div>
                      {pin.note && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {pin.note}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3" />
                          {pin.createdAt.toLocaleDateString()}
                        </div>
                        {pin.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {pin.tags.slice(0, 2).map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs px-1 py-0">
                                {tag}
                              </Badge>
                            ))}
                            {pin.tags.length > 2 && (
                              <Badge variant="outline" className="text-xs px-1 py-0">
                                +{pin.tags.length - 2}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <PinFiltersSheet
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        filters={filters}
        onFiltersChange={onFiltersChange}
        pins={pins}
      />
    </>
  );
};

export default PinList;
