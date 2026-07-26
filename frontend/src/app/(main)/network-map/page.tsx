'use client';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useDevicesStore } from '@/stores';
import type { Device, Location, Connection } from '@/types';

const STORAGE_KEY = 'nams_topo_v2';
const GRID_SIZE = 28;
const DEVICE_ICON_SIZE = 40;
const DEVICE_TOTAL_H = 60;

const ROLE: Record<string, { label: string; color: string; tier: number; icon: string }> = {
  router:       { label: 'WAN Router',       color: '#3B82F6', tier: 0, icon: 'router' },
  firewall:     { label: 'Firewall',          color: '#22C55E', tier: 1, icon: 'firewall' },
  switch:       { label: 'Core Switch',       color: '#A855F7', tier: 2, icon: 'switch' },
  access_point: { label: 'Wireless AP',       color: '#06B6D4', tier: 5, icon: 'ap' },
  server:       { label: 'Server',            color: '#8B5CF6', tier: 4, icon: 'server' },
  ip_phone:     { label: 'PBX',               color: '#EC4899', tier: 5, icon: 'phone' },
  printer:      { label: 'Printer',           color: '#F59E0B', tier: 5, icon: 'printer' },
  computer:     { label: 'Workstation',       color: '#06B6D4', tier: 5, icon: 'computer' },
  other:        { label: 'Device',            color: '#6B7280', tier: 4, icon: 'other' },
};

const STATUS_COLOR: Record<string, string> = {
  active: '#22C55E', inactive: '#EF4444', maintenance: '#F5A623', decommissioned: '#6B7280',
};

function snapToGrid(v: number): number {
  return Math.round(v / GRID_SIZE) * GRID_SIZE;
}

function DeviceIcon({ type, color, size = 40 }: { type: string; color: string; size?: number }) {
  const icon = ROLE[type]?.icon || 'other';
  if (icon === 'router') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="8" y="14" width="24" height="14" rx="3" stroke={color} strokeWidth="1.5" fill="none" /><circle cx="16" cy="21" r="2" fill={color} opacity="0.6" /><circle cx="24" cy="21" r="2" fill={color} opacity="0.6" /><path d="M20 14 L20 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><path d="M16 10 Q20 6 24 10" stroke={color} strokeWidth="1" fill="none" opacity="0.7" /><path d="M13 12 Q20 7 27 12" stroke={color} strokeWidth="0.8" fill="none" opacity="0.4" /></svg>);
  }
  if (icon === 'firewall') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="10" y="6" width="20" height="28" rx="2" stroke={color} strokeWidth="1.5" fill="none" /><line x1="10" y1="16" x2="30" y2="16" stroke={color} strokeWidth="0.8" opacity="0.4" /><line x1="10" y1="24" x2="30" y2="24" stroke={color} strokeWidth="0.8" opacity="0.4" /><circle cx="20" cy="20" r="4" stroke={color} strokeWidth="1" fill="none" opacity="0.5" /><path d="M20 16 L20 20" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.7" /><path d="M20 20 L23 22" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.7" /></svg>);
  }
  if (icon === 'switch') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="6" y="12" width="28" height="16" rx="3" stroke={color} strokeWidth="1.5" fill="none" />{[12, 17, 22, 27].map((cx, i) => (<rect key={i} x={cx - 2} y="17" width="4" height="4" rx="1" fill={color} opacity={0.4 + i * 0.15} />))}</svg>);
  }
  if (icon === 'ap') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="14" y="22" width="12" height="10" rx="2" stroke={color} strokeWidth="1.5" fill="none" /><circle cx="20" cy="27" r="1.5" fill={color} opacity="0.6" /><path d="M16 22 L20 14 L24 22" stroke={color} strokeWidth="1.2" fill="none" /><path d="M12 18 Q20 8 28 18" stroke={color} strokeWidth="1" fill="none" opacity="0.5" /><path d="M9 20 Q20 6 31 20" stroke={color} strokeWidth="0.8" fill="none" opacity="0.3" /></svg>);
  }
  if (icon === 'server') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="10" y="6" width="20" height="8" rx="2" stroke={color} strokeWidth="1.2" fill="none" /><rect x="10" y="16" width="20" height="8" rx="2" stroke={color} strokeWidth="1.2" fill="none" /><rect x="10" y="26" width="20" height="8" rx="2" stroke={color} strokeWidth="1.2" fill="none" /><circle cx="15" cy="10" r="1.5" fill={color} opacity="0.6" /><circle cx="15" cy="20" r="1.5" fill={color} opacity="0.6" /><circle cx="15" cy="30" r="1" fill={color} opacity="0.6" /></svg>);
  }
  if (icon === 'phone') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="12" y="4" width="16" height="32" rx="3" stroke={color} strokeWidth="1.5" fill="none" /><rect x="15" y="8" width="10" height="8" rx="1" stroke={color} strokeWidth="0.8" fill="none" opacity="0.5" /><circle cx="17" cy="24" r="1.5" fill={color} opacity="0.4" /><circle cx="20" cy="24" r="1.5" fill={color} opacity="0.4" /><circle cx="23" cy="24" r="1.5" fill={color} opacity="0.4" /></svg>);
  }
  if (icon === 'printer') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="10" y="4" width="20" height="8" rx="2" stroke={color} strokeWidth="1" fill="none" /><rect x="6" y="12" width="28" height="12" rx="2" stroke={color} strokeWidth="1.5" fill="none" /><rect x="12" y="24" width="16" height="8" rx="1" stroke={color} strokeWidth="0.8" fill="none" opacity="0.6" /></svg>);
  }
  if (icon === 'computer') {
    return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="6" y="6" width="28" height="20" rx="2" stroke={color} strokeWidth="1.5" fill="none" /><rect x="9" y="9" width="22" height="14" rx="1" stroke={color} strokeWidth="0.6" fill="none" opacity="0.3" /><path d="M14 26 L12 32" stroke={color} strokeWidth="1" strokeLinecap="round" /><path d="M26 26 L28 32" stroke={color} strokeWidth="1" strokeLinecap="round" /><path d="M12 32 L28 32" stroke={color} strokeWidth="1" strokeLinecap="round" /></svg>);
  }
  return (<svg width={size} height={size} viewBox="0 0 40 40" fill="none"><rect x="8" y="8" width="24" height="24" rx="4" stroke={color} strokeWidth="1.5" fill="none" /><circle cx="20" cy="20" r="4" stroke={color} strokeWidth="1" fill="none" opacity="0.5" /></svg>);
}

