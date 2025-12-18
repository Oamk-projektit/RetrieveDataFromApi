import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { getWeatherReportForLocation } from './src/api/openMeteo';
import { DEFAULT_LOCATION } from './src/constants/defaultLocation';
import type { WeatherReport } from './src/types/weather';
import {
  formatHhMmFromSeconds,
  formatNumber,
  formatTimeFromIso,
} from './src/utils/format';

export default function App() {
  const [report, setReport] = useState<WeatherReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const daylight = useMemo(
    () => formatHhMmFromSeconds(report?.daylightDurationSeconds ?? null),
    [report?.daylightDurationSeconds]
  );

  async function loadForDefaultLocation() {
    setError(null);
    setIsLoading(true);
    try {
      const next = await getWeatherReportForLocation(DEFAULT_LOCATION);
      setReport(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }

  async function loadForMyLocation() {
    setError(null);
    setIsLoading(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error('Location permission not granted');
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const next = await getWeatherReportForLocation({
        name: 'My location',
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      setReport(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadForDefaultLocation();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Weather & Daylight</Text>
        <Text style={styles.subtitle}>
          Default: {DEFAULT_LOCATION.name}
        </Text>

        <View style={styles.buttonRow}>
          <Pressable
            style={[styles.button, isLoading && styles.buttonDisabled]}
            disabled={isLoading}
            onPress={() => void loadForDefaultLocation()}
          >
            <Text style={styles.buttonText}>Refresh default</Text>
          </Pressable>

          <Pressable
            style={[styles.button, isLoading && styles.buttonDisabled]}
            disabled={isLoading}
            onPress={() => void loadForMyLocation()}
          >
            <Text style={styles.buttonText}>Use my location</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Loading…</Text>
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{report?.locationName ?? '—'}</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Temperature</Text>
            <Text style={styles.value}>
              {formatNumber(report?.temperatureC ?? null, '°C')}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Wind</Text>
            <Text style={styles.value}>
              {formatNumber(report?.windSpeedMps ?? null, 'm/s')}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Weather code</Text>
            <Text style={styles.value}>
              {report?.weatherCode ?? '—'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.label}>Sunrise</Text>
            <Text style={styles.value}>
              {formatTimeFromIso(report?.sunriseIso ?? null)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Sunset</Text>
            <Text style={styles.value}>
              {formatTimeFromIso(report?.sunsetIso ?? null)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Day length</Text>
            <Text style={styles.value}>{daylight}</Text>
          </View>
        </View>

        <StatusBar style="auto" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    color: '#444',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    backgroundColor: '#111',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#444',
  },
  error: {
    color: '#b00020',
  },
  card: {
    borderWidth: 1,
    borderColor: '#e6e6e6',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: '#444',
    flexShrink: 1,
  },
  value: {
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 2,
  },
});
