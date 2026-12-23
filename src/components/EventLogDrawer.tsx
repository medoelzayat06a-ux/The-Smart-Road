import { X, ShieldAlert, Siren, Construction, Zap } from 'lucide-react';
import type { SimulationTelemetry } from '../simulation/types';

interface EventLogDrawerProps {
  open: boolean;
  telemetry: SimulationTelemetry;
  onClose: () => void;
}

export function EventLogDrawer({ open, telemetry, onClose }: EventLogDrawerProps) {
  if (!open) return null;

  return (
    <aside
      aria-label="سجل المخالفات والصيانة وشبكة الطاقة"
      className="fixed left-4 top-20 bottom-40 z-30 w-[min(390px,92vw)] rounded-xl border border-white/12 flex flex-col overflow-hidden pointer-events-auto"
      style={{ backgroundColor: 'rgba(11, 18, 28, 0.95)' }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-sm font-bold text-slate-100">
          السجل · الصيانة · شبكة الكهرباء
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق السجل"
          className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="drawer-scroll flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-5">
        {/* Emergency Accident & Fire Closure Dispatch Section */}
        <section>
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-rose-300">
            <Siren className="w-4 h-4" aria-hidden="true" />
            <span>بلاغات الحوادث والحرائق والحماية المدنية</span>
          </div>

          {telemetry.roadClosed && (
            <div className="mb-2.5 px-3 py-2 rounded-lg border border-red-400/50 bg-red-950/70 text-[11px] font-bold text-red-100 leading-relaxed">
              {telemetry.fireStatusLabel} — السيارات المدنية متوقفة خلف 62 م مع السماح لفرق الإغاثة والإسعاف بالدخول المباشر للحريق.
            </div>
          )}

          {telemetry.emergencyAlerts.length === 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              لا توجد حوادث حالياً. سيارات الشرطة والإسعاف المصري والحماية المدنية متأهبة داخل مركز طوارئ الطريق الدائري.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-white/10">
              {telemetry.emergencyAlerts.map((alert) => (
                <div key={alert.id} className="py-2.5 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-100">{alert.agency}</span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400">
                      {alert.timestamp} · {alert.kmMarker.toFixed(1)} كم
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                  <div className="text-[11px] font-semibold text-emerald-300">
                    الحالة: {alert.status}
                    {alert.etaSeconds > 0 && (
                      <span className="font-mono tabular-nums text-slate-400">
                        {' '}· الوصول {alert.etaSeconds} ث
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Speed, Truck Lane & Reckless Violations Section */}
        <section className="pt-3 border-t border-white/10">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-amber-300">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>مخالفات السرعة والنقل والتهور الأمني</span>
          </div>

          {telemetry.violations.length === 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              الدرون يرصد السرعة ويوقف المخالف بصوت تحذيري دون تعطيل الشرطة، بينما تتحرك الدورية للتهور والمطلوبين فقط.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-white/10">
              {telemetry.violations.map((v) => (
                <div key={v.id} className="py-2.5 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-100">
                      {v.kindLabel} · {v.plate}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400">
                      {v.timestamp} · {v.kmMarker.toFixed(1)} كم
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 leading-relaxed">
                    {v.vehicleLabel} — {v.detail}
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-emerald-300">{v.status}</span>
                    <span className="font-mono tabular-nums text-amber-200 font-semibold">
                      الغرامة: {v.fineAmount} ج.م
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Maintenance Schedule & Crew Safety */}
        <section className="pt-3 border-t border-white/10">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-orange-300">
            <Construction className="w-4 h-4" aria-hidden="true" />
            <span>مواعيد صيانة الطريق وأمان العمال</span>
          </div>
          <div className="flex flex-col divide-y divide-white/10">
            {telemetry.maintenanceSchedule.map((item) => (
              <div key={item.id} className="py-2 flex flex-col gap-0.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-100">{item.zoneLabel}</span>
                  <span
                    className={`font-semibold ${
                      item.activeNow ? 'text-orange-300' : 'text-slate-400'
                    }`}
                  >
                    {item.activeNow ? 'نشطة الآن' : 'مجدولة'}
                  </span>
                </div>
                <div className="text-slate-300">{item.task}</div>
                <div className="text-amber-200/90 font-mono tabular-nums">
                  {item.window} · حد {item.speedLimitKmh} كم/س
                </div>
                <div className="text-emerald-300/90">عوامل الأمان: {item.safetyLevel}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Energy Grid Balance */}
        <section className="pt-3 border-t border-white/10 text-[11px] text-slate-300 leading-relaxed flex flex-col gap-1">
          <div className="flex items-center gap-1.5 font-bold text-cyan-300 mb-0.5">
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>شبكة الإنارة والربط مع الشبكة العامة</span>
          </div>
          <div className="flex justify-between">
            <span>5 محطات شمسية (0–4 كم):</span>
            <span className="font-mono tabular-nums text-amber-200">
              {(telemetry.solarStationKw * 5).toFixed(1)} kW
            </span>
          </div>
          <div className="flex justify-between">
            <span>ألواح سقف كوبري المشاة:</span>
            <span className="font-mono tabular-nums text-amber-200">
              {telemetry.bridgeSolarKw.toFixed(1)} kW
            </span>
          </div>
          <div className="flex justify-between">
            <span>توربينات هواء القطار والسيارات ({telemetry.windAvgRpm} RPM):</span>
            <span className="font-mono tabular-nums text-cyan-200">
              {telemetry.windTotalKw.toFixed(1)} kW
            </span>
          </div>
          <div className="flex justify-between pt-1 border-t border-white/10">
            <span>حمل الإنارة + شحن السيارات:</span>
            <span className="font-mono tabular-nums text-slate-200">
              -{(telemetry.lightingLoadKw + telemetry.evLoadKw).toFixed(1)} kW
            </span>
          </div>
          <div className="flex justify-between font-bold">
            <span>صافي الربط ({telemetry.gridFeedStatus}):</span>
            <span
              className={`font-mono tabular-nums ${
                telemetry.netGridKw >= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {telemetry.netGridKw >= 0 ? '+' : ''}
              {telemetry.netGridKw.toFixed(1)} kW
            </span>
          </div>
        </section>
      </div>
    </aside>
  );
}
