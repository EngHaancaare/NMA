'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useDevicesStore } from '@/stores';
import type { Device } from '@/types';

interface Tab {
  id: number;
  device: Device;
  lines: TerminalLine[];
  sessionStart: Date;
}

interface TerminalLine {
  type: 'sys' | 'out' | 'err' | 'warn' | 'prompt';
  text: string;
  cmd?: string;
}

const mockOutputs: Record<string, string[]> = {
  'show interfaces status': [
    'Port      Name               Status       Vlan       Duplex  Speed',
    'Gi1/0/1   uplink-to-core02   connected    trunk      full    1000',
    'Gi1/0/2   --                 connected    10         full    1000',
    'Gi1/0/3   --                 notconnect   10         auto    auto',
    'Gi1/0/4   printer-3f         connected    20         full    100',
    'Gi1/0/5   --                 err-disabled 10         auto    auto',
  ],
  'show ip interface brief': [
    'Interface              IP-Address      OK? Method Status                Protocol',
    'Vlan1                  10.0.1.1        YES NVRAM  up                    up',
    'Vlan10                 10.0.10.1       YES NVRAM  up                    up',
    'Vlan20                 10.0.20.1       YES NVRAM  up                    up',
    'GigabitEthernet1/0/1   unassigned      YES unset  up                    up',
    'GigabitEthernet1/0/2   unassigned      YES unset  up                    up',
  ],
  'show version': [
    'Cisco IOS Software, Catalyst L3 Switch, Version 15.2(7)E',
    'Technical Support: http://www.cisco.com/techsupport',
    'Copyright (c) 1986-2023 by Cisco Systems, Inc.',
    '',
    'ROM: Bootstrap program is C1000 boot loader',
    'BOOTLDR: C1000 Software (C1000L-UNIVERSALK9-M), Version 15.2(7)E',
    '',
    'core-sw-01 uptime is 214 days, 6 hours, 32 minutes',
    'System returned to ROM by power-on',
    'System image file is "flash:c1000l-universalk9-mz.152-7.E.bin"',
    '',
    'Configuration register is 0x102',
  ],
  'show mac address-table': [
    '          Mac Address Table',
    '-------------------------------------------',
    'Vlan    Mac Address       Type        Ports',
    '----    -----------       --------    -----',
    '   10    001a.2b3c.4d5e   DYNAMIC     Gi1/0/2',
    '   10    006e.7f8a.9b0c   DYNAMIC     Gi1/0/3',
    '   20    0011.2233.4455   DYNAMIC     Gi1/0/4',
    'Total Mac Addresses for this criterion: 3',
  ],
  'show vlan brief': [
    'VLAN Name                             Status    Ports',
    '---- -------------------------------- --------- -------------------------------',
    '1    default                          active    Gi1/0/1, Gi1/0/2, Gi1/0/3',
    '10   DATA                             active    Gi1/0/2, Gi1/0/3',
    '20   PRINTER                          active    Gi1/0/4',
    '99   NATIVE                           active',
  ],
  'show cdp neighbors': [
    'Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge',
    '                  S - Switch, H - Host, I - IGMP, r - Repeater',
    '',
    'Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID',
    'core-sw-02       Gi1/0/1           135        S           C1000     Gi1/0/1',
    'access-fl3-a     Gi1/0/2           128        S           C2960     Gi0/1',
    'edge-gw-01       Gi1/0/3           140        R           ISR4331   Gi0/0',
  ],
  'show spanning-tree': [
    'VLAN0001',
    '  Spanning tree enabled protocol ieee',
    '',
    '  Root ID    Priority    32769',
    '             Address     001a.2b3c.4d01',
    '             Cost        4',
    '             Port        1 (GigabitEthernet1/0/1)',
    '             Hello Time  2 sec  Max Age 20 sec  Forward Delay 15 sec',
    '',
    '  Bridge ID  Priority    32769  (priority 32768 sysid-ext 1)',
    '             Address     001a.2b3c.4d02',
    '             Hello Time  2 sec  Max Age 20 sec  Forward Delay 15 sec',
    '             Aging Time  300 sec',
  ],
  'show ip route': [
    'Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP',
    '       O - OSPF, IA - OSPF inter area, N1 - OSPF NSSA external type 1',
    '',
    'Gateway of last resort is 10.0.0.1 to network 0.0.0.0',
    '',
    'S*    0.0.0.0/0 [1/0] via 10.0.0.1',
    '      10.0.0.0/8 is variably subnetted, 4 subnets, 2 masks',
    'C        10.0.1.0/24 is directly connected, Vlan1',
    'L        10.0.1.1/32 is directly connected, Vlan1',
    'C        10.0.10.0/24 is directly connected, Vlan10',
    'C        10.0.20.0/24 is directly connected, Vlan20',
  ],
  'show logging': [
    'Syslog logging: enabled',
    '    Console logging: level debugging',
    '    Monitor logging: level informational',
    '    Buffer logging: level debugging',
    '',
    'Log Buffer (512000 bytes):',
    '*Jul 22 08:14:32.441: %LINK-3-UPDOWN: Interface GigabitEthernet1/0/5, changed state to down',
    '*Jul 22 08:14:32.442: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet1/0/5, changed state to down',
    '*Jul 22 08:12:18.012: %SEC-6-IPACCESSLOGNP: list 10 denied tcp 192.168.1.50(1025) -> 10.0.10.5(22), 1 packet',
  ],
  'show process cpu': [
    'CPU utilization for five seconds: 12%/3%',
    'One minute: 8%',
    'Five minutes: 6%',
    '',
    'PID Runtime(ms)     Invoked      uSecs    5Sec    5Min    TTY Process',
    '   1          432       12847         33   0.00%   0.00%   0   Chunk Manager',
    '   2         1205        6421        187   0.00%   0.00%   0   Load Meter',
    ' 189        45832       98412        465   2.31%   1.15%   0   Hulc LED Process',
  ],
  'write memory': [
    'Building configuration...',
    '[OK]',
  ],
  'show running-config': [
    'Building configuration...',
    '',
    'Current configuration : 4827 bytes',
    '!',
    'version 15.2',
    'service timestamps debug datetime msec',
    'service timestamps log datetime msec',
    '!',
    'hostname core-sw-01',
    '!',
    'boot-start-marker',
    'boot-end-marker',
    '!',
    'no aaa new-model',
    '!',
    'vlan 10',
    ' name DATA',
    'vlan 20',
    ' name PRINTER',
    '!',
    'interface Vlan1',
    ' ip address 10.0.1.1 255.255.255.0',
    '!',
    'interface Vlan10',
    ' ip address 10.0.10.1 255.255.255.0',
    '!',
    'interface Vlan20',
    ' ip address 10.0.20.1 255.255.255.0',
    '!',
    'interface GigabitEthernet1/0/1',
    ' switchport mode trunk',
    ' switchport trunk native vlan 99',
    '!',
    'interface GigabitEthernet1/0/2',
    ' switchport mode access',
    ' switchport access vlan 10',
  ],
};

