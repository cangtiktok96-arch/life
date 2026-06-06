import { useMemo, useState } from "react";

type Gender = "qian" | "kun";
type LocationMode = "manual" | "gps";

type FormState = {
  name: string;
  gender: Gender;
  birthDate: string;
  birthTime: string;
  locationMode: LocationMode;
  location: string;
  locationPermission: "denied" | "granted";
};

const birthTimes = [
  "子时 (23:00-01:00)",
  "丑时 (01:00-03:00)",
  "寅时 (03:00-05:00)",
  "卯时 (05:00-07:00)",
  "辰时 (07:00-09:00)",
  "巳时 (09:00-11:00)",
  "午时 (11:00-13:00)",
  "未时 (13:00-15:00)",
  "申时 (15:00-17:00)",
  "酉时 (17:00-19:00)",
  "戌时 (19:00-21:00)",
  "亥时 (21:00-23:00)",
];

export function BaziInputScreen() {
  const [form, setForm] = useState<FormState>({
    name: "",
    gender: "qian",
    birthDate: "",
    birthTime: birthTimes[0],
    locationMode: "manual",
    location: "",
    locationPermission: "denied",
  });

  const validation = useMemo(() => {
    const lockedCount = [
      Boolean(form.gender),
      Boolean(form.birthDate),
      Boolean(form.birthTime),
      form.locationMode === "manual"
        ? form.location.trim().length > 0
        : form.locationPermission === "granted",
    ].filter(Boolean).length;

    return {
      birthDateError: !form.birthDate,
      birthTimeValid: Boolean(form.birthTime),
      locationWarning:
        form.locationMode === "gps" && form.locationPermission === "denied",
      lockedCount,
      isComplete: lockedCount === 4,
    };
  }, [form]);

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="app-shell">
      <Atmosphere />
      <TopAppBar />

      <main className="screen">
        <h1 className="page-title">命理排盤</h1>

        <section className="glass-panel form-panel" aria-label="生辰八字输入表单">
          <div className="scanline" />

          <FormSection title="1. 个人信息" icon="token">
            <TextField
              label="姓名"
              placeholder="请输入姓名"
              value={form.name}
              onChange={(value) => updateForm("name", value)}
            />

            <div className="field-group">
              <span className="field-label">性别 / 阴阳属性</span>
              <div className="segmented-control" role="radiogroup" aria-label="性别">
                <SegmentButton
                  active={form.gender === "qian"}
                  label="乾 (男)"
                  onClick={() => updateForm("gender", "qian")}
                />
                <SegmentButton
                  active={form.gender === "kun"}
                  label="坤 (女)"
                  onClick={() => updateForm("gender", "kun")}
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="2. 命理时空" icon="token">
            <DateField
              value={form.birthDate}
              error={validation.birthDateError}
              onChange={(value) => updateForm("birthDate", value)}
            />

            <div className="field-group">
              <span className="field-label">出生时辰</span>
              <div className="input-frame input-frame--success">
                <select
                  className="select-control"
                  value={form.birthTime}
                  onChange={(event) => updateForm("birthTime", event.target.value)}
                >
                  {birthTimes.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
                {validation.birthTimeValid && <Symbol name="check_circle" tone="success" />}
              </div>
            </div>
          </FormSection>

          <FormSection
            title="3. 现居方位"
            icon="token"
            action={
              <LocationToggle
                mode={form.locationMode}
                onChange={(mode) => updateForm("locationMode", mode)}
              />
            }
          >
            <TextField
              label="出生地点"
              placeholder="请输入城市"
              value={form.location}
              onChange={(value) => updateForm("location", value)}
            />
            {validation.locationWarning || form.locationPermission === "denied" ? (
              <p className="helper helper--muted">
                <Symbol name="info" /> 未授权定位，请手动输入
              </p>
            ) : null}
          </FormSection>
        </section>

        <CompletenessBar lockedCount={validation.lockedCount} />

        <div className="cta-stack" aria-label="命盘提交状态">
          <div className="talisman-mark" aria-hidden="true">
            ☯
          </div>
          <button className="button button--disabled" type="button" disabled>
            等待命盘参数
          </button>
          <button
            className="button button--primary"
            type="button"
            disabled={!validation.isComplete}
          >
            开启命理数据流
          </button>
        </div>
      </main>

      <BottomNavBar />
    </div>
  );
}

