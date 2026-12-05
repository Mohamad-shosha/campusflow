import { FC, useState, useEffect, useCallback } from 'react';
import {
  Shield,
  Car,
  DollarSign,
  DoorOpen,
  Users,
  FileText,
  RefreshCw,
  Wrench,
  CheckCircle,
  AlertTriangle,
  Search,
  Lock,
  Unlock,
  Save,
  Check,
  Camera,
  Plus,
  Edit3,
  X,
  Bus,
} from 'lucide-react';
import { adminApi } from '../api/adminApi';
import type { GateEventResponse } from '../../parking/types/parking';
import type { ShuttleBus, TransitRoute } from '../../transit/types/transit';
import type {
  AdminSpot,
  AdminTariff,
  AdminRoom,
  AdminUser,
  AdminAuditLog,
  AdminSpotStatus,
  AdminSpotType,
  CreateRoomRequest,
  UpdateRoomRequest,
  CreateTransitRouteRequest,
} from '../types/admin';
import { useDialog } from '@/shared/hooks/useDialog';

export interface AdminDashboardProps {
  isAr?: boolean;
  onRefreshAll?: () => void;
}

type AdminSubTab = 'spots' | 'tariffs' | 'rooms' | 'transit' | 'users' | 'gate' | 'audit';

interface RoomFormState {
  roomCode: string;
  nameAr: string;
  nameEn: string;
  buildingAr: string;
  buildingEn: string;
  capacityAr: string;
  capacityEn: string;
  typeBadgeAr: string;
  typeBadgeEn: string;
  availableFromAr: string;
  availableFromEn: string;
  specsArText: string;
  specsEnText: string;
  status: 'AVAILABLE' | 'IN_USE' | 'RESERVED' | 'MAINTENANCE';
  displayOrder: number;
}

const EMPTY_ROOM_FORM: RoomFormState = {
  roomCode: '',
  nameAr: '',
  nameEn: '',
  buildingAr: 'مبنى كلية الحاسب',
  buildingEn: 'College of Computing',
  capacityAr: '8 أشخاص',
  capacityEn: '8 Seats',
  typeBadgeAr: 'قاعة دراسة ذكية',
  typeBadgeEn: 'Smart Study Pod',
  availableFromAr: 'متاحة الآن',
  availableFromEn: 'Available now',
  specsArText: 'شاشة عرض تفاعلية | سبورة زجاجية',
  specsEnText: 'Smart Display | Glass Whiteboard',
  status: 'AVAILABLE',
  displayOrder: 11,
};

