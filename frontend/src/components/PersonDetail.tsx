import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Grid,
  Chip,
  Divider,
  Box,
} from '@mui/material';
import type { Person } from '../types/Person';

interface PersonDetailProps {
  person: Person | null;
  open: boolean;
  onClose: () => void;
  onEdit: (person: Person) => void;
  onDelete: (id: number) => void;
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value || '—'}</Typography>
    </Grid>
  );
}

export default function PersonDetail({ person, open, onClose, onEdit, onDelete }: PersonDetailProps) {
  if (!person) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {person.firstName} {person.middleName ? `${person.middleName} ` : ''}{person.lastName}
        {person.country && (
          <Chip label={person.country} size="small" sx={{ ml: 1 }} />
        )}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Field label="ID" value={person.id} />
          <Field label="Email" value={person.email} />
          <Field label="Phone" value={person.phone} />
          <Field label="Date of Birth" value={person.dateOfBirth} />
          <Field label="Country" value={person.country} />
          <Field label="Created" value={person.createdAt ? new Date(person.createdAt).toLocaleString() : null} />
        </Grid>
        {person.bio && (
          <Box sx={{ mt: 2 }}>
            <Divider sx={{ mb: 1 }} />
            <Typography variant="caption" color="text.secondary">
              Bio
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {person.bio}
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button color="error" onClick={() => onDelete(person.id)}>
          Delete
        </Button>
        <Button onClick={() => onEdit(person)}>Edit</Button>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
