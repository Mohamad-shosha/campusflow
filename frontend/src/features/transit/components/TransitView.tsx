import { FC, useState, useEffect, useMemo } from 'react';
import {
  Bus,
  BatteryCharging,
  Fuel,
  MapPin,
  Clock,
  Users,
  Search,
  RefreshCw,
  QrCode,
  Wind,
  ShieldAlert,
  X,
  Sparkles,
  Route as RouteIcon,
} from 'lucide-react';
import { transitApi } from '../api/transitApi';
import type { TransitRoute, ShuttleBus, TransitPass } from '../types/transit';
import { TransitPassModal } from './TransitPassModal';
import { soundFX } from '../../../shared/utils/sound';
import { getApiErrorMessage, isUnauthorizedError } from '../../../shared/http/apiError';
import './transit.css';

export interface TransitViewProps {
  isAr?: boolean;
  /** Opens the sign-in modal when booking requires authentication */
  onRequireAuth?: () => void;
}

type LoadState = 'loading' | 'ready' | 'error';

const STATUS_LABELS: Record<ShuttleBus['status'], { ar: string; en: string }> = {
  IN_TRANSIT: { ar: 'في الطريق', en: 'On the way' },
  BOARDING: { ar: 'يصعد الركاب', en: 'Boarding' },
  ARRIVING: { ar: 'يصل الآن', en: 'Arriving' },
  OUT_OF_SERVICE: { ar: 'خارج الخدمة', en: 'Out of service' },
};

const FALLBACK_COLOR = '#10b981';

