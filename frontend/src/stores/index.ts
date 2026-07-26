import { create } from 'zustand';
import { devicesApi, locationsApi, eventsApi, networkApi } from '@/api';
import type { Device, Location, Event, Connection } from '@/types';

interface DevicesState {
  devices: Device[];
  locations: Location[];
  events: Event[];
  connections: Connection[];
  loading: boolean;
  error: string | null;
  fetchDevices: () => Promise<void>;
  fetchLocations: () => Promise<void>;
  fetchEvents: () => Promise<void>;
  fetchConnections: (deviceId?: number) => Promise<void>;
  createDevice: (data: Partial<Device>) => Promise<number | false>;
  updateDevice: (id: number, data: Partial<Device>) => Promise<boolean>;
  deleteDevice: (id: number) => Promise<boolean>;
  createLocation: (data: Partial<Location>) => Promise<boolean>;
  updateLocation: (id: number, data: Partial<Location>) => Promise<boolean>;
  deleteLocation: (id: number) => Promise<boolean>;
  createConnection: (data: Partial<Connection>) => Promise<boolean>;
  deleteConnection: (id: number) => Promise<boolean>;
}

export const useDevicesStore = create<DevicesState>((set, get) => ({
  devices: [],
  locations: [],
  events: [],
  connections: [],
  loading: false,
  error: null,

  fetchDevices: async () => {
    set({ error: null });
    try {
      const res = await devicesApi.list();
      set({ devices: res.data.results || res.data });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load devices';
      set({ error: message });
    }
  },

  fetchLocations: async () => {
    try {
      const res = await locationsApi.list();
      set({ locations: res.data.results || res.data });
    } catch {
      // silent
    }
  },

  fetchEvents: async () => {
    try {
      const res = await eventsApi.list();
      set({ events: res.data.results || (Array.isArray(res.data) ? res.data : []) });
    } catch {
      // silent
    }
  },

  fetchConnections: async (deviceId?: number) => {
    try {
      const params: Record<string, string> = {};
      if (deviceId) {
        params.source_device = String(deviceId);
      }
      const res = await networkApi.connections.list(deviceId ? params : undefined);
      set({ connections: res.data.results || res.data });
    } catch {
      // silent
    }
  },

  createDevice: async (data) => {
    try {
      const res = await devicesApi.create(data as Record<string, unknown>);
      const newId = res.data.id as number;
      await get().fetchDevices();
      await get().fetchLocations();
      return newId;
    } catch {
      return false;
    }
  },

  updateDevice: async (id, data) => {
    try {
      await devicesApi.update(id, data as Record<string, unknown>);
      await get().fetchDevices();
      await get().fetchLocations();
      return true;
    } catch {
      return false;
    }
  },

  deleteDevice: async (id) => {
    try {
      await devicesApi.delete(id);
      await get().fetchDevices();
      await get().fetchLocations();
      return true;
    } catch {
      return false;
    }
  },

  createLocation: async (data) => {
    try {
      await locationsApi.create(data as Record<string, unknown>);
      await get().fetchLocations();
      return true;
    } catch {
      return false;
    }
  },

  updateLocation: async (id, data) => {
    try {
      await locationsApi.update(id, data as Record<string, unknown>);
      await get().fetchLocations();
      return true;
    } catch {
      return false;
    }
  },

  deleteLocation: async (id) => {
    try {
      await locationsApi.delete(id);
      await get().fetchLocations();
      return true;
    } catch {
      return false;
    }
  },

  createConnection: async (data) => {
    try {
      await networkApi.connections.create(data as Record<string, unknown>);
      await get().fetchConnections();
      return true;
    } catch {
      return false;
    }
  },

  deleteConnection: async (id) => {
    try {
      await networkApi.connections.delete(id);
      await get().fetchConnections();
      return true;
    } catch {
      return false;
    }
  },
}));
