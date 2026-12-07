import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material'
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined'
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined'
import DeviceThermostatOutlined from '@mui/icons-material/DeviceThermostatOutlined'
import PowerSettingsNewOutlined from '@mui/icons-material/PowerSettingsNewOutlined'
import RefreshOutlined from '@mui/icons-material/RefreshOutlined'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import SensorsOutlined from '@mui/icons-material/SensorsOutlined'
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2457c5' },
    background: { default: '#f5f7fb', paper: '#ffffff' },
    text: { primary: '#182230', secondary: '#687588' },
    success: { main: '#16845b' },
    warning: { main: '#b7791f' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.04em' },
    h6: { fontWeight: 650 },
  },
})

const ONLINE_WINDOW_MS = 5 * 60 * 1000
const REFRESH_INTERVAL_MS = 30 * 1000

function formatNumber(value, decimals = 1) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(decimals) : '—'
}

function formatTimestamp(value) {
  const timestamp = Date.parse(value)
  if (!Number.isFinite(timestamp)) return '—'

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(timestamp)
}

function getSensorStatus(sensor) {
  const lastUpdate = Date.parse(sensor.lastUpdateUtc)
  return Number.isFinite(lastUpdate) && Date.now() - lastUpdate <= ONLINE_WINDOW_MS
    ? 'online'
    : 'stale'
}

function MetricCard({ label, value, detail, Icon, accent }) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.25, height: '100%', borderColor: '#e5eaf2', borderRadius: 3 }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          <Typography variant="h5" fontWeight={700} sx={{ mt: 1, letterSpacing: '-0.03em' }}>
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary">{detail}</Typography>
        </Box>
        <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 2, color: accent, bgcolor: `${accent}14` }}>
          <Icon fontSize="small" />
        </Box>
      </Stack>
    </Paper>
  )
}

