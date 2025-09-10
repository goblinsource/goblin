import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pin } from '@/components/Map';
import { Filter, X, Calendar, Tag, Search } from 'lucide-react';

export interface PinFilters {
  searchText: string;
  selectedTags: string[];
  dateRange: 'all' | 'today' | 'week' | 'month' | 'year';
  sortBy: 'newest' | 'oldest' | 'title';
}

interface PinFiltersSheetProps {
  isOpen: boolean;
  onClose: () => void;
  filters: PinFilters;
  onFiltersChange: (filters: PinFilters) => void;
  pins: Pin[];
}

const PinFiltersSheet = ({ isOpen, onClose, filters, onFiltersChange, pins }: PinFiltersSheetProps) => {
  // Get all unique tags from pins
  const allTags = Array.from(
    new Set(pins.flatMap(pin => pin.tags || []))
  ).sort();

  const toggleTag = (tag: string) => {
    const newTags = filters.selectedTags.includes(tag)
      ? filters.selectedTags.filter(t => t !== tag)
      : [...filters.selectedTags, tag];
    
    onFiltersChange({ ...filters, selectedTags: newTags });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      searchText: '',
      selectedTags: [],
      dateRange: 'all',
      sortBy: 'newest'
    });
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.searchText) count++;
    if (filters.selectedTags.length > 0) count++;
    if (filters.dateRange !== 'all') count++;
    if (filters.sortBy !== 'newest') count++;
    return count;
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter & Search Pins
          </SheetTitle>
          {getActiveFilterCount() > 0 && (
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="text-xs">
                {getActiveFilterCount()} filter{getActiveFilterCount() > 1 ? 's' : ''} active
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="text-xs h-6"
              >
                Clear all
              </Button>
            </div>
          )}
        </SheetHeader>

        {/* Search Text */}
        <div className="mb-6">
          <Label htmlFor="search-text" className="flex items-center gap-2 mb-2">
            <Search className="w-4 h-4" />
            Search Text
          </Label>
          <Input
            id="search-text"
            value={filters.searchText}
            onChange={(e) => onFiltersChange({ ...filters, searchText: e.target.value })}
            placeholder="Search in title and notes..."
          />
        </div>

        <Separator className="mb-6" />

        {/* Tags Filter */}
        <div className="mb-6">
          <Label className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4" />
            Tags ({allTags.length} available)
          </Label>
          
          {allTags.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No tags found. Add tags to your pins to filter by them.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {allTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={filters.selectedTags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer text-xs justify-center py-1 transition-colors"
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {filters.selectedTags.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-muted-foreground mb-2">Selected tags:</p>
              <div className="flex flex-wrap gap-1">
                {filters.selectedTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="default"
                    className="text-xs flex items-center gap-1"
                  >
                    {tag}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleTag(tag)}
                      className="h-auto p-0 w-3 h-3 hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <X className="w-2 h-2" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <Separator className="mb-6" />

        {/* Date Range */}
        <div className="mb-6">
          <Label className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4" />
            Date Range
          </Label>
          <Select
            value={filters.dateRange}
            onValueChange={(value: PinFilters['dateRange']) =>
              onFiltersChange({ ...filters, dateRange: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This week</SelectItem>
              <SelectItem value="month">This month</SelectItem>
              <SelectItem value="year">This year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sort By */}
        <div className="mb-6">
          <Label className="mb-2 block">Sort By</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value: PinFilters['sortBy']) =>
              onFiltersChange({ ...filters, sortBy: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="title">Title A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default PinFiltersSheet;