interface LayoutNode { device: Device; x: number; y: number; role: string; locId: number; }
interface LayoutEdge { from: number; to: number; }
interface LocGroup { id: number; name: string; x: number; y: number; w: number; h: number; nodes: LayoutNode[]; }

interface SavedPositions {
  locs: Record<number, { x: number; y: number }>;
  nodes: Record<number, { x: number; y: number }>;
  locIds: number[];
  deviceIds: number[];
}

function autoLayout(devices: Device[], locations: Location[], connections: Connection[]) {
  const edges: LayoutEdge[] = [];
  const nodes: LayoutNode[] = [];
  const locGroups: LocGroup[] = [];
  const byLoc: Record<number, Device[]> = {};

  devices.forEach((d) => {
    if (d.location) {
      if (!byLoc[d.location]) byLoc[d.location] = [];
      byLoc[d.location].push(d);
    }
  });

  const activeLocs = locations.filter((l) => byLoc[l.id]?.length);
  const tierMap: Record<string, number> = {};
  Object.entries(ROLE).forEach(([k, v]) => { tierMap[k] = v.tier; });

  const locTier: Record<number, number> = {};
  activeLocs.forEach((loc) => {
    const devs = byLoc[loc.id];
    let minTier = 99;
    devs.forEach((d) => { const t = tierMap[d.device_type] ?? 4; if (t < minTier) minTier = t; });
    locTier[loc.id] = minTier;
  });

  const sortedLocs = [...activeLocs].sort((a, b) => (locTier[a.id] || 4) - (locTier[b.id] || 4));

  const PAD_X = 30;
  const PAD_TOP = 36;
  const PAD_BOTTOM = 24;
  const SPACING_X = 140;
  const SPACING_Y = 110;
  const GAP = 30;
  const MAX_PER_ROW = 4;
  const MIN_W = 220;

  let cursorY = 20;

  sortedLocs.forEach((loc) => {
    const devs = byLoc[loc.id];
    const perRow = Math.min(devs.length, MAX_PER_ROW);
    const rows = Math.ceil(devs.length / perRow);
    const w = Math.max(perRow * SPACING_X + PAD_X * 2, MIN_W);
    const h = PAD_TOP + rows * SPACING_Y + PAD_BOTTOM;

    const group: LocGroup = { id: loc.id, name: loc.name, x: 40, y: cursorY, w, h, nodes: [] };

    devs.forEach((d, i) => {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const ln: LayoutNode = { device: d, x: PAD_X + col * SPACING_X, y: PAD_TOP + row * SPACING_Y, role: d.device_type, locId: loc.id };
      nodes.push(ln);
      group.nodes.push(ln);
    });

    locGroups.push(group);
    cursorY += h + GAP;
  });

  const edgeSet = new Set<string>();
  connections.forEach((conn) => {
    if (conn.source_device && conn.target_device) {
      const key = `${Math.min(conn.source_device, conn.target_device)}-${Math.max(conn.source_device, conn.target_device)}`;
      if (!edgeSet.has(key)) { edges.push({ from: conn.source_device, to: conn.target_device }); edgeSet.add(key); }
    }
  });

  return { nodes, edges, locGroups };
}