export const AdminDashboard: FC<AdminDashboardProps> = ({ isAr = true, onRefreshAll }) => {
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>('spots');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Data states
  const [spots, setSpots] = useState<AdminSpot[]>([]);
  const [tariffs, setTariffs] = useState<AdminTariff[]>([]);
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [gateEvents, setGateEvents] = useState<GateEventResponse[]>([]);
  const [gateFilter, setGateFilter] = useState<'ALL' | 'GRANTED' | 'DENIED'>('ALL');
  const [transitRoutes, setTransitRoutes] = useState<TransitRoute[]>([]);
  const [transitShuttles, setTransitShuttles] = useState<ShuttleBus[]>([]);
  const [editingShuttleMap, setEditingShuttleMap] = useState<
    Record<
      string,
      {
        status: ShuttleBus['status'];
        occupiedSeats: number;
        batteryPercentage: number;
        nextStopEtaMins: number;
      }
    >
  >({});
  const [routeModalOpen, setRouteModalOpen] = useState<boolean>(false);
  const [isSavingRoute, setIsSavingRoute] = useState<boolean>(false);
  const [routeForm, setRouteForm] = useState<CreateTransitRouteRequest>({
    routeCode: '',
    nameAr: '',
    nameEn: '',
    colorHex: '#0ea5e9',
    operatingHoursAr: '07:30 ص - 05:30 م',
    operatingHoursEn: '07:30 AM - 05:30 PM',
    frequencyMinutes: 10,
    status: 'ACTIVE',
    displayOrder: 10,
  });

  // Room Create / Edit modal state
  const [roomModalOpen, setRoomModalOpen] = useState<boolean>(false);
  const routeDialog = useDialog(
    isAr ? 'إضافة مسار نقل' : 'Add transit route',
    () => setRouteModalOpen(false),
    routeModalOpen
  );
  const roomDialog = useDialog(
    isAr ? 'بيانات القاعة' : 'Room details',
    () => setRoomModalOpen(false),
    roomModalOpen
  );
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomForm, setRoomForm] = useState<RoomFormState>(EMPTY_ROOM_FORM);
  const [isSavingRoom, setIsSavingRoom] = useState<boolean>(false);

  // Search & Filter states
  const [userSearch, setUserSearch] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');
  const [auditFilter, setAuditFilter] = useState<string>('ALL');

  // Tariff editing states (hourlyRate, dailyCap, flexCashbackRate)
  const [editingTariff, setEditingTariff] = useState<{
    [key: string]: { hourly: number; daily: number; cashback: number };
  }>({});

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedbackMessage({ type, text });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      if (activeSubTab === 'spots') {
        const data = await adminApi.getSpots();
        setSpots(data);
      } else if (activeSubTab === 'tariffs') {
        const data = await adminApi.getTariffs();
        setTariffs(data);
        const map: { [key: string]: { hourly: number; daily: number; cashback: number } } = {};
        data.forEach(t => {
          map[t.userType] = {
            hourly: Number(t.hourlyRate ?? 0),
            daily: Number(t.dailyCap ?? t.dailyRate ?? 0),
            cashback: Number(t.flexCashbackRate ?? t.semesterRate ?? 0),
          };
        });
        setEditingTariff(map);
      } else if (activeSubTab === 'rooms') {
        const data = await adminApi.getRooms();
        setRooms(data);
      } else if (activeSubTab === 'transit') {
        const [routesData, shuttlesData] = await Promise.all([
          adminApi.getTransitRoutes(),
          adminApi.getTransitShuttles(),
        ]);
        setTransitRoutes(routesData);
        setTransitShuttles(shuttlesData);
        const sMap: Record<
          string,
          {
            status: ShuttleBus['status'];
            occupiedSeats: number;
            batteryPercentage: number;
            nextStopEtaMins: number;
          }
        > = {};
        shuttlesData.forEach(b => {
          sMap[b.id] = {
            status: b.status,
            occupiedSeats: b.occupiedSeats,
            batteryPercentage: b.batteryPercentage,
            nextStopEtaMins: b.nextStopEtaMins,
          };
        });
        setEditingShuttleMap(sMap);
      } else if (activeSubTab === 'users') {
        const data = await adminApi.getUsers();
        setUsers(data);
      } else if (activeSubTab === 'gate') {
        const res = await adminApi.getGateEvents({
          page: 0,
          size: 30,
          ...(gateFilter !== 'ALL' ? { decision: gateFilter } : {}),
        });
        setGateEvents(res.content);
      } else if (activeSubTab === 'audit') {
        const data = await adminApi.getAuditLogs();
        setAuditLogs(data);
      }
    } catch {
      showFeedback(
        'error',
        isAr ? 'فشل تحميل بيانات الإدارة من الخادم' : 'Failed to fetch admin data from server'
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeSubTab, gateFilter, isAr]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- Handlers: Spots ---
  const handleToggleSpotStatus = async (spot: AdminSpot) => {
    const newStatus: AdminSpotStatus = spot.status === 'MAINTENANCE' ? 'AVAILABLE' : 'MAINTENANCE';
    try {
      const updated = await adminApi.updateSpotStatus(spot.id, {
        status: newStatus,
        reason:
          newStatus === 'MAINTENANCE'
            ? 'Routine admin maintenance inspection'
            : 'Maintenance completed',
      });
      setSpots(prev => prev.map(s => (s.id === spot.id ? updated : s)));
      showFeedback(
        'success',
        isAr
          ? `تم تحديث الموقف #${spot.bayNumber} إلى ${newStatus === 'MAINTENANCE' ? 'صيانة' : 'متاح'}`
          : `Spot #${spot.bayNumber} status set to ${newStatus}`
      );
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل تعديل حالة الموقف' : 'Failed to update spot status');
    }
  };

  const handleChangeSpotType = async (spot: AdminSpot, newType: AdminSpotType) => {
    try {
      const updated = await adminApi.updateSpotType(spot.id, {
        spotType: newType,
        reason: `Reclassified to ${newType}`,
      });
      setSpots(prev => prev.map(s => (s.id === spot.id ? updated : s)));
      showFeedback(
        'success',
        isAr
          ? `تم تعديل نوع الموقف #${spot.bayNumber} بنجاح`
          : `Spot #${spot.bayNumber} type updated`
      );
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل تعديل نوع الموقف' : 'Failed to update spot type');
    }
  };

  // --- Handlers: Tariffs ---
  const handleSaveTariff = async (userType: string) => {
    const values = editingTariff[userType];
    if (!values) return;
    try {
      const updated = await adminApi.updateTariff(userType, {
        hourlyRate: values.hourly,
        dailyCap: values.daily,
        flexCashbackRate: values.cashback,
      });
      setTariffs(prev => prev.map(t => (t.userType === userType ? updated : t)));
      showFeedback(
        'success',
        isAr ? `تم حفظ تسعيرة فئة ${userType} بنجاح` : `Tariff for ${userType} updated successfully`
      );
    } catch {
      showFeedback('error', isAr ? 'فشل حفظ التسعيرة' : 'Failed to save tariff');
    }
  };

  // --- Handlers: Rooms ---
  const openCreateRoomModal = () => {
    setEditingRoomId(null);
    setRoomForm({
      ...EMPTY_ROOM_FORM,
      displayOrder: rooms.length + 1,
    });
    setRoomModalOpen(true);
  };

  const openEditRoomModal = (room: AdminRoom) => {
    setEditingRoomId(room.id);
    setRoomForm({
      roomCode: room.roomCode,
      nameAr: room.nameAr,
      nameEn: room.nameEn,
      buildingAr: room.buildingAr || 'مبنى كلية الحاسب',
      buildingEn: room.buildingEn || 'College of Computing',
      capacityAr: room.capacityAr || (room.capacity ? `${room.capacity} مقاعد` : '8 seats'),
      capacityEn: room.capacityEn || (room.capacity ? `${room.capacity} Seats` : '8 Seats'),
      typeBadgeAr: room.typeBadgeAr || 'قاعة ذكية',
      typeBadgeEn: room.typeBadgeEn || 'Smart Room',
      availableFromAr: room.availableFromAr || 'متاحة الآن',
      availableFromEn: room.availableFromEn || 'Available now',
      specsArText: (room.specsAr || []).join(' | '),
      specsEnText: (room.specsEn || []).join(' | '),
      status: (room.status as RoomFormState['status']) || 'AVAILABLE',
      displayOrder: room.displayOrder ?? 1,
    });
    setRoomModalOpen(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingRoom(true);
    const specsAr = roomForm.specsArText
      .split('|')
      .map(s => s.trim())
      .filter(Boolean);
    const specsEn = roomForm.specsEnText
      .split('|')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      if (editingRoomId) {
        const payload: UpdateRoomRequest = {
          nameAr: roomForm.nameAr,
          nameEn: roomForm.nameEn,
          buildingAr: roomForm.buildingAr,
          buildingEn: roomForm.buildingEn,
          capacityAr: roomForm.capacityAr,
          capacityEn: roomForm.capacityEn,
          typeBadgeAr: roomForm.typeBadgeAr,
          typeBadgeEn: roomForm.typeBadgeEn,
          availableFromAr: roomForm.availableFromAr,
          availableFromEn: roomForm.availableFromEn,
          specsAr,
          specsEn,
          status: roomForm.status,
          displayOrder: roomForm.displayOrder,
        };
        const updated = await adminApi.updateRoom(editingRoomId, payload);
        setRooms(prev => prev.map(r => (r.id === editingRoomId ? updated : r)));
        showFeedback(
          'success',
          isAr ? `تم تحديث القاعة ${updated.roomCode} بنجاح` : `Room ${updated.roomCode} updated`
        );
      } else {
        const payload: CreateRoomRequest = {
          roomCode: roomForm.roomCode,
          nameAr: roomForm.nameAr,
          nameEn: roomForm.nameEn,
          buildingAr: roomForm.buildingAr,
          buildingEn: roomForm.buildingEn,
          capacityAr: roomForm.capacityAr,
          capacityEn: roomForm.capacityEn,
          typeBadgeAr: roomForm.typeBadgeAr,
          typeBadgeEn: roomForm.typeBadgeEn,
          availableFromAr: roomForm.availableFromAr,
          availableFromEn: roomForm.availableFromEn,
          specsAr,
          specsEn,
          status: roomForm.status,
          displayOrder: roomForm.displayOrder,
        };
        const created = await adminApi.createRoom(payload);
        setRooms(prev => [...prev, created]);
        showFeedback(
          'success',
          isAr ? `تمت إضافة القاعة ${created.roomCode} بنجاح` : `Room ${created.roomCode} created`
        );
      }
      setRoomModalOpen(false);
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل حفظ بيانات القاعة' : 'Failed to save study room');
    } finally {
      setIsSavingRoom(false);
    }
  };
  const handleToggleRoomStatus = async (room: AdminRoom) => {
    const newStatus = room.status === 'MAINTENANCE' ? 'AVAILABLE' : 'MAINTENANCE';
    try {
      const updated = await adminApi.updateRoomStatus(room.id, {
        status: newStatus,
        reason:
          newStatus === 'MAINTENANCE'
            ? 'Scheduled sanitization / maintenance'
            : 'Room restored to active',
      });
      setRooms(prev => prev.map(r => (r.id === room.id ? updated : r)));
      showFeedback(
        'success',
        isAr
          ? `تم تحديث الغرفة ${room.roomCode} إلى ${newStatus === 'MAINTENANCE' ? 'صيانة' : 'نشطة'}`
          : `Room ${room.roomCode} updated to ${newStatus}`
      );
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل تعديل حالة الغرفة' : 'Failed to update room status');
    }
  };

  // --- Handlers: Users ---
  const handleToggleUserStatus = async (user: AdminUser) => {
    const newStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const updated = await adminApi.updateUserStatus(user.id, {
        status: newStatus,
        reason:
          newStatus === 'SUSPENDED'
            ? 'Administrative suspension'
            : 'Account reactivated by campus admin',
      });
      setUsers(prev => prev.map(u => (u.id === user.id ? updated : u)));
      showFeedback(
        'success',
        isAr
          ? `تم ${newStatus === 'SUSPENDED' ? 'تجميد' : 'تفعيل'} حساب ${user.fullNameAr}`
          : `Account for ${user.fullNameEn} is now ${newStatus}`
      );
    } catch {
      showFeedback('error', isAr ? 'فشل تحديث حالة المستخدم' : 'Failed to update user status');
    }
  };

  // --- Handlers: Transit ---
  const handleUpdateRouteStatus = async (
    route: TransitRoute,
    newStatus: TransitRoute['status']
  ) => {
    try {
      const updated = await adminApi.updateTransitRouteStatus(route.id, {
        status: newStatus,
        reason: `Admin status change to ${newStatus}`,
      });
      setTransitRoutes(prev => prev.map(r => (r.id === route.id ? updated : r)));
      showFeedback(
        'success',
        isAr
          ? `تم تحديث المسار ${route.routeCode} إلى ${newStatus}`
          : `Route ${route.routeCode} updated to ${newStatus}`
      );
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل تحديث حالة المسار' : 'Failed to update route status');
    }
  };

  const handleSaveShuttle = async (shuttle: ShuttleBus) => {
    const draft = editingShuttleMap[shuttle.id];
    if (!draft) return;
    try {
      const updated = await adminApi.updateShuttleBus(shuttle.id, {
        status: draft.status,
        occupiedSeats: draft.occupiedSeats,
        batteryPercentage: draft.batteryPercentage,
        nextStopEtaMins: draft.nextStopEtaMins,
        reason: 'Admin transit console update',
      });
      setTransitShuttles(prev => prev.map(b => (b.id === shuttle.id ? updated : b)));
      showFeedback(
        'success',
        isAr
          ? `تم تحديث الحافلة ${shuttle.busNumber}`
          : `Shuttle ${shuttle.busNumber} updated successfully`
      );
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل تحديث الحافلة' : 'Failed to update shuttle bus');
    }
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingRoute(true);
    try {
      const created = await adminApi.createTransitRoute(routeForm);
      setTransitRoutes(prev => [...prev, created]);
      setRouteModalOpen(false);
      setRouteForm({
        routeCode: '',
        nameAr: '',
        nameEn: '',
        colorHex: '#0ea5e9',
        operatingHoursAr: '07:30 ص - 05:30 م',
        operatingHoursEn: '07:30 AM - 05:30 PM',
        frequencyMinutes: 10,
        status: 'ACTIVE',
        displayOrder: transitRoutes.length + 1,
      });
      showFeedback(
        'success',
        isAr ? `تمت إضافة المسار ${created.routeCode}` : `Route ${created.routeCode} created`
      );
      if (onRefreshAll) onRefreshAll();
    } catch {
      showFeedback('error', isAr ? 'فشل إنشاء المسار الجديد' : 'Failed to create transit route');
    } finally {
      setIsSavingRoute(false);
    }
  };

  // Filters for Users
  const filteredUsers = users.filter(u => {
    const matchSearch =
      userSearch === '' ||
      u.fullNameAr.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.fullNameEn.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.universityNumber && u.universityNumber.includes(userSearch));
    const matchRole = userRoleFilter === 'ALL' || u.roles.includes(userRoleFilter);
    return matchSearch && matchRole;
  });

  // Filters for Audit
  const filteredAuditLogs = auditLogs.filter(log => {
    if (auditFilter === 'ALL') return true;
    return log.entityType === auditFilter || log.action.includes(auditFilter);
  });

  return (
    <div
      className="admin-dashboard-container glass-panel"
      style={{ padding: '1.75rem', marginTop: '1rem' }}
      data-testid="admin-panel-content"
    >
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          paddingBottom: '1.25rem',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '10px',
              background: 'rgba(17, 110, 99, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-text)',
            }}
          >
            <Shield size={26} />
          </div>
          <div>
            <h2
              style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}
            >
              {isAr
                ? 'لوحة الحوكمة والتحكم الإداري المركزي'
                : 'Campus Governance & Admin Control Center'}
            </h2>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}
            >
              <span
                className="badge badge-primary"
                style={{ fontSize: '0.75rem', fontWeight: 700 }}
              >
                CAMPUS_ADMIN
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {isAr ? 'جامعة فهد بن سلطان (FBSU)' : 'Fahad Bin Sultan University'}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={loadData}
          disabled={isLoading}
          className="btn btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
          title={isAr ? 'تحديث البيانات' : 'Refresh Data'}
        >
          <RefreshCw size={16} className={isLoading ? 'spin-animation' : ''} />
          <span>{isAr ? 'تحديث البيانات' : 'Refresh'}</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            background:
              feedbackMessage.type === 'success'
                ? 'rgba(22, 101, 52, 0.15)'
                : 'rgba(153, 27, 27, 0.15)',
            border: `1px solid ${feedbackMessage.type === 'success' ? '#86efac' : '#fca5a5'}`,
            color: feedbackMessage.type === 'success' ? '#166534' : '#991b1b',
          }}
          data-testid="admin-feedback-banner"
        >
          {feedbackMessage.type === 'success' ? (
            <CheckCircle size={18} />
          ) : (
            <AlertTriangle size={18} />
          )}
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '1.5rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <button
          onClick={() => setActiveSubTab('spots')}
          className={`btn ${activeSubTab === 'spots' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-spots"
        >
          <Car size={16} />
          <span>{isAr ? 'المواقف (30)' : 'Spots (30)'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('tariffs')}
          className={`btn ${activeSubTab === 'tariffs' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-tariffs"
        >
          <DollarSign size={16} />
          <span>{isAr ? 'التسعيرات' : 'Tariffs'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rooms')}
          className={`btn ${activeSubTab === 'rooms' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-rooms"
        >
          <DoorOpen size={16} />
          <span>{isAr ? 'الغرف والبودات' : 'Rooms & Pods'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('transit')}
          className={`btn ${activeSubTab === 'transit' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-transit"
        >
          <Bus size={16} />
          <span>{isAr ? 'النقل والحافلات' : 'Transit & Shuttles'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('users')}
          className={`btn ${activeSubTab === 'users' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-users"
        >
          <Users size={16} />
          <span>{isAr ? 'المستخدمين' : 'Users'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('gate')}
          className={`btn ${activeSubTab === 'gate' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-gate"
        >
          <Camera size={16} />
          <span>{isAr ? 'سجل البوابات (ALPR)' : 'Gate Log'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('audit')}
          className={`btn ${activeSubTab === 'audit' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          data-testid="admin-tab-audit"
        >
          <FileText size={16} />
          <span>{isAr ? 'سجل التدقيق (Audit Log)' : 'Audit Trail'}</span>
        </button>
      </div>

      {/* --- TAB 1: SPOTS MANAGEMENT --- */}
      {activeSubTab === 'spots' && (
        <div data-testid="admin-spots-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>
              {isAr ? 'إدارة حالات وتصنيفات مواقف السيارات' : 'Manage Parking Bays & Status'}
            </h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {isAr ? `إجمالي المواقف: ${spots.length}` : `Total spots: ${spots.length}`}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table
              className="admin-table"
              style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-color)',
                    textAlign: isAr ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'رقم الموقف' : 'Bay #'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'القطاع' : 'Zone'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'نوع الموقف' : 'Spot Type'}</th>
                  <th style={{ padding: '0.75rem' }}>
                    {isAr ? 'الحالة الحالية' : 'Current Status'}
                  </th>
                  <th style={{ padding: '0.75rem' }}>
                    {isAr ? 'الشاغل الحالي' : 'Occupant / Plate'}
                  </th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>
                    {isAr ? 'الإجراءات الإدارية' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {spots.map(spot => (
                  <tr
                    key={spot.id}
                    style={{
                      borderBottom: '1px solid var(--border-color)',
                      background:
                        spot.status === 'MAINTENANCE' ? 'rgba(217, 119, 6, 0.08)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '0.75rem', fontWeight: 800 }}>
                      #{String(spot.bayNumber).padStart(2, '0')}
                    </td>
                    <td style={{ padding: '0.75rem' }}>{spot.zoneCode || 'A'}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <select
                        value={spot.spotType}
                        onChange={e => handleChangeSpotType(spot, e.target.value as AdminSpotType)}
                        className="form-control"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                        aria-label={`Spot type for #${spot.bayNumber}`}
                      >
                        <option value="STANDARD">{isAr ? 'عادي (Standard)' : 'Standard'}</option>
                        <option value="FACULTY">{isAr ? 'دكاترة (Faculty)' : 'Faculty'}</option>
                        <option value="EV_CHARGING">
                          {isAr ? 'شحن كهربائي (EV)' : 'EV Charging'}
                        </option>
                        <option value="ACCESSIBLE">
                          {isAr ? 'ذوي همم (Accessible)' : 'Accessible'}
                        </option>
                      </select>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span
                        className={`badge ${
                          spot.status === 'AVAILABLE'
                            ? 'badge-success'
                            : spot.status === 'OCCUPIED'
                              ? 'badge-danger'
                              : spot.status === 'RESERVED'
                                ? 'badge-primary'
                                : 'badge-warning'
                        }`}
                      >
                        {spot.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>
                      {(isAr ? spot.occupantNameAr : spot.occupantNameEn) ||
                        spot.occupantName ||
                        (spot.plateLettersAr && spot.plateDigits
                          ? `${spot.plateLettersAr} ${spot.plateDigits}`
                          : null) ||
                        spot.currentVehiclePlate ||
                        (isAr ? '— فارغ —' : '— Empty —')}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <button
                        onClick={() => handleToggleSpotStatus(spot)}
                        className={`btn btn-sm ${spot.status === 'MAINTENANCE' ? 'btn-success' : 'btn-secondary'}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        title={spot.status === 'MAINTENANCE' ? 'إعادة للخدمة' : 'تحويل لصيانة'}
                      >
                        {spot.status === 'MAINTENANCE' ? (
                          <>
                            <Check size={14} />
                            <span>{isAr ? 'إعادة للخدمة' : 'Restore'}</span>
                          </>
                        ) : (
                          <>
                            <Wrench size={14} />
                            <span>{isAr ? 'صيانة' : 'Maintenance'}</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 2: TARIFFS MANAGEMENT --- */}
      {activeSubTab === 'tariffs' && (
        <div data-testid="admin-tariffs-panel">
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: 'var(--text-main)' }}>
            {isAr
              ? `إدارة وتعديل تسعيرات المواقف حسب فئة المستخدم (${tariffs.length || 4} فئات)`
              : `Manage Parking Tariffs by User Role (${tariffs.length || 4} categories)`}
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {(tariffs.length > 0
              ? tariffs.map(t => t.userType)
              : ['STUDENT', 'FACULTY', 'STAFF', 'VISITOR']
            ).map(role => {
              const currentVals = editingTariff[role] || {
                hourly: 2.0,
                daily: 15.0,
                cashback: 5.75,
              };
              return (
                <div
                  key={role}
                  className="glass-panel"
                  style={{
                    padding: '1.25rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    background: 'var(--surface-soft)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem',
                    }}
                  >
                    <span
                      style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent-text)' }}
                    >
                      {role}
                    </span>
                    <span className="badge badge-secondary">
                      {isAr ? 'تسعيرة رسمية' : 'Official'}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      marginBottom: '1.25rem',
                    }}
                  >
                    <div>
                      <label
                        htmlFor={`admin-tariff-${role}-hourly-rate-sar`}
                        style={{
                          display: 'block',
                          fontSize: '0.8rem',
                          color: 'var(--text-muted)',
                          marginBottom: '0.2rem',
                        }}
                      >
                        {isAr ? 'السعر بالساعة (ر.س):' : 'Hourly Rate (SAR):'}
                      </label>
                      <input
                        id={`admin-tariff-${role}-hourly-rate-sar`}
                        type="number"
                        step="0.5"
                        value={currentVals.hourly}
                        onChange={e =>
                          setEditingTariff(prev => ({
                            ...prev,
                            [role]: { ...currentVals, hourly: parseFloat(e.target.value) || 0 },
                          }))
                        }
                        className="form-control"
                        style={{ padding: '0.4rem 0.6rem' }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`admin-tariff-${role}-daily-cap-sar`}
                        style={{
                          display: 'block',
                          fontSize: '0.8rem',
                          color: 'var(--text-muted)',
                          marginBottom: '0.2rem',
                        }}
                      >
                        {isAr ? 'الحد اليومي الأقصى (ر.س):' : 'Daily Cap (SAR):'}
                      </label>
                      <input
                        id={`admin-tariff-${role}-daily-cap-sar`}
                        type="number"
                        step="1"
                        value={currentVals.daily}
                        onChange={e =>
                          setEditingTariff(prev => ({
                            ...prev,
                            [role]: { ...currentVals, daily: parseFloat(e.target.value) || 0 },
                          }))
                        }
                        className="form-control"
                        style={{ padding: '0.4rem 0.6rem' }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`admin-tariff-${role}-flex-cashback-rate-sar`}
                        style={{
                          display: 'block',
                          fontSize: '0.8rem',
                          color: 'var(--text-muted)',
                          marginBottom: '0.2rem',
                        }}
                      >
                        {isAr ? 'مكافأة التبادل الذكي (ر.س):' : 'Flex Cashback Rate (SAR):'}
                      </label>
                      <input
                        id={`admin-tariff-${role}-flex-cashback-rate-sar`}
                        type="number"
                        step="0.25"
                        value={currentVals.cashback}
                        onChange={e =>
                          setEditingTariff(prev => ({
                            ...prev,
                            [role]: { ...currentVals, cashback: parseFloat(e.target.value) || 0 },
                          }))
                        }
                        className="form-control"
                        style={{ padding: '0.4rem 0.6rem' }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleSaveTariff(role)}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <Save size={16} />
                    <span>{isAr ? 'حفظ التسعيرة' : 'Save Tariff'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- TAB 3: ROOMS MANAGEMENT --- */}
      {activeSubTab === 'rooms' && (
        <div data-testid="admin-rooms-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>
                {isAr ? 'إدارة غرف الدراسة والبودات التفاعلية' : 'Study Rooms & Labs Inventory'}
              </h3>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {isAr ? `إجمالي الغرف: ${rooms.length}` : `Total rooms: ${rooms.length}`}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreateRoomModal}
              data-testid="admin-create-room-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Plus size={16} />
              <span>{isAr ? 'إضافة قاعة / معمل' : 'Add Room / Lab'}</span>
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table
              className="admin-table"
              style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-color)',
                    textAlign: isAr ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'كود الغرفة' : 'Room Code'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الاسم' : 'Room Name'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الموقع' : 'Building'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'السعة' : 'Capacity'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'التجهيزات' : 'Specs'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الحالة' : 'Status'}</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>
                    {isAr ? 'الإجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rooms.map(room => {
                  const capacityLabel =
                    (isAr ? room.capacityAr : room.capacityEn) ||
                    (room.capacity ? `${room.capacity} ${isAr ? 'مقاعد' : 'Seats'}` : '—');
                  const buildingLabel =
                    (isAr ? room.buildingAr : room.buildingEn) ||
                    (room.floorNumber ? `${isAr ? 'الدور' : 'Floor'} ${room.floorNumber}` : '—');
                  const specsList = (isAr ? room.specsAr : room.specsEn) ?? [];
                  return (
                    <tr
                      key={room.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                        background:
                          room.status === 'MAINTENANCE' ? 'rgba(217, 119, 6, 0.08)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '0.75rem', fontWeight: 800 }}>{room.roomCode}</td>
                      <td style={{ padding: '0.75rem' }}>{isAr ? room.nameAr : room.nameEn}</td>
                      <td style={{ padding: '0.75rem', fontSize: '0.82rem' }}>{buildingLabel}</td>
                      <td style={{ padding: '0.75rem' }}>{capacityLabel}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          {specsList.slice(0, 2).map((spec, idx) => (
                            <span
                              key={idx}
                              className="badge badge-secondary"
                              style={{ fontSize: '0.72rem' }}
                            >
                              {spec.length > 26 ? `${spec.slice(0, 26)}…` : spec}
                            </span>
                          ))}
                          {specsList.length === 0 && room.hasProjector && (
                            <span className="badge badge-secondary">
                              {isAr ? 'شاشة' : 'Screen'}
                            </span>
                          )}
                          {specsList.length === 0 && room.hasWhiteboard && (
                            <span className="badge badge-secondary">
                              {isAr ? 'سبورة' : 'Board'}
                            </span>
                          )}
                          {specsList.length === 0 && room.isQuietZone && (
                            <span className="badge badge-secondary">
                              {isAr ? 'منطقة هادئة' : 'Quiet'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span
                          className={`badge ${room.status === 'AVAILABLE' ? 'badge-success' : 'badge-warning'}`}
                        >
                          {room.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            gap: '0.4rem',
                            justifyContent: 'center',
                          }}
                        >
                          <button
                            onClick={() => openEditRoomModal(room)}
                            className="btn btn-sm btn-ghost"
                            type="button"
                            data-testid={`admin-edit-room-${room.roomCode}`}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                          >
                            <Edit3 size={14} />
                            <span>{isAr ? 'تعديل' : 'Edit'}</span>
                          </button>
                          <button
                            onClick={() => handleToggleRoomStatus(room)}
                            className={`btn btn-sm ${room.status === 'MAINTENANCE' ? 'btn-success' : 'btn-secondary'}`}
                            type="button"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            {room.status === 'MAINTENANCE' ? (
                              <>
                                <Check size={14} />
                                <span>{isAr ? 'تفعيل الغرفة' : 'Activate'}</span>
                              </>
                            ) : (
                              <>
                                <Wrench size={14} />
                                <span>{isAr ? 'صيانة الغرفة' : 'Maintenance'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 4: USERS MANAGEMENT --- */}
      {activeSubTab === 'users' && (
        <div data-testid="admin-users-panel">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                flex: 1,
                minWidth: 260,
              }}
            >
              <div style={{ position: 'relative', width: '100%', maxWidth: 320 }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    top: 10,
                    insetInlineStart: 10,
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="text"
                  placeholder={
                    isAr ? 'بحث بالاسم، الإيميل، أو الرقم...' : 'Search by name, email, ID...'
                  }
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="form-control"
                  style={{ paddingInlineStart: '2.2rem' }}
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={e => setUserRoleFilter(e.target.value)}
                aria-label={isAr ? 'تصفية حسب الدور' : 'Filter by role'}
                className="form-control"
                style={{ width: 'auto' }}
              >
                <option value="ALL">{isAr ? 'جميع الأدوار' : 'All Roles'}</option>
                <option value="STUDENT">STUDENT</option>
                <option value="FACULTY">FACULTY</option>
                <option value="STAFF">STAFF</option>
                <option value="CAMPUS_ADMIN">CAMPUS_ADMIN</option>
              </select>
            </div>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {isAr
                ? `عرض ${filteredUsers.length} من ${users.length} مستخدم`
                : `Showing ${filteredUsers.length} of ${users.length}`}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table
              className="admin-table"
              style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-color)',
                    textAlign: isAr ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الرقم الجامعي' : 'Univ ID'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الاسم' : 'Full Name'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'البريد الإلكتروني' : 'Email'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الأدوار' : 'Roles'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الحالة' : 'Status'}</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>
                    {isAr ? 'الإجراء' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr
                    key={user.id}
                    style={{
                      borderBottom: '1px solid var(--border-color)',
                      background:
                        user.status === 'SUSPENDED' ? 'rgba(153, 27, 27, 0.08)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '0.75rem', fontWeight: 700 }}>
                      {user.universityNumber || '—'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {isAr ? user.fullNameAr : user.fullNameEn}
                    </td>
                    <td style={{ padding: '0.75rem' }}>{user.email}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                        {user.roles.map(r => (
                          <span
                            key={r}
                            className={`badge ${r === 'CAMPUS_ADMIN' ? 'badge-primary' : r === 'FACULTY' ? 'badge-secondary' : 'badge-ghost'}`}
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span
                        className={`badge ${user.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <button
                        onClick={() => handleToggleUserStatus(user)}
                        className={`btn btn-sm ${user.status === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        {user.status === 'ACTIVE' ? (
                          <>
                            <Lock size={14} />
                            <span>{isAr ? 'تجميد' : 'Suspend'}</span>
                          </>
                        ) : (
                          <>
                            <Unlock size={14} />
                            <span>{isAr ? 'تفعيل' : 'Activate'}</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 5: AUDIT LOG --- */}
      {activeSubTab === 'audit' && (
        <div data-testid="admin-audit-panel">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label
                htmlFor="admin-audit-filter"
                style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}
              >
                {isAr ? 'تصفية حسب الكيان:' : 'Filter Entity:'}
              </label>
              <select
                id="admin-audit-filter"
                value={auditFilter}
                onChange={e => setAuditFilter(e.target.value)}
                className="form-control"
                style={{ width: 'auto' }}
              >
                <option value="ALL">{isAr ? 'جميع الحركات' : 'All Actions'}</option>
                <option value="PARKING_SPOT">PARKING_SPOT</option>
                <option value="PARKING_TARIFF">PARKING_TARIFF</option>
                <option value="STUDY_ROOM">STUDY_ROOM</option>
                <option value="USER">USER</option>
              </select>
            </div>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {isAr
                ? `إجمالي الحركات المسجلة: ${filteredAuditLogs.length}`
                : `Recorded entries: ${filteredAuditLogs.length}`}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table
              className="admin-table"
              style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-color)',
                    textAlign: isAr ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'التوقيت' : 'Timestamp'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'المسؤول' : 'Actor'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'نوع الإجراء' : 'Action'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الكيان' : 'Entity'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'التفاصيل' : 'Description'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredAuditLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}
                    >
                      {isAr ? 'لا توجد حركات مسجلة حالياً' : 'No audit entries found'}
                    </td>
                  </tr>
                ) : (
                  filteredAuditLogs.map(log => (
                    <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td
                        style={{
                          padding: '0.75rem',
                          whiteSpace: 'nowrap',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {new Date(log.createdAt).toLocaleString(isAr ? 'ar-SA' : 'en-US')}
                      </td>
                      <td style={{ padding: '0.75rem', fontWeight: 600 }}>{log.actorEmail}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span className="badge badge-secondary">{log.action}</span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                          {log.entityType}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {isAr ? log.descriptionAr : log.descriptionEn}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 5: PERSISTED GATE EVENTS LOG --- */}
      {activeSubTab === 'gate' && (
        <div data-testid="admin-gate-panel">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>
              {isAr
                ? 'سجل عبور البوابات الذكية (ALPR Gate Events)'
                : 'ALPR Gate Access Events Registry'}
            </h3>
            <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
              {(['ALL', 'GRANTED', 'DENIED'] as const).map(f => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setGateFilter(f)}
                  className={`btn btn-sm ${gateFilter === f ? 'btn-primary' : 'btn-ghost'}`}
                  data-testid={`admin-gate-filter-${f.toLowerCase()}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table
              className="admin-table"
              style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-color)',
                    textAlign: isAr ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'التوقيت' : 'Timestamp'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'البوابة' : 'Gate'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'اللوحة' : 'Plate'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'الموقف' : 'Bay'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'القرار' : 'Decision'}</th>
                  <th style={{ padding: '0.75rem' }}>{isAr ? 'السبب' : 'Reason'}</th>
                </tr>
              </thead>
              <tbody>
                {gateEvents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}
                    >
                      {isAr ? 'لا توجد حركات عبور مسجلة' : 'No gate passage events recorded'}
                    </td>
                  </tr>
                ) : (
                  gateEvents.map(ev => (
                    <tr key={ev.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td
                        style={{
                          padding: '0.75rem',
                          whiteSpace: 'nowrap',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {new Date(ev.occurredAt).toLocaleString(isAr ? 'ar-SA' : 'en-US')}
                      </td>
                      <td style={{ padding: '0.75rem' }}>{ev.gateId}</td>
                      <td style={{ padding: '0.75rem', fontWeight: 800 }}>
                        {ev.plateLettersAr} {ev.plateDigits}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {ev.bayNumber ? `#${ev.bayNumber}` : '—'}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span
                          className={`badge ${ev.decision === 'GRANTED' ? 'badge-success' : 'badge-danger'}`}
                        >
                          {ev.decision}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>
                        {ev.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 6: TRANSIT ROUTES & ECO SHUTTLE FLEET ADMIN --- */}
      {activeSubTab === 'transit' && (
        <div data-testid="admin-transit-panel" style={{ display: 'grid', gap: '1.5rem' }}>
          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.85rem',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>
                {isAr ? 'إدارة خطوط ومسارات النقل الترددي' : 'Manage Transit Routes & Lifecycle'}
              </h3>
              <button
                type="button"
                onClick={() => setRouteModalOpen(true)}
                className="btn btn-primary btn-sm"
                data-testid="admin-create-route-btn"
              >
                <Plus size={15} />
                <span>{isAr ? 'إضافة مسار نقل' : 'Add Transit Route'}</span>
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table
                className="admin-table"
                style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: '2px solid var(--border-color)',
                      textAlign: isAr ? 'right' : 'left',
                    }}
                  >
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'الرمز' : 'Code'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'المسار' : 'Route'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'المصدر' : 'Source'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {transitRoutes.map(route => (
                    <tr key={route.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.7rem', fontWeight: 700 }}>{route.routeCode}</td>
                      <td style={{ padding: '0.7rem' }}>{isAr ? route.nameAr : route.nameEn}</td>
                      <td style={{ padding: '0.7rem' }}>
                        <span
                          className={`badge ${
                            route.source === 'MANUAL' ? 'badge-success' : 'badge-warning'
                          }`}
                        >
                          {route.source || 'MANUAL'}
                        </span>
                      </td>
                      <td style={{ padding: '0.7rem' }}>
                        <select
                          value={route.status}
                          onChange={e =>
                            handleUpdateRouteStatus(route, e.target.value as TransitRoute['status'])
                          }
                          className="form-control"
                          style={{ width: 'auto', minWidth: 145 }}
                          data-testid={`admin-route-status-${route.routeCode}`}
                          aria-label={`${isAr ? 'حالة المسار' : 'Route status'} ${route.routeCode}`}
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="MAINTENANCE">MAINTENANCE</option>
                          <option value="OFF_PEAK">OFF_PEAK</option>
                          <option value="INACTIVE">INACTIVE (Retired)</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.1rem', color: 'var(--text-main)' }}>
              {isAr ? 'أسطول الحافلات الكهربائية الذكية' : 'Eco-Shuttle Fleet Controls'}
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table
                className="admin-table"
                style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: '2px solid var(--border-color)',
                      textAlign: isAr ? 'right' : 'left',
                    }}
                  >
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'الحافلة' : 'Bus'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'المسار' : 'Route'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'المصدر' : 'Source'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'المقاعد' : 'Occupied'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'البطارية %' : 'Battery %'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'الحالة' : 'Status'}</th>
                    <th style={{ padding: '0.7rem' }}>{isAr ? 'حفظ' : 'Save'}</th>
                  </tr>
                </thead>
                <tbody>
                  {transitShuttles.map(bus => {
                    const draft = editingShuttleMap[bus.id] || {
                      status: bus.status,
                      occupiedSeats: bus.occupiedSeats,
                      batteryPercentage: bus.batteryPercentage,
                      nextStopEtaMins: bus.nextStopEtaMins,
                    };
                    return (
                      <tr key={bus.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '0.7rem', fontWeight: 700 }}>{bus.busNumber}</td>
                        <td style={{ padding: '0.7rem' }}>{bus.routeCode || '—'}</td>
                        <td style={{ padding: '0.7rem' }}>
                          <span
                            className={`badge ${
                              bus.source === 'MANUAL' ? 'badge-success' : 'badge-warning'
                            }`}
                          >
                            {bus.source || 'MANUAL'}
                          </span>
                        </td>
                        <td style={{ padding: '0.7rem' }}>
                          <input
                            type="number"
                            min={0}
                            max={bus.totalCapacity}
                            value={draft.occupiedSeats}
                            onChange={e =>
                              setEditingShuttleMap(prev => ({
                                ...prev,
                                [bus.id]: {
                                  ...draft,
                                  occupiedSeats: Number(e.target.value),
                                },
                              }))
                            }
                            className="form-control"
                            style={{ width: 72 }}
                            data-testid={`admin-shuttle-occupied-${bus.busNumber}`}
                            aria-label={`${isAr ? 'المقاعد المشغولة' : 'Occupied seats'} ${bus.busNumber}`}
                          />
                        </td>
                        <td style={{ padding: '0.7rem' }}>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={draft.batteryPercentage}
                            aria-label={`${isAr ? 'البطارية %' : 'Battery %'} ${bus.busNumber}`}
                            onChange={e =>
                              setEditingShuttleMap(prev => ({
                                ...prev,
                                [bus.id]: {
                                  ...draft,
                                  batteryPercentage: Number(e.target.value),
                                },
                              }))
                            }
                            className="form-control"
                            style={{ width: 72 }}
                          />
                        </td>
                        <td style={{ padding: '0.7rem' }}>
                          <select
                            value={draft.status}
                            aria-label={`${isAr ? 'حالة الحافلة' : 'Bus status'} ${bus.busNumber}`}
                            onChange={e =>
                              setEditingShuttleMap(prev => ({
                                ...prev,
                                [bus.id]: {
                                  ...draft,
                                  status: e.target.value as ShuttleBus['status'],
                                },
                              }))
                            }
                            className="form-control"
                            style={{ width: 'auto', minWidth: 145 }}
                          >
                            <option value="IN_TRANSIT">IN_TRANSIT</option>
                            <option value="BOARDING">BOARDING</option>
                            <option value="ARRIVING">ARRIVING</option>
                            <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                          </select>
                        </td>
                        <td style={{ padding: '0.7rem' }}>
                          <button
                            type="button"
                            onClick={() => handleSaveShuttle(bus)}
                            className="btn btn-primary btn-sm"
                            data-testid={`admin-save-shuttle-${bus.busNumber}`}
                            aria-label={`${isAr ? 'حفظ' : 'Save'} ${bus.busNumber}`}
                            title={isAr ? 'حفظ' : 'Save'}
                          >
                            <Save size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- CREATE TRANSIT ROUTE MODAL --- */}
      {routeModalOpen && (
        <div
          className="modal-overlay open"
          data-testid="admin-route-modal"
          {...routeDialog}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'rgba(3, 12, 10, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '540px',
              padding: '1.4rem',
              borderRadius: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h3 style={{ margin: 0 }}>
                {isAr ? 'إضافة مسار نقل جامعي جديد' : 'Create Transit Route'}
              </h3>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setRouteModalOpen(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateRoute} style={{ display: 'grid', gap: '0.75rem' }}>
              <div>
                <label
                  htmlFor="admin-route-code"
                  style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                >
                  {isAr ? 'رمز المسار (Route Code)' : 'Route Code'}
                </label>
                <input
                  id="admin-route-code"
                  required
                  value={routeForm.routeCode}
                  onChange={e => setRouteForm({ ...routeForm, routeCode: e.target.value })}
                  className="form-control"
                  data-testid="route-form-code"
                  placeholder="ROUTE-LABS"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-route-name-ar"
                  style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                >
                  {isAr ? 'اسم المسار (عربي)' : 'Route Name (AR)'}
                </label>
                <input
                  id="admin-route-name-ar"
                  required
                  value={routeForm.nameAr}
                  onChange={e => setRouteForm({ ...routeForm, nameAr: e.target.value })}
                  className="form-control"
                  data-testid="route-form-name-ar"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-route-name-en"
                  style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                >
                  {isAr ? 'اسم المسار (إنجليزي)' : 'Route Name (EN)'}
                </label>
                <input
                  id="admin-route-name-en"
                  required
                  value={routeForm.nameEn}
                  onChange={e => setRouteForm({ ...routeForm, nameEn: e.target.value })}
                  className="form-control"
                  data-testid="route-form-name-en"
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setRouteModalOpen(false)}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSavingRoute}
                  data-testid="route-form-submit"
                >
                  <Save size={15} />
                  <span>{isAr ? 'حفظ المسار' : 'Save Route'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- CREATE / EDIT ROOM MODAL --- */}
      {roomModalOpen && (
        <div
          className="modal-overlay open"
          data-testid="admin-room-modal"
          {...roomDialog}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'rgba(3, 12, 10, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '580px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '1.5rem',
              borderRadius: '16px',
              background: 'var(--bg-card-elevated)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h4 style={{ margin: 0, fontWeight: 800 }}>
                {editingRoomId
                  ? isAr
                    ? `تعديل بيانات القاعة ${roomForm.roomCode}`
                    : `Edit Room ${roomForm.roomCode}`
                  : isAr
                    ? 'إضافة قاعة أو معمل ذكي جديد'
                    : 'Create New Study Room / Lab'}
              </h4>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setRoomModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveRoom}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
            >
              {!editingRoomId && (
                <div>
                  <label
                    htmlFor="admin-room-code"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'رمز القاعة (Room Code)' : 'Room Code'}
                  </label>
                  <input
                    id="admin-room-code"
                    required
                    value={roomForm.roomCode}
                    onChange={e => setRoomForm({ ...roomForm, roomCode: e.target.value })}
                    className="form-control"
                    data-testid="room-form-code"
                    placeholder="LAB-204"
                  />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div>
                  <label
                    htmlFor="admin-name-ar"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'الاسم بالعربي' : 'Name (AR)'}
                  </label>
                  <input
                    id="admin-name-ar"
                    required
                    value={roomForm.nameAr}
                    onChange={e => setRoomForm({ ...roomForm, nameAr: e.target.value })}
                    className="form-control"
                    data-testid="room-form-name-ar"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-name-en"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'الاسم بالإنجليزي' : 'Name (EN)'}
                  </label>
                  <input
                    id="admin-name-en"
                    required
                    value={roomForm.nameEn}
                    onChange={e => setRoomForm({ ...roomForm, nameEn: e.target.value })}
                    className="form-control"
                    data-testid="room-form-name-en"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div>
                  <label
                    htmlFor="admin-building-ar"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'المبنى (عربي)' : 'Building (AR)'}
                  </label>
                  <input
                    id="admin-building-ar"
                    required
                    value={roomForm.buildingAr}
                    onChange={e => setRoomForm({ ...roomForm, buildingAr: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-building-en"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'المبنى (إنجليزي)' : 'Building (EN)'}
                  </label>
                  <input
                    id="admin-building-en"
                    required
                    value={roomForm.buildingEn}
                    onChange={e => setRoomForm({ ...roomForm, buildingEn: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div>
                  <label
                    htmlFor="admin-capacity-ar"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'السعة (عربي)' : 'Capacity (AR)'}
                  </label>
                  <input
                    id="admin-capacity-ar"
                    required
                    value={roomForm.capacityAr}
                    onChange={e => setRoomForm({ ...roomForm, capacityAr: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-capacity-en"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'السعة (إنجليزي)' : 'Capacity (EN)'}
                  </label>
                  <input
                    id="admin-capacity-en"
                    required
                    value={roomForm.capacityEn}
                    onChange={e => setRoomForm({ ...roomForm, capacityEn: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div>
                  <label
                    htmlFor="admin-type-badge-ar"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'تصنيف القاعة (عربي)' : 'Type Badge (AR)'}
                  </label>
                  <input
                    id="admin-type-badge-ar"
                    required
                    value={roomForm.typeBadgeAr}
                    onChange={e => setRoomForm({ ...roomForm, typeBadgeAr: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-type-badge-en"
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    {isAr ? 'تصنيف القاعة (إنجليزي)' : 'Type Badge (EN)'}
                  </label>
                  <input
                    id="admin-type-badge-en"
                    required
                    value={roomForm.typeBadgeEn}
                    onChange={e => setRoomForm({ ...roomForm, typeBadgeEn: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-specs-separated-by"
                  style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                >
                  {isAr ? 'التجهيزات (افصل بينها بعلامة |)' : 'Specs (separated by |)'}
                </label>
                <input
                  id="admin-specs-separated-by"
                  value={roomForm.specsArText}
                  onChange={e => setRoomForm({ ...roomForm, specsArText: e.target.value })}
                  className="form-control"
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.65rem',
                  marginTop: '0.75rem',
                }}
              >
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setRoomModalOpen(false)}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSavingRoom}
                  data-testid="room-form-submit"
                >
                  <Save size={15} />
                  <span>{isAr ? 'حفظ القاعة' : 'Save Room'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