function getDeviceTypeGroup(type: string): string {
  const core = ['router', 'firewall'];
  const access = ['switch', 'access_point'];
  if (core.includes(type)) return 'Core';
  if (access.includes(type)) return 'Access';
  return 'Edge';
}

function getDeviceIpShort(ip: string): string {
  const parts = ip.split('.');
  return '.' + (parts[3] || '0');
}

function getSimulatedOutput(cmd: string): { type: 'out' | 'err' | 'warn'; text: string }[] {
  const trimmed = cmd.trim().toLowerCase();

  if (trimmed === 'help' || trimmed === '?') {
    return [{ type: 'out', text: 'Available commands: show interfaces status, show ip interface brief, show version,\nshow mac address-table, show vlan brief, show cdp neighbors, show spanning-tree,\nshow ip route, show logging, show process cpu, show running-config,\nwrite memory, ping, clear, exit, help' }];
  }

  if (trimmed === 'clear' || trimmed === 'cls') {
    return [{ type: 'out', text: '__CLEAR__' }];
  }

  if (trimmed === 'exit' || trimmed === 'quit') {
    return [{ type: 'out', text: 'Connection closed by remote host.' }];
  }

  if (trimmed.startsWith('ping ')) {
    const target = trimmed.slice(5).trim();
    return [
      { type: 'out', text: `Type escape sequence to abort.` },
      { type: 'out', text: `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:` },
      { type: 'out', text: `!!!!!` },
      { type: 'out', text: `Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms` },
    ];
  }

  if (trimmed.startsWith('show interfaces ') && !trimmed.includes('status')) {
    const iface = trimmed.replace('show interfaces', '').trim() || 'Vlan1';
    return [
      { type: 'out', text: `${iface} is up, line protocol is up (connected)` },
      { type: 'out', text: `  Hardware is FastEthernet, address is 001a.2b3c.4d5e (bia 001a.2b3c.4d5e)` },
      { type: 'out', text: `  Internet address is 10.0.1.1/24` },
      { type: 'out', text: `  MTU 1500 bytes, BW 1000000 Kbit, DLY 10 usec,` },
      { type: 'out', text: `  reliability 255/255, txload 1/255, rxload 1/255` },
    ];
  }

  if (mockOutputs[cmd.trim()]) {
    return mockOutputs[cmd.trim()].map((line) => ({ type: 'out' as const, text: line }));
  }

  if (trimmed.startsWith('show') || trimmed.startsWith('write') || trimmed.startsWith('ping')) {
    return [{ type: 'err', text: `% Invalid input detected at '^' marker.` }];
  }

  return [{ type: 'out', text: `${cmd}: command not found. Type 'help' for available commands.` }];
}