function loadSaved(): SavedPositions | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function saveAll(locPositions: Record<number, { x: number; y: number }>, nodePositions: Record<number, { x: number; y: number }>, locIds: number[], deviceIds: number[]) {
  try {
    const data: SavedPositions = { locs: locPositions, nodes: nodePositions, locIds, deviceIds };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

function isSavedValid(saved: SavedPositions, currentLocIds: number[], currentDeviceIds: number[]): boolean {
  const savedLocSet = new Set(saved.locIds);
  const curLocSet = new Set(currentLocIds);
  if (savedLocSet.size !== curLocSet.size) return false;
  for (const id of curLocSet) { if (!savedLocSet.has(id)) return false; }
  const savedDevSet = new Set(saved.deviceIds);
  const curDevSet = new Set(currentDeviceIds);
  if (savedDevSet.size !== curDevSet.size) return false;
  for (const id of curDevSet) { if (!savedDevSet.has(id)) return false; }
  return true;
}

export default function NetworkMapPage() {
  const { devices, locations, connections, fetchDevices, fetchLocations, fetchConnections } = useDevicesStore();
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(0.9);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ id: number; x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [locPositions, setLocPositions] = useState<Record<number, { x: number; y: number }>>({});
  const [nodePositions, setNodePositions] = useState<Record<number, { x: number; y: number }>>({});
  const [mounted, setMounted] = useState(false);
  const centeredRef = useRef(false);

  const [dragMode, setDragMode] = useState<'pan' | 'node' | 'loc' | null>(null);
  const [panStartInfo, setPanStartInfo] = useState({ mouseX: 0, mouseY: 0, panX: 0, panY: 0 });
  const [nodeDragInfo, setNodeDragInfo] = useState<{ deviceId: number; startMouseX: number; startMouseY: number; startNodeX: number; startNodeY: number } | null>(null);
  const [locDragInfo, setLocDragInfo] = useState<{ locId: number; startMouseX: number; startMouseY: number; startLocX: number; startLocY: number } | null>(null);
  const [hasDragged, setHasDragged] = useState(false);

  const layout = useMemo(() => autoLayout(devices, locations, connections), [devices, locations, connections]);

  const currentLocIds = useMemo(() => layout.locGroups.map((lg) => lg.id).sort(), [layout.locGroups]);
  const currentDeviceIds = useMemo(() => layout.nodes.map((n) => n.device.id).sort(), [layout.nodes]);

  useEffect(() => {
    const saved = loadSaved();
    if (saved && isSavedValid(saved, currentLocIds, currentDeviceIds)) {
      setLocPositions(saved.locs);
      setNodePositions(saved.nodes);
    }
    setMounted(true);
  }, [currentLocIds, currentDeviceIds]);

  useEffect(() => {
    if (mounted) {
      saveAll(locPositions, nodePositions, currentLocIds, currentDeviceIds);
    }
  }, [locPositions, nodePositions, mounted, currentLocIds, currentDeviceIds]);

  useEffect(() => {
    Promise.all([fetchDevices(), fetchLocations(), fetchConnections()]).then(() => setLoading(false)).catch(() => setLoading(false));
  }, [fetchDevices, fetchLocations, fetchConnections]);

  useEffect(() => {
    const handleVisibility = () => { if (document.visibilityState === 'visible') { fetchDevices(); fetchLocations(); fetchConnections(); } };
    const handleFocus = () => { fetchDevices(); fetchLocations(); fetchConnections(); };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    return () => { document.removeEventListener('visibilitychange', handleVisibility); window.removeEventListener('focus', handleFocus); };
  }, [fetchDevices, fetchLocations, fetchConnections]);

  const getLocPos = useCallback((locId: number, fallbackX: number, fallbackY: number) => {
    if (locPositions[locId]) return locPositions[locId];
    return { x: fallbackX, y: fallbackY };
  }, [locPositions]);

  const getNodePos = useCallback((deviceId: number, fallbackX: number, fallbackY: number) => {
    if (nodePositions[deviceId]) return nodePositions[deviceId];
    return { x: fallbackX, y: fallbackY };
  }, [nodePositions]);

  const getAbsPos = useCallback((deviceId: number, node: LayoutNode) => {
    const local = getNodePos(deviceId, node.x, node.y);
    const lg = layout.locGroups.find((g) => g.id === node.locId);
    if (!lg) return local;
    const locPos = getLocPos(lg.id, lg.x, lg.y);
    return { x: locPos.x + local.x, y: locPos.y + local.y };
  }, [getNodePos, getLocPos, layout.locGroups]);

  useEffect(() => {
    if (!loading && layout.locGroups.length > 0 && canvasRef.current && !centeredRef.current) {
      centeredRef.current = true;
      const rect = canvasRef.current.getBoundingClientRect();
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      layout.locGroups.forEach((lg) => {
        const lp = getLocPos(lg.id, lg.x, lg.y);
        minX = Math.min(minX, lp.x);
        maxX = Math.max(maxX, lp.x + lg.w);
        minY = Math.min(minY, lp.y);
        maxY = Math.max(maxY, lp.y + lg.h);
      });
      const contentW = maxX - minX;
      const contentH = maxY - minY;
      const fitZoom = Math.min(rect.width / (contentW + 80), rect.height / (contentH + 80), 1.2);
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      setZoom(fitZoom);
      setPan({ x: rect.width / 2 - centerX * fitZoom, y: rect.height / 2 - centerY * fitZoom });
    }
  }, [loading, layout, getLocPos]);

  const selectedDevice = useMemo(() => {
    if (!selected) return null;
    return devices.find((d) => d.id === selected) || null;
  }, [selected, devices]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.15, Math.min(3, zoom * delta));
    const ratio = newZoom / zoom;
    setPan((p) => ({ x: mx - ratio * (mx - p.x), y: my - ratio * (my - p.y) }));
    setZoom(newZoom);
  }, [zoom]);

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    const nodeEl = target.closest('.topo-node');
    if (nodeEl) {
      const deviceId = Number(nodeEl.getAttribute('data-device-id'));
      if (!deviceId) return;
      e.preventDefault();
      e.stopPropagation();
      const node = layout.nodes.find((n) => n.device.id === deviceId);
      if (!node) return;
      const pos = getNodePos(deviceId, node.x, node.y);
      setNodeDragInfo({ deviceId, startMouseX: e.clientX, startMouseY: e.clientY, startNodeX: pos.x, startNodeY: pos.y });
      setDragMode('node');
      setHasDragged(false);
      return;
    }

    const locEl = target.closest('.topo-loc');
    if (locEl) {
      const locId = Number(locEl.getAttribute('data-loc-id'));
      if (!locId) return;
      e.preventDefault();
      e.stopPropagation();
      const lg = layout.locGroups.find((g) => g.id === locId);
      if (!lg) return;
      const lp = getLocPos(locId, lg.x, lg.y);
      setLocDragInfo({ locId, startMouseX: e.clientX, startMouseY: e.clientY, startLocX: lp.x, startLocY: lp.y });
      setDragMode('loc');
      setHasDragged(false);
      return;
    }

    setDragMode('pan');
    setPanStartInfo({ mouseX: e.clientX, mouseY: e.clientY, panX: pan.x, panY: pan.y });
  }, [pan, layout.nodes, layout.locGroups, getNodePos, getLocPos]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragMode === 'pan') {
      const dx = e.clientX - panStartInfo.mouseX;
      const dy = e.clientY - panStartInfo.mouseY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) setHasDragged(true);
      setPan({ x: panStartInfo.panX + dx, y: panStartInfo.panY + dy });
      return;
    }

    if (dragMode === 'loc' && locDragInfo) {
      const dx = e.clientX - locDragInfo.startMouseX;
      const dy = e.clientY - locDragInfo.startMouseY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) setHasDragged(true);
      const newX = snapToGrid(locDragInfo.startLocX + dx / zoom);
      const newY = snapToGrid(locDragInfo.startLocY + dy / zoom);
      setLocPositions((prev) => ({ ...prev, [locDragInfo.locId]: { x: newX, y: newY } }));
      return;
    }

    if (dragMode === 'node' && nodeDragInfo) {
      const dx = e.clientX - nodeDragInfo.startMouseX;
      const dy = e.clientY - nodeDragInfo.startMouseY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) setHasDragged(true);

      let newX = nodeDragInfo.startNodeX + dx / zoom;
      let newY = nodeDragInfo.startNodeY + dy / zoom;

      const node = layout.nodes.find((n) => n.device.id === nodeDragInfo.deviceId);
      if (node) {
        const lg = layout.locGroups.find((g) => g.id === node.locId);
        if (lg) {
          newX = Math.max(0, Math.min(lg.w - DEVICE_ICON_SIZE, newX));
          newY = Math.max(0, Math.min(lg.h - DEVICE_TOTAL_H, newY));
        }
      }

      newX = snapToGrid(newX);
      newY = snapToGrid(newY);
      setNodePositions((prev) => ({ ...prev, [nodeDragInfo.deviceId]: { x: newX, y: newY } }));
    }
  }, [dragMode, panStartInfo, nodeDragInfo, locDragInfo, zoom, layout.nodes, layout.locGroups]);

  const handleMouseUp = useCallback(() => {
    setDragMode(null);
    setNodeDragInfo(null);
    setLocDragInfo(null);
    setHasDragged(false);
  }, []);

  const handleNodeClick = useCallback((deviceId: number) => {
    if (hasDragged) return;
    setSelected((prev) => prev === deviceId ? null : deviceId);
  }, [hasDragged]);

  const handleNodeHover = useCallback((e: React.MouseEvent, deviceId: number) => {
    if (dragMode) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHovered({ id: deviceId, x: e.clientX - rect.left, y: e.clientY - rect.top });
  }, [dragMode]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    handleMouseMove(e);
    if (!dragMode && !(e.target as HTMLElement).closest('.topo-node')) { setHovered(null); }
  }, [handleMouseMove, dragMode]);

  const zoomIn = () => { const c = canvasRef.current; if (!c) return; const r = c.getBoundingClientRect(); const cx = r.width / 2, cy = r.height / 2; const nz = Math.min(3, zoom * 1.25); const ratio = nz / zoom; setPan((p) => ({ x: cx - ratio * (cx - p.x), y: cy - ratio * (cy - p.y) })); setZoom(nz); };
  const zoomOut = () => { const c = canvasRef.current; if (!c) return; const r = c.getBoundingClientRect(); const cx = r.width / 2, cy = r.height / 2; const nz = Math.max(0.15, zoom / 1.25); const ratio = nz / zoom; setPan((p) => ({ x: cx - ratio * (cx - p.x), y: cy - ratio * (cy - p.y) })); setZoom(nz); };

  const zoomFit = () => {
    if (!canvasRef.current || layout.locGroups.length === 0) { setZoom(0.9); setPan({ x: 0, y: 0 }); return; }
    const rect = canvasRef.current.getBoundingClientRect();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    layout.locGroups.forEach((lg) => { const lp = getLocPos(lg.id, lg.x, lg.y); minX = Math.min(minX, lp.x); maxX = Math.max(maxX, lp.x + lg.w); minY = Math.min(minY, lp.y); maxY = Math.max(maxY, lp.y + lg.h); });
    const contentW = maxX - minX; const contentH = maxY - minY;
    const fitZoom = Math.min(rect.width / (contentW + 80), rect.height / (contentH + 80), 1.2);
    const centerX = (minX + maxX) / 2; const centerY = (minY + maxY) / 2;
    setZoom(fitZoom); setPan({ x: rect.width / 2 - centerX * fitZoom, y: rect.height / 2 - centerY * fitZoom });
  };

  const resetPositions = () => {
    setLocPositions({});
    setNodePositions({});
    centeredRef.current = false;
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  };

  const stats = useMemo(() => ({
    total: devices.length,
    online: devices.filter((d) => d.status === 'active').length,
    offline: devices.filter((d) => d.status === 'inactive').length,
    warning: devices.filter((d) => d.status === 'maintenance').length,
  }), [devices]);

  const hoveredDevice = hovered ? devices.find((d) => d.id === hovered.id) : null;

  if (loading) {
    return (<div className="space-y-6"><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, color: '#8891a3' }}><div style={{ textAlign: 'center' }}><div style={{ fontSize: 24, marginBottom: 8, opacity: 0.4 }}>&#9673;</div><div style={{ fontSize: 13 }}>Loading topology...</div></div></div></div>);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Network Topology</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Drag containers to reposition locations. Drag devices within their container. Scroll to zoom.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={resetPositions} className="btn-secondary text-sm" title="Reset layout">Reset Layout</button>
          <button onClick={() => { centeredRef.current = false; fetchDevices(); fetchLocations(); fetchConnections(); }} className="btn-secondary">&#8635; Refresh</button>
        </div>
      </div>

      <div style={{ position: 'relative', height: 600, border: '1px solid #1e2636', borderRadius: 12, background: '#0b0f1a', overflow: 'hidden', backgroundImage: 'linear-gradient(rgba(79,141,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(79,141,255,0.05) 1px, transparent 1px)', backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`, touchAction: 'none' }}>
        <div ref={canvasRef} style={{ position: 'absolute', inset: 0, cursor: dragMode === 'node' || dragMode === 'loc' ? 'grabbing' : dragMode === 'pan' ? 'grabbing' : 'grab' }} onWheel={handleWheel} onMouseDown={handleCanvasMouseDown} onMouseMove={handleCanvasMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onContextMenu={(e) => e.preventDefault()}>
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', userSelect: 'none' }}>
            <defs>
              <filter id="glowGreen"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              <filter id="glowBlue"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>

              {layout.locGroups.map((lg) => {
                const lp = getLocPos(lg.id, lg.x, lg.y);
                const isLocDragging = locDragInfo?.locId === lg.id;
                return (
                  <g key={lg.id} className="topo-loc" data-loc-id={lg.id} style={{ cursor: isLocDragging ? 'grabbing' : 'grab' }}>
                    <rect x={lp.x} y={lp.y} width={lg.w} height={lg.h} rx={12} fill="rgba(79,141,255,0.04)" stroke={isLocDragging ? 'rgba(79,141,255,0.4)' : 'rgba(79,141,255,0.18)'} strokeWidth={isLocDragging ? 2 : 1.5} />
                    <rect x={lp.x} y={lp.y} width={lg.w} height={28} rx={12} fill="rgba(79,141,255,0.07)" />
                    <rect x={lp.x} y={lp.y + 16} width={lg.w} height={12} fill="rgba(79,141,255,0.07)" />
                    <text x={lp.x + 14} y={lp.y + 19} fontFamily="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" fontSize={11} fontWeight={600} fill={isLocDragging ? '#93b3e8' : '#6b8cc7'} letterSpacing="0.04em">
                      {lg.name.toUpperCase()} — {lg.nodes.length} device{lg.nodes.length !== 1 ? 's' : ''}
                    </text>
                  </g>
                );
              })}

              {layout.edges.map((edge, i) => {
                const fromNode = layout.nodes.find((n) => n.device.id === edge.from);
                const toNode = layout.nodes.find((n) => n.device.id === edge.to);
                if (!fromNode || !toNode) return null;
                const fromAbs = getAbsPos(edge.from, fromNode);
                const toAbs = getAbsPos(edge.to, toNode);
                const x1 = fromAbs.x + DEVICE_ICON_SIZE / 2;
                const y1 = fromAbs.y + DEVICE_ICON_SIZE / 2;
                const x2 = toAbs.x + DEVICE_ICON_SIZE / 2;
                const y2 = toAbs.y + DEVICE_ICON_SIZE / 2;
                const sameLoc = fromNode.locId === toNode.locId;
                const color = sameLoc ? (ROLE[toNode.role]?.color || '#2a3448') : '#3a4a60';
                const cx1 = sameLoc ? x1 : (x1 + x2) / 2;
                const cy1 = sameLoc ? (y1 + y2) / 2 : y1;
                const cx2 = sameLoc ? x2 : (x1 + x2) / 2;
                const cy2 = sameLoc ? (y1 + y2) / 2 : y2;
                return (
                  <g key={`edge-${i}`}>
                    <path d={`M${x1},${y1} C${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={1.5} opacity={sameLoc ? 0.35 : 0.25} />
                    <circle cx={x1} cy={y1} r={2.5} fill={color} opacity={0.6} />
                    <circle cx={x2} cy={y2} r={2.5} fill={color} opacity={0.6} />
                  </g>
                );
              })}

              {layout.locGroups.map((lg) => {
                const lp = getLocPos(lg.id, lg.x, lg.y);
                return (
                  <g key={`nodes-${lg.id}`}>
                    <clipPath id={`clip-loc-${lg.id}`}>
                      <rect x={lp.x} y={lp.y} width={lg.w} height={lg.h} rx={12} />
                    </clipPath>
                    <g clipPath={`url(#clip-loc-${lg.id})`}>
                      {lg.nodes.map((n) => {
                        const role = ROLE[n.role] || ROLE.other;
                        const localPos = getNodePos(n.device.id, n.x, n.y);
                        const absX = lp.x + localPos.x;
                        const absY = lp.y + localPos.y;
                        const statusColor = STATUS_COLOR[n.device.status] || '#6B7280';
                        const isSelected = selected === n.device.id;
                        const isDragging = nodeDragInfo?.deviceId === n.device.id;
                        const deviceName = n.device.hostname || n.device.name;
                        return (
                          <g key={n.device.id} className="topo-node" data-device-id={n.device.id} transform={`translate(${absX},${absY})`} style={{ cursor: isDragging ? 'grabbing' : 'grab' }} onClick={() => handleNodeClick(n.device.id)} onMouseEnter={(e) => handleNodeHover(e, n.device.id)} onMouseLeave={() => setHovered(null)}>
                            {(isSelected || isDragging) && (<circle cx={DEVICE_ICON_SIZE / 2} cy={DEVICE_ICON_SIZE / 2} r={30} fill={role.color} opacity={isDragging ? 0.12 : 0.08} filter="url(#glowBlue)" />)}
                            <foreignObject x={0} y={0} width={DEVICE_ICON_SIZE} height={DEVICE_ICON_SIZE}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><DeviceIcon type={n.role} color={role.color} size={DEVICE_ICON_SIZE} /></div></foreignObject>
                            <circle cx={DEVICE_ICON_SIZE / 2} cy={DEVICE_ICON_SIZE + 2} r={3} fill={statusColor} filter="url(#glowGreen)">{n.device.status === 'active' && <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />}</circle>
                            <text x={DEVICE_ICON_SIZE / 2} y={DEVICE_ICON_SIZE + 14} textAnchor="middle" fontFamily="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" fontSize={10.5} fill="#e6e9f0" style={{ pointerEvents: 'none' }}>{deviceName.length > 14 ? deviceName.slice(0, 13) + '...' : deviceName}</text>
                          </g>
                        );
                      })}
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>

          {hoveredDevice && hovered && !dragMode && (
            <div style={{ position: 'absolute', left: hovered.x + 14, top: hovered.y - 10, pointerEvents: 'none', zIndex: 50, background: '#0f1522', border: '1px solid #1e2636', borderRadius: 8, padding: '8px 10px', fontSize: 11, minWidth: 160, boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
              <div style={{ fontWeight: 600, color: '#e6e9f0', marginBottom: 2 }}>{hoveredDevice.hostname || hoveredDevice.name}</div>
              <div style={{ color: '#8891a3', marginBottom: 4 }}>{hoveredDevice.ip_address}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_COLOR[hoveredDevice.status] || '#6B7280' }} /><span style={{ color: '#e6e9f0' }}>{hoveredDevice.status?.charAt(0).toUpperCase()}{hoveredDevice.status?.slice(1)}</span></div>
            </div>
          )}
        </div>

        <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', flexDirection: 'column', gap: 4, padding: 6, background: '#0f1522', border: '1px solid #1e2636', borderRadius: 10, zIndex: 30 }}>
          <button onClick={zoomIn} style={{ width: 28, height: 28, background: 'transparent', border: '1px solid #1c2537', color: '#e6e9f0', borderRadius: 6, cursor: 'pointer', fontSize: 15, lineHeight: 1 }} title="Zoom In">+</button>
          <button onClick={zoomOut} style={{ width: 28, height: 28, background: 'transparent', border: '1px solid #1c2537', color: '#e6e9f0', borderRadius: 6, cursor: 'pointer', fontSize: 15, lineHeight: 1 }} title="Zoom Out">&minus;</button>
          <button onClick={zoomFit} style={{ width: 28, height: 28, background: 'transparent', border: '1px solid #1c2537', color: '#e6e9f0', borderRadius: 6, cursor: 'pointer', fontSize: 15, lineHeight: 1 }} title="Fit to View">&#8634;</button>
        </div>

        <div style={{ position: 'absolute', bottom: 14, right: 14, padding: 6, background: '#0f1522', border: '1px solid #1e2636', borderRadius: 10, zIndex: 30 }} className="hidden sm:block">
          <svg width={200} height={120} viewBox="-400 -50 800 500">
            {layout.locGroups.map((lg) => { const lp = getLocPos(lg.id, lg.x, lg.y); return <rect key={lg.id} x={lp.x} y={lp.y} width={lg.w} height={lg.h} rx={3} fill="none" stroke="#1e2636" strokeWidth={0.5} opacity={0.5} />; })}
            {layout.nodes.map((n) => { const abs = getAbsPos(n.device.id, n); const role = ROLE[n.role] || ROLE.other; return <circle key={n.device.id} cx={abs.x + 20} cy={abs.y + 25} r={3} fill={role.color} opacity={0.7} />; })}
          </svg>
        </div>

        {selectedDevice && (
          <div style={{ position: 'absolute', top: 14, left: 14, width: 220, padding: 16, background: '#0f1522', border: '1px solid #1e2636', borderRadius: 10, zIndex: 40, fontSize: 12, color: '#e6e9f0' }}>
            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: 8, right: 10, background: 'none', border: 'none', color: '#8891a3', cursor: 'pointer', fontSize: 13 }}>&#10005;</button>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: ROLE[selectedDevice.device_type]?.color || '#8891a3', marginBottom: 4 }}>{(selectedDevice.device_type === 'switch' || selectedDevice.device_type === 'router' || selectedDevice.device_type === 'firewall') ? 'CORE' : 'ACCESS'}</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>{selectedDevice.hostname || selectedDevice.name}</div>
            <div style={{ fontSize: 12, color: '#8891a3', marginBottom: 12 }}>{selectedDevice.location_name || 'Unknown Location'}</div>
            {[{ label: 'Status', value: selectedDevice.status?.charAt(0).toUpperCase() + (selectedDevice.status?.slice(1) || '') }, { label: 'Role', value: ROLE[selectedDevice.device_type]?.label || 'Device' }, { label: 'IP', value: selectedDevice.ip_address }].map((row) => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderTop: '1px solid #1c2537', fontSize: 12 }}><span style={{ color: '#8891a3', fontWeight: 400 }}>{row.label}</span><span>{row.value || '---'}</span></div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[{ label: 'Total devices', value: stats.total, bg: 'rgba(79,141,255,0.13)', color: '#4f8dff' }, { label: 'Online', value: stats.online, bg: 'rgba(34,197,94,0.13)', color: '#22c55e' }, { label: 'Offline', value: stats.offline, bg: 'rgba(239,68,68,0.13)', color: '#ef4444' }, { label: 'Warnings', value: stats.warning, bg: 'rgba(245,158,11,0.13)', color: '#f59e0b' }].map((s) => (
          <div key={s.label} style={{ background: '#101725', border: '1px solid #1c2537', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.bg, color: s.color, fontSize: 16 }}>&#9632;</div>
            <div><p style={{ fontSize: 12, color: '#8891a3', margin: '0 0 2px' }}>{s.label}</p><p style={{ fontSize: 20, fontWeight: 600, margin: 0, color: '#e6e9f0' }}>{s.value}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