function Atmosphere() {
  return (
    <>
      <div className="cyber-rain" />
      <div className="floating-talisman floating-talisman--left">符文</div>
      <div className="floating-talisman floating-talisman--right">神機</div>
    </>
  );
}

function TopAppBar() {
  return (
    <header className="top-app-bar">
      <Symbol name="signal_cellular_alt" tone="primary" />
      <div className="brand-title">CYBER-FATE NETWORK</div>
      <Symbol name="battery_charging_full" tone="primary" />
    </header>
  );
}

function BottomNavBar() {
  const items = [
    { icon: "auto_awesome", active: false },
    { icon: "architecture", active: true },
    { icon: "visibility", active: false },
    { icon: "settings", active: false },
  ];

  return (
    <nav className="bottom-nav" aria-label="主导航">
      {items.map((item) => (
        <button
          className={item.active ? "nav-item nav-item--active" : "nav-item"}
          type="button"
          key={item.icon}
          aria-current={item.active ? "page" : undefined}
        >
          <Symbol name={item.icon} />
        </button>
      ))}
    </nav>
  );
}

type FormSectionProps = {
  title: string;
  icon: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

function FormSection({ title, icon, action, children }: FormSectionProps) {
  return (
    <section className="form-section">
      <div className="section-header">
        <div className="section-title">
          <Symbol name={icon} tone="gold" />
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      <div className="section-fields">{children}</div>
    </section>
  );
}

type TextFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

function TextField({ label, placeholder, value, onChange }: TextFieldProps) {
  return (
    <label className="field-group">
      <span className="field-label">{label}</span>
      <input
        className="text-input"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type="text"
      />
    </label>
  );
}

type DateFieldProps = {
  value: string;
  error: boolean;
  onChange: (value: string) => void;
};

function DateField({ value, error, onChange }: DateFieldProps) {
  return (
    <div className="field-group">
      <span className="field-label">出生日期</span>
      <div className={error ? "input-frame input-frame--error" : "input-frame"}>
        <input
          className="date-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          type="date"
        />
        {error && <Symbol name="warning" tone="error" />}
      </div>
      {error && <p className="helper helper--error">请选择出生日期</p>}
    </div>
  );
}

type SegmentButtonProps = {
  active: boolean;
  label: string;
  onClick: () => void;
};

function SegmentButton({ active, label, onClick }: SegmentButtonProps) {
  return (
    <button
      className={active ? "segment-button segment-button--active" : "segment-button"}
      type="button"
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

type LocationToggleProps = {
  mode: LocationMode;
  onChange: (mode: LocationMode) => void;
};

function LocationToggle({ mode, onChange }: LocationToggleProps) {
  return (
    <div className="location-toggle" role="group" aria-label="地点输入模式">
      <button
        className={mode === "manual" ? "location-toggle__button is-active" : "location-toggle__button"}
        type="button"
        onClick={() => onChange("manual")}
      >
        手动
      </button>
      <button
        className={mode === "gps" ? "location-toggle__button is-active" : "location-toggle__button"}
        type="button"
        onClick={() => onChange("gps")}
      >
        定位
      </button>
    </div>
  );
}

function CompletenessBar({ lockedCount }: { lockedCount: number }) {
  const progress = `${(lockedCount / 4) * 100}%`;

  return (
    <section className="integrity-panel" aria-label="数据完整度">
      <div className="integrity-row">
        <span>DATA INTEGRITY</span>
        <span>{lockedCount}/4 参数已锁定</span>
      </div>
      <div className="integrity-track">
        <div className="integrity-fill" style={{ width: progress }} />
      </div>
    </section>
  );
}

type SymbolProps = {
  name: string;
  tone?: "primary" | "gold" | "success" | "error";
};

function Symbol({ name, tone }: SymbolProps) {
  return <span className={tone ? `material-symbols-outlined icon icon--${tone}` : "material-symbols-outlined icon"}>{name}</span>;
}