export default function ConsolePage() {
  const { devices, fetchDevices } = useDevicesStore();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTab, setActiveTab] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [cmdHistory, setCmdHistory] = useState<Record<number, string[]>>({});
  const [historyIdx, setHistoryIdx] = useState<Record<number, number>>({});
  const termRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const tabIdRef = useRef(0);

  useEffect(() => { fetchDevices(); }, [fetchDevices]);

  useEffect(() => {
    if (termRef.current) {
      termRef.current.scrollTop = termRef.current.scrollHeight;
    }
  }, [tabs, activeTab]);

  const activeTabData = tabs.find((t) => t.id === activeTab);

  const sessionTime = useCallback((start: Date) => {
    const diff = Math.floor((Date.now() - start.getTime()) / 1000);
    const m = Math.floor(diff / 60).toString().padStart(2, '0');
    const s = (diff % 60).toString().padStart(2, '0');
    const h = Math.floor(diff / 3600).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }, []);

  const [, setTick] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, []);

  const uptimeRef = useRef({ days: 214, hours: 6 });

  const openSession = (device: Device) => {
    const existing = tabs.find((t) => t.device.id === device.id);
    if (existing) {
      setActiveTab(existing.id);
      return;
    }

    const id = tabIdRef.current++;
    const ip = device.ip_address || '0.0.0.0';
    const newTab: Tab = {
      id,
      device,
      sessionStart: new Date(),
      lines: [
        { type: 'sys', text: `Connecting to ${ip}:22 ...` },
        { type: 'sys', text: `Host key fingerprint: SHA256:${btoa(device.name).slice(0, 12)}... accepted (known host)` },
        { type: 'sys', text: `Authenticating as admin (public key) ...` },
        { type: 'sys', text: `Session established. Welcome to ${device.hostname || device.name}.\n` },
        { type: 'out', text: `${device.manufacturer || 'Network'} ${device.model || device.device_type}, Version 15.2(7)E — ${device.hostname || device.name} uptime is ${uptimeRef.current.days} days, ${uptimeRef.current.hours} hours` },
      ],
    };

    setTabs((prev) => [...prev, newTab]);
    setActiveTab(id);
    setCmdHistory((prev) => ({ ...prev, [id]: [] }));
    setHistoryIdx((prev) => ({ ...prev, [id]: -1 }));
  };

  const closeTab = (tabId: number) => {
    setTabs((prev) => prev.filter((t) => t.id !== tabId));
    setActiveTab((prev) => {
      if (prev !== tabId) return prev;
      const remaining = tabs.filter((t) => t.id !== tabId);
      return remaining.length > 0 ? remaining[remaining.length - 1].id : null;
    });
  };

  const executeCommand = (cmd: string) => {
    if (!activeTab || !cmd.trim()) return;

    const output = getSimulatedOutput(cmd);

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab) return tab;

        if (output.length === 1 && output[0].text === '__CLEAR__') {
          return { ...tab, lines: [] };
        }

        const newLines: TerminalLine[] = [
          ...tab.lines,
          { type: 'prompt', text: `${tab.device.hostname || tab.device.name}#`, cmd: ` ${cmd}` },
          ...output.map((o) => ({ type: o.type, text: o.text })),
        ];

        if (cmd.trim().toLowerCase() === 'exit') {
          newLines.push({ type: 'sys', text: '\nSession closed.' });
        }

        return { ...tab, lines: newLines };
      })
    );

    setCmdHistory((prev) => ({
      ...prev,
      [activeTab]: [...(prev[activeTab] || []), cmd],
    }));
    setHistoryIdx((prev) => ({ ...prev, [activeTab]: -1 }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!activeTab) return;
    const history = cmdHistory[activeTab] || [];
    const idx = historyIdx[activeTab] ?? -1;

    if (e.key === 'Enter') {
      executeCommand(inputValue);
      setInputValue('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const newIdx = idx < history.length - 1 ? idx + 1 : idx;
        setHistoryIdx((prev) => ({ ...prev, [activeTab]: newIdx }));
        setInputValue(history[history.length - 1 - newIdx] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (idx > 0) {
        const newIdx = idx - 1;
        setHistoryIdx((prev) => ({ ...prev, [activeTab]: newIdx }));
        setInputValue(history[history.length - 1 - newIdx] || '');
      } else {
        setHistoryIdx((prev) => ({ ...prev, [activeTab]: -1 }));
        setInputValue('');
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setTabs((prev) =>
        prev.map((tab) => (tab.id === activeTab ? { ...tab, lines: [] } : tab))
      );
    }
  };

  const groupedDevices: Record<string, Device[]> = {};
  devices.forEach((d) => {
    const group = getDeviceTypeGroup(d.device_type);
    if (!groupedDevices[group]) groupedDevices[group] = [];
    groupedDevices[group].push(d);
  });

  const groupOrder = ['Core', 'Access', 'Edge'];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', height: 'calc(100vh - 56px)', margin: '-24px', background: 'var(--bg-primary)' }}>
      {/* Device Sidebar */}
      <div style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '18px 16px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 600, fontSize: 13, letterSpacing: '0.08em', color: 'var(--accent-cyan, var(--accent-blue))', textTransform: 'uppercase' }}>
            NetConsole
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            SSH access · {devices.length} devices
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 8px' }}>
          {groupOrder.map((group) => {
            const groupDevices = groupedDevices[group];
            if (!groupDevices || groupDevices.length === 0) return null;
            return (
              <div key={group}>
                <div style={{ fontSize: 10, letterSpacing: '0.12em', color: 'var(--text-muted)', textTransform: 'uppercase', padding: '8px 8px 6px' }}>
                  {group}
                </div>
                {groupDevices.map((device) => {
                  const isActive = tabs.some((t) => t.device.id === device.id);
                  const dotClass = device.status === 'active' ? 'up' : device.status === 'inactive' ? 'idle' : 'down';
                  return (
                    <div
                      key={device.id}
                      onClick={() => openSession(device)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '9px 10px',
                        borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: 13,
                        color: 'var(--text-primary)',
                        background: isActive ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                        boxShadow: isActive ? 'inset 2px 0 0 var(--accent-blue)' : 'none',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          flexShrink: 0,
                          background: dotClass === 'up' ? 'var(--accent-green, #22c55e)' : dotClass === 'idle' ? 'var(--text-muted)' : 'var(--accent-red, #ef4444)',
                          boxShadow: dotClass === 'up' ? '0 0 6px var(--accent-green, #22c55e)' : 'none',
                        }}
                      />
                      <span style={{ fontWeight: 500 }}>{device.hostname || device.name}</span>
                      <span style={{ fontFamily: 'monospace', fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                        {getDeviceIpShort(device.ip_address)}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
          {devices.length === 0 && (
            <div style={{ padding: '20px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
              No devices found. Add devices in Device Management first.
            </div>
          )}
        </div>

        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-color)', fontSize: 11, color: 'var(--text-muted)' }}>
          Credentials stored server-side.<br />Sessions logged for audit.
        </div>
      </div>

      {/* Main Area */}
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Tab Bar */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)', padding: '0 8px', height: 42, gap: 4 }}>
          {tabs.map((tab) => {
            const dotColor = tab.device.status === 'active' ? 'var(--accent-green, #22c55e)' : 'var(--text-muted)';
            return (
              <div
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                  height: 32,
                  borderRadius: '6px 6px 0 0',
                  fontFamily: 'monospace',
                  fontSize: 12,
                  color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                  background: activeTab === tab.id ? 'var(--bg-primary)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: dotColor }} />
                {tab.device.hostname || tab.device.name}
                <span
                  onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
                  style={{ color: 'var(--text-muted)', fontSize: 14, marginLeft: 4, cursor: 'pointer' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-red, #ef4444)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  ×
                </span>
              </div>
            );
          })}
          {devices.length > 0 && (
            <div
              onClick={() => {
                const unconnected = devices.find((d) => !tabs.some((t) => t.device.id === d.id));
                if (unconnected) openSession(unconnected);
              }}
              style={{ color: 'var(--text-muted)', fontSize: 16, padding: '0 10px', cursor: 'pointer' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              +
            </div>
          )}
        </div>

        {/* Status Bar */}
        {activeTabData && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 18px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>
            <div>
              <span style={{ color: 'var(--accent-cyan, var(--accent-blue))' }}>admin@{activeTabData.device.hostname || activeTabData.device.name}</span>
              {' · '}{activeTabData.device.ip_address} · port 22
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <span style={{ padding: '2px 8px', borderRadius: 4, background: 'rgba(77, 216, 196, 0.12)', color: 'var(--accent-cyan, var(--accent-blue))', fontSize: 10, letterSpacing: '0.04em' }}>
                ENCRYPTED · AES-256
              </span>
              <span>session {sessionTime(activeTabData.sessionStart)}</span>
            </div>
          </div>
        )}

        {/* Terminal */}
        {activeTabData ? (
          <>
            <div
              ref={termRef}
              style={{ flex: 1, background: 'var(--bg-primary)', padding: '18px 22px', overflowY: 'auto', cursor: 'text' }}
              onClick={() => inputRef.current?.focus()}
            >
              <div style={{ fontFamily: 'monospace', fontSize: 13, lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                {activeTabData.lines.map((line, i) => {
                  if (line.type === 'sys') {
                    return <div key={i} style={{ color: 'var(--text-muted)' }}>{line.text}</div>;
                  }
                  if (line.type === 'err') {
                    return <div key={i} style={{ color: 'var(--accent-red, #ef4444)' }}>{line.text}</div>;
                  }
                  if (line.type === 'warn') {
                    return <div key={i} style={{ color: 'var(--accent-yellow, #eab308)' }}>{line.text}</div>;
                  }
                  if (line.type === 'prompt') {
                    return (
                      <div key={i}>
                        <span style={{ color: 'var(--accent-cyan, var(--accent-blue))' }}>{line.text}</span>
                        <span style={{ color: 'var(--text-primary)' }}>{line.cmd}</span>
                      </div>
                    );
                  }
                  return <div key={i} style={{ color: 'var(--text-primary)' }}>{line.text}</div>;
                })}

                {/* Active Input Line */}
                <div style={{ display: 'flex', alignItems: 'center', marginTop: 2 }}>
                  <span style={{ color: 'var(--accent-cyan, var(--accent-blue))' }}>{activeTabData.device.hostname || activeTabData.device.name}#</span>
                  <span> </span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    style={{
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      color: 'var(--text-primary)',
                      fontFamily: 'monospace',
                      fontSize: 13,
                      flex: 1,
                      caretColor: 'var(--accent-cyan, var(--accent-blue))',
                    }}
                    spellCheck={false}
                    autoComplete="off"
                  />
                  <span style={{ display: 'inline-block', width: 7, height: 15, background: 'var(--accent-cyan, var(--accent-blue))', verticalAlign: 'middle', marginLeft: 2, animation: 'blink 1s steps(1) infinite' }} />
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.2 }}>{'>'}_</div>
              <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 8 }}>Network Console</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Select a device from the sidebar to start a session</div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes blink {
          50% { opacity: 0; }
        }
        input::placeholder {
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}
