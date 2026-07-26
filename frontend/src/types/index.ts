export interface Location {
  id: number;
  name: string;
  code: string;
  location_type: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  phone: string;
  email: string;
  latitude: number | null;
  longitude: number | null;
  parent: number | null;
  devices_count: number;
  created_at: string;
  updated_at: string;
}

export interface Device {
  id: number;
  name: string;
  hostname: string;
  ip_address: string;
  mac_address: string;
  device_type: string;
  status: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  firmware_version: string;
  location: number | null;
  location_name: string;
  location_code: string;
  description: string;
  interfaces: Interface[];
  created_at: string;
  updated_at: string;
}

export interface Interface {
  id: number;
  device: number;
  name: string;
  interface_type: string;
  ip_address: string | null;
  subnet_mask: string | null;
  mac_address: string;
  speed: string;
  is_up: boolean;
  description: string;
}

export interface Connection {
  id: number;
  source_device: number;
  source_device_name: string;
  source_device_type: string;
  target_device: number;
  target_device_name: string;
  target_device_type: string;
  connection_type: string;
  port_interface: string;
  label: string;
  bandwidth: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface Event {
  id: number;
  device: number | null;
  device_name: string;
  title: string;
  message: string;
  severity: string;
  status: string;
  source: string;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface UserProfile {
  id: number;
  user: number;
  role: string;
  phone: string;
  department: string;
  avatar_url: string;
}

export interface Backup {
  id: number;
  device: number;
  device_name: string;
  filename: string;
  file_size: number;
  status: string;
  backup_type: string;
  notes: string;
  created_at: string;
}

export interface WirelessController {
  id: number;
  name: string;
  ip_address: string;
  model: string;
  firmware: string;
  location: number | null;
  is_online: boolean;
  access_points_count: number;
}

export interface AccessPoint {
  id: number;
  controller: number | null;
  controller_name: string;
  device: number | null;
  name: string;
  mac_address: string;
  ip_address: string | null;
  ssid: string;
  channel: number | null;
  frequency: string;
  clients_connected: number;
  is_online: boolean;
}

export interface SSID {
  id: number;
  name: string;
  vlan_id: number | null;
  auth_type: string;
  is_active: boolean;
  broadcast: boolean;
}

export interface VPNServer {
  id: number;
  name: string;
  ip_address: string;
  protocol: string;
  port: number;
  device: number | null;
  is_active: boolean;
  max_connections: number;
  current_connections: number;
  sites_count: number;
}

export interface VPNSite {
  id: number;
  name: string;
  public_ip: string;
  private_subnet: string;
  location: number | null;
  vpn_server: number | null;
  vpn_server_name: string;
  status: string;
  latency_ms: number | null;
}

export interface IPsecVPN {
  id: number;
  connection_name: string;
  description: string;
  remote_gateway: string;
  local_subnet: string;
  username: string;
  pre_shared_key_set: boolean;
  password_set: boolean;
  status: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PhoneSystem {
  id: number;
  name: string;
  type: string;
  ip_address: string | null;
  total_extensions: number;
  active_extensions: number;
  location: number | null;
  phones_count: number;
}

export interface IPPhone {
  id: number;
  device: number | null;
  phone_system: number | null;
  phone_system_name: string;
  extension: string;
  display_name: string;
  mac_address: string;
  firmware: string;
  status: string;
  line_count: number;
}

export interface TpLinkDevice {
  id: number;
  name: string;
  location: number;
  location_name: string;
  location_code: string;
  connected_device: number | null;
  connected_device_name: string;
  connected_device_ip: string;
  username: string;
  password: string;
  ssid: string;
  wifi_password: string;
  vlan: string;
  status: string;
  ip_address: string | null;
  mac_address: string;
  model: string;
  firmware: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  profile?: UserProfile;
}
