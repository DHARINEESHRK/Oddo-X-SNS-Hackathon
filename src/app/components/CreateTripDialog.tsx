import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { CalendarIcon, MapPin, DollarSign, FileText } from 'lucide-react';
import { format } from 'date-fns';

interface CreateTripDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateTrip: (trip: any) => void;
}

export function CreateTripDialog({ open, onOpenChange, onCreateTrip }: CreateTripDialogProps) {
  const [step, setStep] = useState(1);
  const [tripName, setTripName] = useState('');
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState('$');
  const [description, setDescription] = useState('');
  const [destinations, setDestinations] = useState<Array<{ name: string; duration: number; budget: number }>>([]);
  const [newDestination, setNewDestination] = useState('');

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleAddDestination = () => {
    if (newDestination.trim()) {
      setDestinations([...destinations, { name: newDestination, duration: 2, budget: 0 }]);
      setNewDestination('');
    }
  };

  const handleRemoveDestination = (index: number) => {
    setDestinations(destinations.filter((_, i) => i !== index));
  };

  const handleCreateTrip = () => {
    const trip = {
      id: Date.now().toString(),
      name: tripName,
      startDate: startDate?.toISOString() || new Date().toISOString(),
      endDate: endDate?.toISOString() || new Date().toISOString(),
      budget: parseFloat(budget) || 0,
      spent: 0,
      currency,
      description,
      destinations: destinations.map(d => d.name),
      activities: []
    };
    onCreateTrip(trip);
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setStep(1);
    setTripName('');
    setStartDate(undefined);
    setEndDate(undefined);
    setBudget('');
    setCurrency('$');
    setDescription('');
    setDestinations([]);
    setNewDestination('');
  };

  const canProceedStep1 = tripName && startDate && endDate && budget;
  const canProceedStep2 = destinations.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create New Trip</DialogTitle>
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`h-2 rounded-full flex-1 ${s <= step ? 'bg-gt-primary' : 'bg-gray-200'}`} />
              </div>
            ))}
          </div>
          <p className="text-sm text-gt-text-secondary mt-2">
            Step {step} of 3: {step === 1 ? 'Basic Information' : step === 2 ? 'Add Destinations' : 'Review & Create'}
          </p>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="tripName">Trip Name *</Label>
                <Input
                  id="tripName"
                  placeholder="e.g., European Summer Adventure"
                  value={tripName}
                  onChange={(e) => setTripName(e.target.value)}
                  className="h-12"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full h-12 justify-start text-left">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>End Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full h-12 justify-start text-left">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                        disabled={(date) => startDate ? date < startDate : false}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1 space-y-2">
                  <Label>Currency</Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="$">$ USD</SelectItem>
                      <SelectItem value="€">€ EUR</SelectItem>
                      <SelectItem value="£">£ GBP</SelectItem>
                      <SelectItem value="¥">¥ JPY</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="budget">Total Budget *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gt-text-secondary" />
                    <Input
                      id="budget"
                      type="number"
                      placeholder="5000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="h-12 pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Tell us about your trip plans..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Add Destinations</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gt-text-secondary" />
                      <Input
                        placeholder="Search for a city..."
                        value={newDestination}
                        onChange={(e) => setNewDestination(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddDestination()}
                        className="h-12 pl-10"
                      />
                    </div>
                    <Button onClick={handleAddDestination} className="h-12 bg-gt-primary hover:bg-gt-primary-dark">
                      Add
                    </Button>
                  </div>
                </div>

                {destinations.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Destinations ({destinations.length})</Label>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {destinations.map((dest, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-gt-background rounded-lg">
                          <MapPin className="w-4 h-4 text-gt-primary" />
                          <span className="flex-1 font-medium">{dest.name}</span>
                          <Button
                            onClick={() => handleRemoveDestination(index)}
                            variant="ghost"
                            size="sm"
                            className="text-gt-error hover:text-gt-error"
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {destinations.length === 0 && (
                  <div className="text-center py-8 text-gt-text-secondary">
                    <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No destinations added yet</p>
                    <p className="text-sm">Start by searching for cities above</p>
                  </div>
                )}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="space-y-4">
                <div className="bg-gt-background rounded-lg p-4 space-y-3">
                  <h3 className="font-semibold text-gt-text-primary">Trip Summary</h3>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gt-text-secondary">Trip Name:</span>
                      <span className="font-medium">{tripName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gt-text-secondary">Duration:</span>
                      <span className="font-medium">
                        {startDate && endDate && format(startDate, 'MMM d')} - {endDate && format(endDate, 'MMM d, yyyy')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gt-text-secondary">Budget:</span>
                      <span className="font-medium">{currency}{parseFloat(budget).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gt-text-secondary">Destinations:</span>
                      <span className="font-medium">{destinations.length}</span>
                    </div>
                  </div>
                </div>

                {destinations.length > 0 && (
                  <div>
                    <Label className="mb-2 block">Destinations</Label>
                    <div className="space-y-2">
                      {destinations.map((dest, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-gt-background rounded">
                          <MapPin className="w-4 h-4 text-gt-primary" />
                          <span className="text-sm">{dest.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {description && (
                  <div>
                    <Label className="mb-2 block">Description</Label>
                    <p className="text-sm text-gt-text-secondary bg-gt-background p-3 rounded">{description}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2 pt-4 border-t">
          {step > 1 && (
            <Button onClick={handleBack} variant="outline" className="flex-1">
              Back
            </Button>
          )}
          {step < 3 ? (
            <Button 
              onClick={handleNext} 
              className="flex-1 bg-gt-primary hover:bg-gt-primary-dark"
              disabled={step === 1 ? !canProceedStep1 : !canProceedStep2}
            >
              Continue
            </Button>
          ) : (
            <Button 
              onClick={handleCreateTrip} 
              className="flex-1 bg-gt-accent hover:bg-gt-accent/90"
            >
              Create Trip
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