/** Text a shuttle can be found by, in both languages (bus, plate, driver, line and stops). */
const shuttleHaystack = (s: ShuttleBus): string =>
  [
    s.busNumber,
    s.modelName,
    `${s.plateLettersAr} ${s.plateDigits}`,
    s.driverNameAr,
    s.driverNameEn,
    s.routeCode,
    s.routeNameAr,
    s.routeNameEn,
    s.currentStopNameAr,
    s.currentStopNameEn,
    s.nextStopNameAr,
    s.nextStopNameEn,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

export const TransitView: FC<TransitViewProps> = ({ isAr = true, onRequireAuth }) => {
  const [routes, setRoutes] = useState<TransitRoute[]>([]);
  const [shuttles, setShuttles] = useState<ShuttleBus[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [activePass, setActivePass] = useState<TransitPass | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isBooking, setIsBooking] = useState<boolean>(false);

  const loadErrorText = isAr
    ? 'تعذر تحميل بيانات النقل من الخادم. حاول مرة أخرى.'
    : 'Could not load transit data from the server. Please try again.';

  const loadTransitData = async () => {
    const [routesData, shuttlesData] = await Promise.all([
      transitApi.getRoutes(),
      transitApi.getLiveShuttles(),
    ]);
    setRoutes(routesData);
    setShuttles(shuttlesData);
  };

  // Fetch real data on mount (no mock fallback)
  useEffect(() => {
    let mounted = true;
    Promise.all([transitApi.getRoutes(), transitApi.getLiveShuttles()])
      .then(([routesData, shuttlesData]) => {
        if (!mounted) return;
        setRoutes(routesData);
        setShuttles(shuttlesData);
        setLoadState('ready');
      })
      .catch(() => {
        if (mounted) setLoadState('error');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    soundFX.playClick();
    try {
      await loadTransitData();
      setLoadState('ready');
    } catch {
      setLoadState('error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleBookQuickPass = async (shuttle: ShuttleBus) => {
    setBookingError(null);
    const currentRoute = routes.find(r => r.id === shuttle.routeId);
    const pickupStop = currentRoute?.stops[0];
    const dropoffStop = currentRoute?.stops[currentRoute.stops.length - 1];

    // A pass can only be requested against a real route with real stops
    if (!currentRoute || !pickupStop || !dropoffStop || pickupStop.id === dropoffStop.id) {
      soundFX.playError();
      setBookingError(
        isAr
          ? 'لا يمكن إصدار تذكرة لهذه الحافلة: بيانات المسار أو المحطات غير مكتملة.'
          : 'Cannot issue a pass for this shuttle: its route or stops are incomplete.'
      );
      return;
    }

    setIsBooking(true);
    soundFX.playClick();
    try {
      const pass = await transitApi.bookBoardingPass({
        routeId: currentRoute.id,
        shuttleId: shuttle.id,
        pickupStopId: pickupStop.id,
        dropoffStopId: dropoffStop.id,
      });
      setActivePass(pass);
      setIsModalOpen(true);
      soundFX.playSuccess();
    } catch (err) {
      soundFX.playError();
      if (isUnauthorizedError(err)) {
        setBookingError(
          isAr ? 'يجب تسجيل الدخول لإصدار تذكرة صعود.' : 'Please sign in to issue a boarding pass.'
        );
        onRequireAuth?.();
      } else {
        setBookingError(
          getApiErrorMessage(
            err,
            isAr
              ? 'تعذر إصدار التذكرة. لم يتم إنشاء أي حجز.'
              : 'Could not issue the pass. No booking was created.'
          )
        );
      }
    } finally {
      setIsBooking(false);
    }
  };

  // Summary figures derived only from the loaded fleet/route records
  const inService = shuttles.filter(sh => sh.status !== 'OUT_OF_SERVICE');
  const electricCount = shuttles.filter(sh => sh.isElectric).length;
  const electricPct =
    shuttles.length > 0 ? Math.round((electricCount / shuttles.length) * 100) : null;
  const totalAvailableSeats = inService.reduce((sum, sh) => sum + (sh.availableSeats || 0), 0);
  const frequencies = routes.map(r => r.frequencyMinutes).filter(f => Number.isFinite(f) && f > 0);
  const minFrequency = frequencies.length > 0 ? Math.min(...frequencies) : null;

  const busesPerRoute = useMemo(() => {
    const map = new Map<string, number>();
    shuttles.forEach(s => {
      if (s.routeId && s.status !== 'OUT_OF_SERVICE')
        map.set(s.routeId, (map.get(s.routeId) ?? 0) + 1);
    });
    return map;
  }, [shuttles]);

  const filteredShuttles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return shuttles
      .filter(s => selectedRouteId === 'all' || s.routeId === selectedRouteId)
      .filter(s => !q || shuttleHaystack(s).includes(q))
      .sort(
        (a, b) =>
          Number(a.status === 'OUT_OF_SERVICE') - Number(b.status === 'OUT_OF_SERVICE') ||
          a.nextStopEtaMins - b.nextStopEtaMins
      );
  }, [shuttles, selectedRouteId, searchQuery]);

  const activeRoute = useMemo(() => {
    if (selectedRouteId === 'all') return routes[0] || null;
    return routes.find(r => r.id === selectedRouteId) || routes[0] || null;
  }, [routes, selectedRouteId]);

  const selectRoute = (id: string) => {
    soundFX.playClick();
    setSelectedRouteId(id);
  };

  return (
    <div className="tr-view" data-testid="transit-view" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="section-head">
        <span className="section-eyebrow">
          <Bus size={16} color="var(--fbsu-gold)" />
          <span>{isAr ? 'النقل الجامعي' : 'Campus Shuttles'}</span>
        </span>
        <h3 className="section-title">
          {isAr ? 'حافلات الحرم الجامعي' : 'Shuttles around campus'}
        </h3>
        <p className="section-subtitle">
          {isAr
            ? 'خطوط ترددية تربط البوابات والمواقف والسكن بالكليات. اختر الخط لترى محطاته ومواقع حافلاته، واحصل على تذكرة صعود برمز QR.'
            : 'Shuttle lines linking the gates, parking and housing to the colleges. Pick a line to see its stops and buses, and get a QR boarding pass.'}
        </p>
      </div>

      {loadState === 'ready' && (
        <div className="rooms-kpis">
          <div className="rooms-kpi">
            <span className="rooms-kpi-value">{inService.length}</span>
            <span className="rooms-kpi-label">
              {isAr ? 'أسطول الحافلات النشط' : 'Active Shuttle Fleet'}
            </span>
          </div>
          <div className="rooms-kpi">
            <span className="rooms-kpi-value">{routes.length}</span>
            <span className="rooms-kpi-label">{isAr ? 'المسارات الترددية' : 'Active Lines'}</span>
          </div>
          <div className="rooms-kpi rooms-kpi--ok">
            <span className="rooms-kpi-value">
              {electricPct === null ? '—' : `${electricPct}%`}
            </span>
            <span className="rooms-kpi-label">
              {isAr ? 'الحافلات الكهربائية' : 'Electric Fleet'}
            </span>
          </div>
          <div className="rooms-kpi">
            <span className="rooms-kpi-value">{totalAvailableSeats}</span>
            <span className="rooms-kpi-label">
              {isAr ? 'المقاعد الشاغرة' : 'Available Seats'}
              {minFrequency !== null &&
                (isAr ? ` · حافلة كل ${minFrequency} د` : ` · every ${minFrequency} min`)}
            </span>
          </div>
        </div>
      )}

      {loadState === 'loading' && (
        <div className="tr-grid" role="status" data-testid="transit-loading">
          <span className="sr-only">
            {isAr ? 'جاري تحميل بيانات النقل...' : 'Loading transit data...'}
          </span>
          {[0, 1, 2].map(i => (
            <div key={i} className="tr-bus tr-bus--skeleton" aria-hidden="true" />
          ))}
        </div>
      )}

      {loadState === 'error' && (
        <div className="campus-data-state is-error" role="alert" data-testid="transit-load-error">
          <span>{loadErrorText}</span>
          <button
            type="button"
            className="btn-outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw size={14} />
            <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
          </button>
        </div>
      )}

      {bookingError && (
        <div className="tr-alert" role="alert" data-testid="transit-booking-error">
          <span>{bookingError}</span>
          <button
            type="button"
            className="rooms-search-clear"
            onClick={() => setBookingError(null)}
            aria-label={isAr ? 'إغلاق' : 'Dismiss'}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Lines: each one is also the filter */}
      {routes.length > 0 && (
        <section className="tr-lines" aria-label={isAr ? 'خطوط النقل' : 'Shuttle lines'}>
          <button
            type="button"
            className={`tr-line ${selectedRouteId === 'all' ? 'active' : ''}`}
            aria-pressed={selectedRouteId === 'all'}
            onClick={() => selectRoute('all')}
          >
            <span className="tr-line-name">
              <Sparkles size={14} aria-hidden="true" />
              {isAr ? 'جميع الخطوط' : 'All lines'}
            </span>
            <span className="tr-line-meta">
              {isAr
                ? `${inService.length} حافلة في الخدمة`
                : `${inService.length} buses in service`}
            </span>
          </button>
          {routes.map(route => (
            <button
              key={route.id}
              type="button"
              className={`tr-line ${selectedRouteId === route.id ? 'active' : ''}`}
              aria-pressed={selectedRouteId === route.id}
              style={{ ['--tr-route' as string]: route.colorHex || FALLBACK_COLOR }}
              onClick={() => selectRoute(route.id)}
            >
              <span className="tr-line-name">
                <span className="tr-line-dot" aria-hidden="true" />
                {isAr ? route.nameAr : route.nameEn}
              </span>
              <span className="tr-line-meta">
                {isAr
                  ? `كل ${route.frequencyMinutes} د · ${route.stops.length} محطات · ${busesPerRoute.get(route.id) ?? 0} حافلة`
                  : `Every ${route.frequencyMinutes} min · ${route.stops.length} stops · ${busesPerRoute.get(route.id) ?? 0} bus${(busesPerRoute.get(route.id) ?? 0) === 1 ? '' : 'es'}`}
              </span>
            </button>
          ))}
        </section>
      )}

      <div className="rooms-toolbar">
        <div className="rooms-toolbar-row">
          <div className="rooms-search">
            <Search size={16} className="rooms-search-icon" />
            <input
              type="search"
              value={searchQuery}
              data-testid="transit-search"
              onChange={e => setSearchQuery(e.target.value)}
              aria-label={isAr ? 'بحث في الحافلات' : 'Search shuttles'}
              placeholder={
                isAr
                  ? 'ابحث برقم الحافلة أو المحطة أو السائق...'
                  : 'Search by bus, stop or driver...'
              }
            />
            {searchQuery && (
              <button
                type="button"
                className="rooms-search-clear"
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="rooms-toolbar-meta">
            <span>
              {isAr
                ? `${filteredShuttles.length} من ${shuttles.length}`
                : `${filteredShuttles.length} of ${shuttles.length}`}
            </span>
            <button
              type="button"
              className="btn-outline tr-refresh"
              onClick={handleRefresh}
              disabled={isRefreshing}
              title={isAr ? 'تحديث' : 'Refresh'}
              aria-label={isAr ? 'تحديث بيانات النقل' : 'Refresh transit data'}
            >
              <RefreshCw size={14} className={isRefreshing ? 'tr-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      <div className="tr-layout">
        {/* Fleet */}
        <section className="tr-fleet" aria-label={isAr ? 'الحافلات' : 'Shuttles'}>
          {loadState === 'ready' && filteredShuttles.length === 0 ? (
            <div className="campus-data-state tr-empty">
              <ShieldAlert size={22} />
              <strong>
                {shuttles.length === 0
                  ? isAr
                    ? 'لا توجد حافلات مسجلة في الخدمة حالياً'
                    : 'No shuttles are registered in service'
                  : isAr
                    ? 'لا توجد حافلات مطابقة للبحث'
                    : 'No matching shuttles'}
              </strong>
              {shuttles.length > 0 && (
                <span>
                  {isAr
                    ? 'جرّب اختيار خط آخر أو تعديل نص البحث.'
                    : 'Try selecting a different route or clearing your search.'}
                </span>
              )}
            </div>
          ) : (
            <div className="tr-grid">
              {filteredShuttles.map(shuttle => {
                const color = shuttle.routeColor || FALLBACK_COLOR;
                const out = shuttle.status === 'OUT_OF_SERVICE';
                const full = shuttle.availableSeats === 0;
                const occupancyPct =
                  shuttle.totalCapacity > 0
                    ? Math.min(
                        100,
                        Math.round((shuttle.occupiedSeats / shuttle.totalCapacity) * 100)
                      )
                    : 0;
                const level = occupancyPct > 80 ? 'is-high' : occupancyPct > 50 ? 'is-mid' : '';
                const status = STATUS_LABELS[shuttle.status] ?? STATUS_LABELS.IN_TRANSIT;

                return (
                  <article
                    key={shuttle.id}
                    className={`tr-bus ${out ? 'is-out' : ''}`}
                    style={{ ['--tr-route' as string]: color }}
                    data-testid={`transit-bus-${shuttle.busNumber}`}
                  >
                    <header className="tr-bus-head">
                      <span className="tr-bus-icon" aria-hidden="true">
                        <Bus size={18} />
                      </span>
                      <div className="tr-bus-id">
                        <h4>{shuttle.busNumber}</h4>
                        <span>{shuttle.modelName}</span>
                      </div>
                      <span className={`tr-status tr-status--${shuttle.status.toLowerCase()}`}>
                        {isAr ? status.ar : status.en}
                      </span>
                    </header>

                    <span className="tr-route-chip">
                      <span className="tr-line-dot" aria-hidden="true" />
                      {isAr ? shuttle.routeNameAr : shuttle.routeNameEn}
                    </span>

                    {!out && (
                      <div className="tr-next">
                        <div className="tr-next-stop">
                          <MapPin size={14} aria-hidden="true" />
                          <div>
                            <span className="tr-dim">{isAr ? 'المحطة القادمة' : 'Next stop'}</span>
                            <strong>
                              {isAr ? shuttle.nextStopNameAr : shuttle.nextStopNameEn}
                            </strong>
                          </div>
                        </div>
                        <div className="tr-eta">
                          <Clock size={13} aria-hidden="true" />
                          <strong>
                            {shuttle.nextStopEtaMins === 0
                              ? isAr
                                ? 'وصلت'
                                : 'Here'
                              : isAr
                                ? `${shuttle.nextStopEtaMins} د`
                                : `${shuttle.nextStopEtaMins} min`}
                          </strong>
                        </div>
                      </div>
                    )}

                    <div className="tr-capacity">
                      <div className="tr-capacity-row">
                        <span>
                          <Users size={13} aria-hidden="true" />
                          {isAr
                            ? `${shuttle.occupiedSeats} من ${shuttle.totalCapacity} راكب`
                            : `${shuttle.occupiedSeats} of ${shuttle.totalCapacity} riders`}
                        </span>
                        <span className={`tr-free ${full ? 'is-full' : ''}`}>
                          {isAr
                            ? `${shuttle.availableSeats} شاغر`
                            : `${shuttle.availableSeats} free`}
                        </span>
                      </div>
                      <div
                        className="tr-capacity-track"
                        role="meter"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={occupancyPct}
                        aria-label={isAr ? 'نسبة الإشغال' : 'Occupancy'}
                      >
                        <span className={level} style={{ width: `${occupancyPct}%` }} />
                      </div>
                    </div>

                    <div className="tr-meta">
                      <span className="tr-plate" title={isAr ? 'رقم اللوحة' : 'Plate'}>
                        <span>{shuttle.plateLettersAr}</span>
                        <span>{shuttle.plateDigits}</span>
                      </span>
                      <span className="tr-driver">
                        {isAr ? 'السائق: ' : 'Driver: '}
                        {isAr ? shuttle.driverNameAr : shuttle.driverNameEn}
                      </span>
                      {shuttle.isElectric ? (
                        <span
                          className={`tr-energy ${shuttle.batteryPercentage < 30 ? 'is-low' : ''}`}
                        >
                          <BatteryCharging size={13} aria-hidden="true" />
                          {shuttle.batteryPercentage}%
                        </span>
                      ) : (
                        <span className="tr-energy is-fuel">
                          <Fuel size={13} aria-hidden="true" />
                          {isAr ? 'ديزل' : 'Diesel'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn-gold tr-pass-btn"
                      onClick={() => handleBookQuickPass(shuttle)}
                      disabled={isBooking || full || out}
                      data-testid={`book-transit-pass-btn-${shuttle.id}`}
                    >
                      <QrCode size={15} />
                      <span>
                        {out
                          ? isAr
                            ? 'الحافلة خارج الخدمة'
                            : 'Out of service'
                          : full
                            ? isAr
                              ? 'المقاعد مكتملة حالياً'
                              : 'Bus Full'
                            : isAr
                              ? 'إصدار تذكرة صعود ذكية (QR)'
                              : 'Issue Instant Boarding Pass'}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Stops of the selected line */}
        {activeRoute && (
          <aside
            className="tr-stops"
            style={{ ['--tr-route' as string]: activeRoute.colorHex || FALLBACK_COLOR }}
            aria-label={isAr ? 'محطات الخط' : 'Line stops'}
          >
            <header className="tr-stops-head">
              <span className="tr-stops-icon" aria-hidden="true">
                <RouteIcon size={16} />
              </span>
              <div>
                <h4>{isAr ? activeRoute.nameAr : activeRoute.nameEn}</h4>
                <span>
                  {isAr ? activeRoute.operatingHoursAr : activeRoute.operatingHoursEn}
                  {' · '}
                  {isAr
                    ? `حافلة كل ${activeRoute.frequencyMinutes} دقيقة`
                    : `every ${activeRoute.frequencyMinutes} min`}
                </span>
              </div>
            </header>
            <ol className="tr-timeline">
              {activeRoute.stops.map(stop => {
                const here = shuttles.filter(
                  s =>
                    s.routeId === activeRoute.id &&
                    s.status !== 'OUT_OF_SERVICE' &&
                    s.nextStopId === stop.id
                );
                return (
                  <li key={stop.id} className="tr-stop">
                    <span className="tr-stop-dot" aria-hidden="true" />
                    <div className="tr-stop-body">
                      <div className="tr-stop-title">
                        <strong>{isAr ? stop.nameAr : stop.nameEn}</strong>
                        <span className="tr-dim">
                          {stop.etaMinutesFromStart === 0
                            ? isAr
                              ? 'نقطة الانطلاق'
                              : 'Start'
                            : `+${stop.etaMinutesFromStart} ${isAr ? 'د' : 'min'}`}
                        </span>
                      </div>
                      <span className="tr-stop-desc">
                        {isAr ? stop.locationDescAr : stop.locationDescEn}
                      </span>
                      <div className="tr-stop-tags">
                        {stop.hasAc && (
                          <span>
                            <Wind size={12} aria-hidden="true" />
                            {isAr ? 'مظلة مكيفة' : 'AC shelter'}
                          </span>
                        )}
                        {here.map(s => (
                          <span key={s.id} className="tr-stop-bus">
                            <Bus size={12} aria-hidden="true" />
                            {s.busNumber} ·{' '}
                            {s.nextStopEtaMins === 0
                              ? isAr
                                ? 'وصلت'
                                : 'here'
                              : isAr
                                ? `${s.nextStopEtaMins} د`
                                : `${s.nextStopEtaMins} min`}
                          </span>
                        ))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>
        )}
      </div>

      <TransitPassModal
        isOpen={isModalOpen}
        pass={activePass}
        isAr={isAr}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
