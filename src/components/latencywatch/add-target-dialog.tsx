/**
 * CRYPTSK LatencyWatch - Add Target Dialog
 */

'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Loader2 } from 'lucide-react';

interface AddTargetDialogProps {
  onAdd: (host: string, alias?: string) => void;
}

export function AddTargetDialog({ onAdd }: AddTargetDialogProps) {
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState('');
  const [alias, setAlias] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!host.trim()) return;

    setLoading(true);
    try {
      onAdd(host.trim(), alias.trim() || undefined);
      setHost('');
      setAlias('');
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Target
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Add Monitoring Target</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter an IP address or hostname to monitor latency and jitter.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="host" className="text-foreground">
                Host / IP Address *
              </Label>
              <Input
                id="host"
                placeholder="e.g., 8.8.8.8 or google.com"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                className="bg-secondary border-border text-foreground"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="alias" className="text-foreground">
                Alias (optional)
              </Label>
              <Input
                id="alias"
                placeholder="e.g., Google DNS"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                className="bg-secondary border-border text-foreground"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-border text-muted-foreground"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!host.trim() || loading}
              className="bg-primary hover:bg-primary/90"
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Target
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