function App() {
  const [sensors, setSensors] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const refresh = useCallback(async (signal) => {
    setRefreshing(true)
    try {
      const response = await fetch('/api/Monitoring', { signal })
      if (!response.ok) {
        throw new Error(`Monitoring request failed (${response.status}).`)
      }

      const result = await response.json()
      if (!Array.isArray(result)) {
        throw new Error('The monitoring API returned an unexpected response.')
      }

      setSensors(result)
      setError('')
      setLastUpdated(new Date())
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Unable to load monitoring data.')
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const initialLoadId = window.setTimeout(() => void refresh(controller.signal), 0)
    const intervalId = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS)

    return () => {
      controller.abort()
      window.clearTimeout(initialLoadId)
      window.clearInterval(intervalId)
    }
  }, [refresh])

  const onlineCount = sensors.filter((sensor) => getSensorStatus(sensor) === 'online').length
  const poweredCount = sensors.filter((sensor) => sensor.hasPower).length
  const averageTemperature = sensors.length
    ? sensors.reduce((total, sensor) => total + (Number(sensor.temperature) || 0), 0) / sensors.length
    : null
  const averageHumidity = sensors.length
    ? sensors.reduce((total, sensor) => total + (Number(sensor.humidity) || 0), 0) / sensors.length
    : null

  const filteredSensors = useMemo(() => {
    const query = search.trim().toLowerCase()

    return sensors
      .filter((sensor) => {
        const matchesSearch = String(sensor.clientId ?? '').toLowerCase().includes(query)
        const status = getSensorStatus(sensor)
        const matchesStatus = statusFilter === 'all'
          || (statusFilter === 'power-off' ? !sensor.hasPower : status === statusFilter)
        return matchesSearch && matchesStatus
      })
      .sort((left, right) => Date.parse(right.lastUpdateUtc) - Date.parse(left.lastUpdateUtc))
  }, [sensors, search, statusFilter])

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: '1px solid #e5eaf2' }}>
          <Container maxWidth="xl" sx={{ py: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 2, bgcolor: 'primary.main', color: '#fff' }}>
                <SensorsOutlined />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>CSSR Monitoring</Typography>
                <Typography variant="caption" color="text.secondary">Sensor operations</Typography>
              </Box>
              <Chip label="Live report" size="small" color="success" variant="outlined" sx={{ ml: 'auto', fontWeight: 600 }} />
            </Stack>
          </Container>
        </Box>

        <Container component="main" maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2} sx={{ mb: 3.5 }}>
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.8rem', sm: '2.15rem' } }}>
                Monitoring report
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                Current sensor health, environment readings, and connectivity.
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>
                {lastUpdated ? `Updated ${formatTimestamp(lastUpdated)}` : 'Waiting for first update'}
              </Typography>
              <Button
                variant="contained"
                startIcon={refreshing ? <CircularProgress size={16} color="inherit" /> : <RefreshOutlined />}
                onClick={() => void refresh()}
                disabled={refreshing}
                sx={{ whiteSpace: 'nowrap', boxShadow: 'none' }}
              >
                Refresh
              </Button>
            </Stack>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5 }} action={
              <Button color="inherit" size="small" onClick={() => void refresh()}>Retry</Button>
            }>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 205px), 1fr))', gap: 2, mb: 4 }}>
            <MetricCard label="Total sensors" value={sensors.length} detail="Registered reporting devices" Icon={SensorsOutlined} accent="#2457c5" />
            <MetricCard label="Online" value={onlineCount} detail="Updated within 5 minutes" Icon={CheckCircleOutlined} accent="#16845b" />
            <MetricCard label="Power active" value={poweredCount} detail="Sensors currently powered" Icon={PowerSettingsNewOutlined} accent="#b7791f" />
            <MetricCard label="Avg. temperature" value={averageTemperature === null ? '—' : `${formatNumber(averageTemperature)} °C`} detail={averageHumidity === null ? 'Average humidity —' : `Average humidity ${formatNumber(averageHumidity)}%`} Icon={DeviceThermostatOutlined} accent="#d45b45" />
          </Box>

          <Paper variant="outlined" sx={{ borderColor: '#e5eaf2', borderRadius: 3, overflow: 'hidden' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2} sx={{ p: 2.25 }}>
              <Box>
                <Typography variant="h6">Sensor status</Typography>
                <Typography variant="body2" color="text.secondary">
                  {filteredSensors.length} of {sensors.length} {sensors.length === 1 ? 'sensor' : 'sensors'}
                </Typography>
              </Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                <TextField
                  size="small"
                  placeholder="Search sensor ID"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  inputProps={{ 'aria-label': 'Search sensor ID' }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment>,
                  }}
                />
                <FormControl size="small" sx={{ minWidth: 145 }}>
                  <Select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    inputProps={{ 'aria-label': 'Filter sensors by status' }}
                  >
                    <MenuItem value="all">All sensors</MenuItem>
                    <MenuItem value="online">Online</MenuItem>
                    <MenuItem value="stale">Stale</MenuItem>
                    <MenuItem value="power-off">Power off</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Stack>

            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: 760 }} aria-label="Sensor monitoring report">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8faff' }}>
                    <TableCell>Sensor</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Temperature</TableCell>
                    <TableCell align="right">Humidity</TableCell>
                    <TableCell>Power</TableCell>
                    <TableCell>Last update</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading && sensors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 7 }}>
                        <CircularProgress size={28} aria-label="Loading sensor report" />
                      </TableCell>
                    </TableRow>
                  ) : filteredSensors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 7 }}>
                        <Stack alignItems="center" spacing={1}>
                          <AccessTimeOutlined color="disabled" />
                          <Typography fontWeight={600}>
                            {sensors.length ? 'No sensors match your filters' : 'No sensor reports yet'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {sensors.length ? 'Try another search or status filter.' : 'Sensor data will appear here when devices report in.'}
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : filteredSensors.map((sensor, index) => {
                    const status = getSensorStatus(sensor)
                    return (
                      <TableRow hover key={sensor.clientId || `sensor-${index}`}>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1.25}>
                            <Box sx={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 2, bgcolor: '#eef3ff', color: 'primary.main' }}>
                              <SensorsOutlined fontSize="small" />
                            </Box>
                            <Typography variant="body2" fontWeight={600}>{sensor.clientId || 'Unknown sensor'}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={status === 'online' ? 'Online' : 'Stale'}
                            color={status === 'online' ? 'success' : 'default'}
                            variant={status === 'online' ? 'outlined' : 'filled'}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={0.5}>
                            <DeviceThermostatOutlined fontSize="small" color="action" />
                            <Typography variant="body2">{formatNumber(sensor.temperature)} °C</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={0.5}>
                            <WaterDropOutlined fontSize="small" color="action" />
                            <Typography variant="body2">{formatNumber(sensor.humidity)}%</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={sensor.hasPower ? 'On' : 'Off'}
                            color={sensor.hasPower ? 'success' : 'default'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{formatTimestamp(sensor.lastUpdateUtc)}</Typography>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ px: 2.25, py: 1.5, borderTop: '1px solid #edf0f5' }}>
              <AccessTimeOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">Automatically refreshed every 30 seconds</Typography>
            </Stack>
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  )
}

export default App
