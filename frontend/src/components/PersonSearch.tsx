import { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Grid,
  Slider,
  Typography,
  Collapse,
  IconButton,
  Box,
  InputAdornment,
} from '@mui/material';
import { ExpandMore, ExpandLess, Search } from '@mui/icons-material';
import type { SearchParams } from '../api/personApi';

interface PersonSearchProps {
  onSearch: (params: SearchParams) => void;
  onClear: () => void;
  loading: boolean;
}

const defaultParams: SearchParams = {
  q: '',
  firstName: '',
  lastName: '',
  email: '',
  country: '',
  bioQuery: '',
  phone: '',
  dobFrom: '',
  dobTo: '',
  minSimilarity: 0.3,
  page: 0,
  size: 25,
};

export default function PersonSearch({ onSearch, onClear, loading }: PersonSearchProps) {
  const [params, setParams] = useState<SearchParams>(defaultParams);
  const [expanded, setExpanded] = useState(false);

  const handleChange = (field: keyof SearchParams) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setParams(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ ...params, page: 0 });
  };

  const handleClear = () => {
    setParams(defaultParams);
    onClear();
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth
              label="Fuzzy Search"
              placeholder="Search by name, email..."
              value={params.q}
              onChange={handleChange('q')}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Button fullWidth variant="contained" type="submit" disabled={loading}>
              Search
            </Button>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Button fullWidth variant="outlined" onClick={handleClear} sx={{ color: 'text.primary', borderColor: 'divider' }}>
              Clear
            </Button>
          </Grid>
        </Grid>

        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Advanced Filters
          </Typography>
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>

        <Collapse in={expanded}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="First Name (ILIKE)"
                value={params.firstName}
                onChange={handleChange('firstName')}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Last Name (ILIKE)"
                value={params.lastName}
                onChange={handleChange('lastName')}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Email (ILIKE)"
                value={params.email}
                onChange={handleChange('email')}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Country (exact)"
                value={params.country}
                onChange={handleChange('country')}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Bio Keywords (FTS)"
                value={params.bioQuery}
                onChange={handleChange('bioQuery')}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Phone (digits)"
                value={params.phone}
                onChange={handleChange('phone')}
                size="small"
                placeholder="e.g. 5125550143"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="DOB From"
                type="date"
                value={params.dobFrom}
                onChange={handleChange('dobFrom')}
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="DOB To"
                type="date"
                value={params.dobTo}
                onChange={handleChange('dobTo')}
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography gutterBottom variant="body2">
                Similarity Threshold: {params.minSimilarity}
              </Typography>
              <Slider
                value={params.minSimilarity}
                onChange={(_, v) => setParams(prev => ({ ...prev, minSimilarity: v as number }))}
                min={0.1}
                max={1.0}
                step={0.05}
                valueLabelDisplay="auto"
                size="small"
              />
            </Grid>
          </Grid>
        </Collapse>
      </form>
    </Paper>
  );
}
