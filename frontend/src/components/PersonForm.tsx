import { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { personSchema, type PersonFormValues } from '../validation/personSchema';
import type { Person } from '../types/Person';

interface PersonFormProps {
  open: boolean;
  person: Person | null;
  onClose: () => void;
  onSubmit: (data: PersonFormValues) => void;
  loading: boolean;
}

export default function PersonForm({ open, person, onClose, onSubmit, loading }: PersonFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PersonFormValues>({
    resolver: yupResolver(personSchema),
    defaultValues: {
      firstName: '',
      middleName: null,
      lastName: '',
      email: '',
      country: null,
      dateOfBirth: null,
      phone: null,
      bio: null,
    },
  });

  useEffect(() => {
    if (person) {
      reset({
        firstName: person.firstName,
        middleName: person.middleName || null,
        lastName: person.lastName,
        email: person.email,
        country: person.country || null,
        dateOfBirth: person.dateOfBirth || null,
        phone: person.phone || null,
        bio: person.bio || null,
      });
    } else {
      reset({
        firstName: '',
        middleName: null,
        lastName: '',
        email: '',
        country: null,
        dateOfBirth: null,
        phone: null,
        bio: null,
      });
    }
  }, [person, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>{person ? 'Edit Person' : 'New Person'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="firstName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="First Name"
                    error={!!errors.firstName}
                    helperText={errors.firstName?.message}
                    fullWidth
                    required
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="middleName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={e => field.onChange(e.target.value || null)}
                    label="Middle Name"
                    error={!!errors.middleName}
                    helperText={errors.middleName?.message}
                    fullWidth
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="lastName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Last Name"
                    error={!!errors.lastName}
                    helperText={errors.lastName?.message}
                    fullWidth
                    required
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    fullWidth
                    required
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="country"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={e => field.onChange(e.target.value || null)}
                    label="Country"
                    error={!!errors.country}
                    helperText={errors.country?.message}
                    fullWidth
                    placeholder="US"
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="dateOfBirth"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={e => field.onChange(e.target.value || null)}
                    label="Date of Birth"
                    type="date"
                    error={!!errors.dateOfBirth}
                    helperText={errors.dateOfBirth?.message}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={e => field.onChange(e.target.value || null)}
                    label="Phone"
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                    fullWidth
                  />
                )}
              />
            </Grid>
            <Grid size={12}>
              <Controller
                name="bio"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={e => field.onChange(e.target.value || null)}
                    label="Bio"
                    error={!!errors.bio}
                    helperText={errors.bio?.message}
                    fullWidth
                    multiline
                    rows={3}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {person ? 'Save' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
