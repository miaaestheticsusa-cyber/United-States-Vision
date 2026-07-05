import { useState, useEffect, useRef } from 'react';

// Import all images directly
import heroImg from '@assets/IMG_5439_1783290806818.jpeg';

type View = 'home' | 'consultation' | 'procedures' | 'submitting' | 'portal';

// ─── Shared Header ────────────────────────────────────────────────────────────
function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  return (
    <header
      style={{
        background: '#0d0d0d',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 18px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 38,
            height: 38,
            background: '#c9a84c',
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ color: '#fff', fontSize: 20, fontStyle: 'italic', fontWeight: 700, lineHeight: 1 }}>
            S
          </span>
        </div>
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: '0.02em' }}>
            mia aesthetics<sup style={{ fontSize: 9, fontWeight: 400 }}>®</sup>
          </div>
          <div style={{ color: '#aaa', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            advanced cosmetic surgery
          </div>
        </div>
      </div>
      <button
        onClick={onMenuToggle}
        style={{
          border: '1px solid #c9a84c',
          background: 'transparent',
          padding: '8px 10px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
        aria-label="Open navigation menu"
      >
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
      </button>
    </header>
  );
}

// ─── Nav Menu Drawer ──────────────────────────────────────────────────────────
function NavDrawer({
  open,
  onClose,
  onPortalClick,
}: {
  open: boolean;
  onClose: () => void;
  onPortalClick: () => void;
}) {
  if (!open) return null;
  const navItems = ['Procedures', 'Locations', 'Surgeons', 'Careers'];
  const secondaryItems = [
    'FAQs',
    'Conditions We Treat',
    'Calculate Your BMI',
    'Patient Resources',
    'Surgical Journey',
    'Surgery Preparation',
  ];
  const footerLinks = [
    'Privacy Policy',
    'Patient Privacy Practices',
    'Terms & Conditions',
    'Terms of Use',
    'SMS Terms & Conditions',
    'Your Privacy Choices',
  ];

  const navItemStyle: React.CSSProperties = {
    display: 'block',
    width: '100%',
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: 22,
    fontWeight: 600,
    textAlign: 'center',
    padding: '16px 0',
    cursor: 'pointer',
    letterSpacing: '0.02em',
    fontFamily: 'inherit',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: '#111',
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 18px' }}>
        <button
          onClick={onClose}
          aria-label="Close navigation menu"
          style={{ background: 'none', border: 'none', color: '#fff', fontSize: 28, cursor: 'pointer', lineHeight: 1 }}
        >
          ✕
        </button>
      </div>

      {navItems.map((item) => (
        <button key={item} style={navItemStyle} onClick={onClose}>
          {item}
        </button>
      ))}

      <button style={navItemStyle} onClick={onPortalClick}>
        Patient Portal
      </button>

      {secondaryItems.map((item) => (
        <button key={item} style={navItemStyle} onClick={onClose}>
          {item}
        </button>
      ))}

      <div
        style={{
          borderTop: '1px solid #333',
          marginTop: 30,
          padding: '20px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          justifyContent: 'center',
        }}
      >
        {footerLinks.map((l) => (
          <button
            key={l}
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#aaa',
              fontSize: 12,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'inherit',
              padding: '2px 4px',
            }}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ onConsult, onMenuToggle }: { onConsult: () => void; onMenuToggle: () => void }) {
  return (
    <div style={{ background: '#0d0d0d', minHeight: '100vh', maxWidth: 600, margin: '0 auto', position: 'relative' }}>
      {/* Overlay hamburger button on top of the hero image's built-in header */}
      <button
        onClick={onMenuToggle}
        aria-label="Open navigation menu"
        style={{
          position: 'absolute',
          top: 14,
          right: 18,
          zIndex: 10,
          border: '1px solid #c9a84c',
          background: 'transparent',
          padding: '8px 10px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
      </button>

      {/* Exact hero image as uploaded */}
      <img
        src={heroImg}
        alt="Mia Aesthetics — Red, White & Hot Girl Summer, up to 25% off your procedure"
        style={{ width: '100%', display: 'block' }}
      />

      {/* FREE VIRTUAL CONSULTATION button */}
      <div style={{ background: '#0d0d0d', padding: '0 0 40px' }}>
        <button
          onClick={onConsult}
          style={{
            display: 'block',
            width: 'calc(100% - 36px)',
            margin: '0 18px',
            padding: '18px 0',
            background: '#0d0d0d',
            border: '2px solid #fff',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          FREE VIRTUAL CONSULTATION
        </button>
      </div>
    </div>
  );
}

// ─── Shared form styles ───────────────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '16px 14px',
  fontSize: 15,
  border: '1px solid #e0e0e0',
  background: '#f6f6f6',
  borderRadius: 3,
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  color: '#333',
  outline: 'none',
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: 'none',
  WebkitAppearance: 'none',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23666' stroke-width='1.5' fill='none'/%3E%3C/svg%3E\")",
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 14px center',
  cursor: 'pointer',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontWeight: 700,
  fontSize: 15,
  marginBottom: 8,
  color: '#111',
};

const fieldWrap: React.CSSProperties = {
  marginBottom: 20,
};

// ─── Consultation Form (Step 1) ────────────────────────────────────────────────
function ConsultationPage({
  onSubmit,
  onMenuToggle,
}: {
  onSubmit: () => void;
  onMenuToggle: () => void;
}) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'United States',
    zip: '',
    language: '',
    procedure: '',
    textDeals: true,
    emailSpecials: true,
    textReminders: true,
    consentChecked: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setField =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const val =
        e.target.type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : e.target.value;
      setForm((f) => ({ ...f, [k]: val }));
      setErrors((errs) => { const next = { ...errs }; delete next[k]; return next; });
    };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = 'First name is required';
    if (!form.lastName.trim()) next.lastName = 'Last name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    if (!form.phone.trim()) next.phone = 'Phone number is required';
    if (!form.zip.trim()) next.zip = 'Zip code is required';
    if (!form.language) next.language = 'Please choose your language';
    if (!form.procedure) next.procedure = 'Please choose a procedure';
    if (!form.consentChecked) next.consentChecked = 'You must agree to the consent to continue';
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstKey = Object.keys(errs)[0];
      document.getElementById(firstKey)?.focus();
      return;
    }
    onSubmit();
  };

  const errStyle: React.CSSProperties = {
    color: '#c0392b',
    fontSize: 12,
    marginTop: 4,
    display: 'block',
  };

  return (
    <div style={{ background: '#fff', minHeight: '100vh', maxWidth: 600, margin: '0 auto' }}>
      <Header onMenuToggle={onMenuToggle} />
      <div style={{ padding: '32px 20px 0' }}>
        <h1
          style={{
            fontSize: 36,
            fontWeight: 900,
            textAlign: 'center',
            margin: '0 0 12px',
            textTransform: 'uppercase',
            letterSpacing: '0.02em',
            lineHeight: 1.1,
          }}
        >
          FREE VIRTUAL<br />CONSULTATION
        </h1>
        <p style={{ textAlign: 'center', fontWeight: 600, letterSpacing: '0.06em', margin: '6px 0 4px', fontSize: 13, textTransform: 'uppercase' }}>
          OVER 2,000+ 5 STAR REVIEWS
        </p>
        <p style={{ textAlign: 'center', fontWeight: 600, letterSpacing: '0.06em', margin: '0 0 4px', fontSize: 13, textTransform: 'uppercase' }}>
          BOOK YOUR SURGERY TODAY
        </p>
        <p style={{ textAlign: 'center', fontWeight: 800, letterSpacing: '0.04em', margin: '0 0 20px', fontSize: 13, textTransform: 'uppercase' }}>
          FINANCING AVAILABLE
        </p>
        <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '0 0 24px' }} />
      </div>

      <form onSubmit={handleSubmit} noValidate style={{ padding: '0 20px 32px' }}>
        {/* Full Name */}
        <div style={fieldWrap}>
          <label style={labelStyle}>
            Full Name <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <input
            id="firstName"
            style={{ ...inputStyle, marginBottom: 10, borderColor: errors.firstName ? '#c0392b' : '#e0e0e0' }}
            placeholder="First Name"
            value={form.firstName}
            onChange={setField('firstName')}
            aria-required="true"
            aria-describedby={errors.firstName ? 'firstName-err' : undefined}
          />
          {errors.firstName && <span id="firstName-err" role="alert" style={errStyle}>{errors.firstName}</span>}
          <input
            id="lastName"
            style={{ ...inputStyle, borderColor: errors.lastName ? '#c0392b' : '#e0e0e0' }}
            placeholder="Last Name"
            value={form.lastName}
            onChange={setField('lastName')}
            aria-required="true"
            aria-describedby={errors.lastName ? 'lastName-err' : undefined}
          />
          {errors.lastName && <span id="lastName-err" role="alert" style={errStyle}>{errors.lastName}</span>}
        </div>

        {/* Email */}
        <div style={fieldWrap}>
          <label htmlFor="email" style={labelStyle}>
            Email <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            type="email"
            style={{ ...inputStyle, borderColor: errors.email ? '#c0392b' : '#e0e0e0' }}
            placeholder="Type your email"
            value={form.email}
            onChange={setField('email')}
            aria-required="true"
            aria-describedby={errors.email ? 'email-err' : undefined}
          />
          {errors.email && <span id="email-err" role="alert" style={errStyle}>{errors.email}</span>}
        </div>

        {/* Phone */}
        <div style={fieldWrap}>
          <label htmlFor="phone" style={labelStyle}>
            Phone Number <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            style={{ ...inputStyle, borderColor: errors.phone ? '#c0392b' : '#e0e0e0' }}
            placeholder="Enter Phone Number"
            value={form.phone}
            onChange={setField('phone')}
            aria-required="true"
            aria-describedby={errors.phone ? 'phone-err' : undefined}
          />
          {errors.phone && <span id="phone-err" role="alert" style={errStyle}>{errors.phone}</span>}
        </div>

        {/* Country */}
        <div style={fieldWrap}>
          <label htmlFor="country" style={labelStyle}>
            Country <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <select id="country" style={selectStyle} value={form.country} onChange={setField('country')} aria-required="true">
            <option value="United States">United States</option>
            <option value="Canada">Canada</option>
            <option value="Mexico">Mexico</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Zip */}
        <div style={fieldWrap}>
          <label htmlFor="zip" style={labelStyle}>
            Zip Code <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <input
            id="zip"
            style={{ ...inputStyle, borderColor: errors.zip ? '#c0392b' : '#e0e0e0' }}
            placeholder="Enter Zip Code"
            value={form.zip}
            onChange={setField('zip')}
            aria-required="true"
            aria-describedby={errors.zip ? 'zip-err' : undefined}
          />
          {errors.zip && <span id="zip-err" role="alert" style={errStyle}>{errors.zip}</span>}
        </div>

        {/* Language */}
        <div style={fieldWrap}>
          <label htmlFor="language" style={labelStyle}>
            Preferred Language <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <select
            id="language"
            style={{ ...selectStyle, borderColor: errors.language ? '#c0392b' : '#e0e0e0' }}
            value={form.language}
            onChange={setField('language')}
            aria-required="true"
            aria-describedby={errors.language ? 'language-err' : undefined}
          >
            <option value="">Choose Your Language</option>
            <option value="English">English</option>
            <option value="Spanish">Spanish</option>
            <option value="Portuguese">Portuguese</option>
            <option value="French">French</option>
          </select>
          {errors.language && <span id="language-err" role="alert" style={errStyle}>{errors.language}</span>}
        </div>

        {/* Procedure */}
        <div style={fieldWrap}>
          <label htmlFor="procedure" style={labelStyle}>
            What procedure are you interested in? <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <select
            id="procedure"
            style={{ ...selectStyle, borderColor: errors.procedure ? '#c0392b' : '#e0e0e0' }}
            value={form.procedure}
            onChange={setField('procedure')}
            aria-required="true"
            aria-describedby={errors.procedure ? 'procedure-err' : undefined}
          >
            <option value="">Choose a procedure</option>
            <option value="Breast Augmentation">Breast Augmentation</option>
            <option value="Liposuction">Liposuction</option>
            <option value="Brazilian Butt Lift">Brazilian Butt Lift</option>
            <option value="Tummy Tuck">Tummy Tuck</option>
            <option value="Rhinoplasty">Rhinoplasty</option>
            <option value="Other">Other</option>
          </select>
          {errors.procedure && <span id="procedure-err" role="alert" style={errStyle}>{errors.procedure}</span>}
        </div>

        {/* Opt-in checkboxes */}
        {([
          { key: 'textDeals', label: 'Text me the latest deals and promotions**' },
          { key: 'emailSpecials', label: 'Email me the latest specials**' },
          { key: 'textReminders', label: 'Text me appointment reminders**' },
        ] as const).map(({ key, label }) => (
          <div key={key} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
            <input
              type="checkbox"
              id={key}
              checked={form[key] as boolean}
              onChange={setField(key)}
              style={{ marginTop: 2, accentColor: '#3b82f6', width: 18, height: 18, flexShrink: 0, cursor: 'pointer' }}
            />
            <label htmlFor={key} style={{ fontSize: 14, color: '#222', cursor: 'pointer' }}>
              {label}
            </label>
          </div>
        ))}

        {/* Consent text */}
        <p style={{ fontSize: 12, color: '#444', lineHeight: 1.6, margin: '16px 0 16px' }}>
          **By checking this box and submitting this form, I consent by electronic signature to be contacted by Mia
          Aesthetics by live agent, email &amp; automatic telephone dialer for information, offers or advertisements
          via email/ phone call/ text message at the number &amp; email provided. I consent to call recording of all
          phone calls to and with Mia Aesthetics. I am not required to sign this document as a condition to purchase
          any goods or services. I understand that I can revoke this consent at any time by providing notice to Mia
          Aesthetics. Message data rates may apply. Message frequency may vary. To learn more, see our{' '}
          <button style={{ background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', padding: 0, fontSize: 12, fontFamily: 'inherit', textDecoration: 'underline' }}>
            Privacy Policy
          </button>
          ,{' '}
          <button style={{ background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', padding: 0, fontSize: 12, fontFamily: 'inherit', textDecoration: 'underline' }}>
            SMS Terms and Conditions
          </button>
          , and{' '}
          <button style={{ background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', padding: 0, fontSize: 12, fontFamily: 'inherit', textDecoration: 'underline' }}>
            Terms of Use
          </button>
          .
        </p>

        {/* Required consent checkbox */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 24 }}>
          <input
            type="checkbox"
            id="consentChecked"
            checked={form.consentChecked}
            onChange={setField('consentChecked')}
            aria-required="true"
            aria-describedby={errors.consentChecked ? 'consent-err' : undefined}
            style={{ marginTop: 3, accentColor: '#3b82f6', width: 18, height: 18, flexShrink: 0, cursor: 'pointer', borderColor: errors.consentChecked ? '#c0392b' : undefined }}
          />
          <label htmlFor="consentChecked" style={{ fontSize: 13, color: '#222', cursor: 'pointer', lineHeight: 1.5 }}>
            I have read and agree to the consent statement above <span style={{ color: '#c0392b' }}>*</span>
          </label>
        </div>
        {errors.consentChecked && (
          <span id="consent-err" role="alert" style={{ ...errStyle, display: 'block', marginTop: -16, marginBottom: 16 }}>
            {errors.consentChecked}
          </span>
        )}

        <button
          type="submit"
          style={{
            display: 'block',
            width: '60%',
            padding: '18px 0',
            background: '#c9a84c',
            border: 'none',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'inherit',
            borderRadius: 2,
          }}
        >
          SUBMIT
        </button>
      </form>

      {/* Footer */}
      <div style={{ background: '#0d0d0d', padding: '28px 20px', textAlign: 'center' }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ color: '#c9a84c', fontStyle: 'italic', fontWeight: 700, fontSize: 16 }}>mia aesthetics</div>
          <div style={{ color: '#888', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            advanced cosmetic surgery
          </div>
        </div>
        <p style={{ color: '#aaa', fontSize: 12, lineHeight: 1.6 }}>
          © 2026 Mia Aesthetics. All rights reserved. The pictures on this website consist of both models and actual
          patients.
        </p>
      </div>
    </div>
  );
}

// ─── Procedures Form (Step 2) ─────────────────────────────────────────────────
function ProceduresPage({
  onSubmit,
  onMenuToggle,
}: {
  onSubmit: () => void;
  onMenuToggle: () => void;
}) {
  const [procedures, setProcedures] = useState('');
  const [areas, setAreas] = useState('');
  const [desiredTime, setDesiredTime] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [paymentPlan, setPaymentPlan] = useState<'' | 'yes' | 'no'>('');
  const [photos, setPhotos] = useState<{ front: File | null; back: File | null; side: File | null; otherSide: File | null }>({
    front: null, back: null, side: null, otherSide: null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fileRefs = {
    front: useRef<HTMLInputElement>(null),
    back: useRef<HTMLInputElement>(null),
    side: useRef<HTMLInputElement>(null),
    otherSide: useRef<HTMLInputElement>(null),
  };

  const handlePhoto = (key: keyof typeof photos) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setPhotos((p) => ({ ...p, [key]: file }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!procedures.trim()) next.procedures = 'Please describe the procedure(s) you desire';
    if (!areas.trim()) next.areas = 'Please describe areas to improve';
    if (!desiredTime.trim()) next.desiredTime = 'Please enter your desired time for procedure';
    if (!preferredLocation.trim()) next.preferredLocation = 'Please enter your preferred location';
    if (!paymentPlan) next.paymentPlan = 'Please select yes or no for payment plan';
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstKey = Object.keys(errs)[0];
      document.getElementById(firstKey)?.focus();
      return;
    }
    onSubmit();
  };

  const errStyle: React.CSSProperties = { color: '#c0392b', fontSize: 12, marginTop: 4, display: 'block' };

  const photoBoxStyle: React.CSSProperties = {
    border: '1px dashed #bbb',
    background: '#f5f5f5',
    borderRadius: 4,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: 130,
    cursor: 'pointer',
    gap: 8,
    overflow: 'hidden',
  };

  const photoSlots: { key: keyof typeof photos; label: string; ref: React.RefObject<HTMLInputElement | null> }[] = [
    { key: 'front', label: 'Front', ref: fileRefs.front },
    { key: 'back', label: 'Back', ref: fileRefs.back },
    { key: 'side', label: 'Side', ref: fileRefs.side },
    { key: 'otherSide', label: 'Other Side', ref: fileRefs.otherSide },
  ];

  return (
    <div style={{ background: '#fff', minHeight: '100vh', maxWidth: 600, margin: '0 auto' }}>
      <Header onMenuToggle={onMenuToggle} />
      <div style={{ padding: '32px 20px 48px' }}>
        <h1
          style={{
            fontSize: 32,
            fontWeight: 900,
            textAlign: 'center',
            margin: '0 0 28px',
            textTransform: 'uppercase',
            letterSpacing: '0.02em',
            lineHeight: 1.15,
          }}
        >
          PROCEDURES<br />INFORMATION
        </h1>

        <form onSubmit={handleSubmit} noValidate>
          <div style={fieldWrap}>
            <label htmlFor="procedures" style={labelStyle}>
              Procedure(s) you desire <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
            </label>
            <textarea
              id="procedures"
              style={{ ...inputStyle, minHeight: 90, resize: 'vertical', borderColor: errors.procedures ? '#c0392b' : '#e0e0e0' }}
              placeholder="Procedure(s) you desire"
              value={procedures}
              onChange={(e) => { setProcedures(e.target.value); setErrors((x) => { const n = { ...x }; delete n.procedures; return n; }); }}
              aria-required="true"
              aria-describedby={errors.procedures ? 'procedures-err' : undefined}
            />
            {errors.procedures && <span id="procedures-err" role="alert" style={errStyle}>{errors.procedures}</span>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="areas" style={labelStyle}>
              Areas to improve <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
            </label>
            <textarea
              id="areas"
              style={{ ...inputStyle, minHeight: 90, resize: 'vertical', borderColor: errors.areas ? '#c0392b' : '#e0e0e0' }}
              placeholder="Areas to improve"
              value={areas}
              onChange={(e) => { setAreas(e.target.value); setErrors((x) => { const n = { ...x }; delete n.areas; return n; }); }}
              aria-required="true"
              aria-describedby={errors.areas ? 'areas-err' : undefined}
            />
            {errors.areas && <span id="areas-err" role="alert" style={errStyle}>{errors.areas}</span>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="desiredTime" style={labelStyle}>
              Desired time for procedure <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
            </label>
            <input
              id="desiredTime"
              style={{ ...inputStyle, borderColor: errors.desiredTime ? '#c0392b' : '#e0e0e0' }}
              placeholder="Desired time for procedure"
              value={desiredTime}
              onChange={(e) => { setDesiredTime(e.target.value); setErrors((x) => { const n = { ...x }; delete n.desiredTime; return n; }); }}
              aria-required="true"
              aria-describedby={errors.desiredTime ? 'desiredTime-err' : undefined}
            />
            {errors.desiredTime && <span id="desiredTime-err" role="alert" style={errStyle}>{errors.desiredTime}</span>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="preferredLocation" style={labelStyle}>
              Preferred location for procedure <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
            </label>
            <input
              id="preferredLocation"
              style={{ ...inputStyle, borderColor: errors.preferredLocation ? '#c0392b' : '#e0e0e0' }}
              placeholder="Preferred location for procedure"
              value={preferredLocation}
              onChange={(e) => { setPreferredLocation(e.target.value); setErrors((x) => { const n = { ...x }; delete n.preferredLocation; return n; }); }}
              aria-required="true"
              aria-describedby={errors.preferredLocation ? 'preferredLocation-err' : undefined}
            />
            {errors.preferredLocation && <span id="preferredLocation-err" role="alert" style={errStyle}>{errors.preferredLocation}</span>}
          </div>

          {/* Payment plan — required */}
          <div style={{ ...fieldWrap }} id="paymentPlan" aria-describedby={errors.paymentPlan ? 'paymentPlan-err' : undefined}>
            <p style={{ ...labelStyle, marginBottom: 12 }}>
              Interested in payment plan? <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
            </p>
            <div style={{ display: 'flex', gap: 14 }} role="group" aria-label="Payment plan preference">
              {(['yes', 'no'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => { setPaymentPlan(v); setErrors((x) => { const n = { ...x }; delete n.paymentPlan; return n; }); }}
                  aria-pressed={paymentPlan === v}
                  style={{
                    flex: 1,
                    padding: '16px 0',
                    border: `2px solid ${paymentPlan === v ? '#c9a84c' : errors.paymentPlan ? '#c0392b' : '#ddd'}`,
                    background: paymentPlan === v ? '#fdf6e3' : '#f6f6f6',
                    fontWeight: 700,
                    fontSize: 15,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    borderRadius: 3,
                    color: '#222',
                  }}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
            {errors.paymentPlan && (
              <span id="paymentPlan-err" role="alert" style={errStyle}>{errors.paymentPlan}</span>
            )}
          </div>

          {/* Body Assessment */}
          <div style={{ marginBottom: 24 }}>
            <p style={{ ...labelStyle, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              BODY ASSESSMENT
            </p>
            <p style={{ fontSize: 13, color: '#555', marginBottom: 16, lineHeight: 1.5 }}>
              Please send clear photos showing your front, side and back views. You can upload from your gallery or take
              a new photo.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {photoSlots.map(({ key, label, ref }) => (
                <div key={key}>
                  <button
                    type="button"
                    aria-label={`Upload ${label} view photo`}
                    onClick={() => ref.current?.click()}
                    style={{ ...photoBoxStyle, width: '100%', border: '1px dashed #bbb' }}
                  >
                    <input
                      ref={ref}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handlePhoto(key)}
                      aria-label={`${label} photo file input`}
                    />
                    {photos[key] ? (
                      <img
                        src={URL.createObjectURL(photos[key]!)}
                        alt={`${label} view preview`}
                        style={{ width: '100%', height: 130, objectFit: 'cover' }}
                      />
                    ) : (
                      <>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="1.5" aria-hidden="true">
                          <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                        <span style={{ color: '#bbb', fontSize: 13 }}>{label}</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            style={{
              display: 'block',
              width: '100%',
              padding: '18px 0',
              background: '#0d0d0d',
              border: 'none',
              color: '#fff',
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              fontFamily: 'inherit',
              borderRadius: 2,
            }}
          >
            NEXT
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Submitting Screen ─────────────────────────────────────────────────────────
function SubmittingPage() {
  const [dots, setDots] = useState('');
  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 500);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Submitting your form, please wait"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0d0d0d',
        gap: 24,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: 60,
          height: 60,
          border: '4px solid #333',
          borderTop: '4px solid #c9a84c',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <p style={{ color: '#fff', fontSize: 22, fontWeight: 600, letterSpacing: '0.08em' }}>
        Submitting{dots}
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Patient Portal Dashboard ─────────────────────────────────────────────────
function PortalPage({ onMenuToggle, onFillNew }: { onMenuToggle: () => void; onFillNew: () => void }) {
  const cards = [
    {
      id: 'book',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
      title: 'Book Your Appointment',
      subtitle: 'Under Review',
    },
    {
      id: 'chat',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" aria-hidden="true">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      ),
      title: 'Chat with Doctor',
      subtitle: 'Make booking payment to unlock',
    },
    {
      id: 'support',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" />
          <line x1="4.93" y1="4.93" x2="9.17" y2="9.17" />
          <line x1="14.83" y1="14.83" x2="19.07" y2="19.07" />
          <line x1="14.83" y1="9.17" x2="19.07" y2="4.93" />
          <line x1="4.93" y1="19.07" x2="9.17" y2="14.83" />
        </svg>
      ),
      title: 'Support Chat',
      subtitle: 'Get help with your account',
    },
  ];

  return (
    <div style={{ background: '#f5f5f0', minHeight: '100vh', maxWidth: 600, margin: '0 auto' }}>
      <Header onMenuToggle={onMenuToggle} />

      {/* Welcome section */}
      <div style={{ background: '#0d0d0d', padding: '24px 20px 32px' }}>
        <p style={{ color: '#888', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', margin: '0 0 6px' }}>
          PATIENT PORTAL
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{ color: '#fff', fontSize: 30, fontWeight: 800, margin: 0 }}>Welcome, Guest!</h1>
          <button
            aria-label="Notifications"
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: '#222',
              border: '1px solid #444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden="true">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>
        </div>
      </div>

      {/* Cards */}
      <div style={{ padding: '24px 16px' }}>
        {cards.map((card) => (
          <button
            key={card.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              width: '100%',
              background: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '20px 16px',
              marginBottom: 14,
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'inherit',
            }}
            aria-label={`${card.title} — ${card.subtitle}`}
          >
            <div
              aria-hidden="true"
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                background: '#fdf6e3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {card.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>{card.title}</div>
              <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>{card.subtitle}</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        ))}

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            onClick={onFillNew}
            style={{
              background: 'none',
              border: 'none',
              color: '#c9a84c',
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
              fontFamily: 'inherit',
              padding: '8px 0',
            }}
          >
            Fill New Consultation
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<View>('home');
  const [menuOpen, setMenuOpen] = useState(false);

  const goToPortal = () => {
    setMenuOpen(false);
    setView('portal');
    window.scrollTo(0, 0);
  };

  const handleConsultSubmit = () => {
    setView('procedures');
    window.scrollTo(0, 0);
  };

  const handleProceduresSubmit = () => {
    setView('submitting');
    window.scrollTo(0, 0);
    setTimeout(() => {
      setView('portal');
      window.scrollTo(0, 0);
    }, 4000);
  };

  const handleConsultClick = () => {
    setView('consultation');
    window.scrollTo(0, 0);
  };

  return (
    <>
      <NavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} onPortalClick={goToPortal} />
      {view === 'home' && (
        <HomePage onConsult={handleConsultClick} onMenuToggle={() => setMenuOpen(true)} />
      )}
      {view === 'consultation' && (
        <ConsultationPage onSubmit={handleConsultSubmit} onMenuToggle={() => setMenuOpen(true)} />
      )}
      {view === 'procedures' && (
        <ProceduresPage onSubmit={handleProceduresSubmit} onMenuToggle={() => setMenuOpen(true)} />
      )}
      {view === 'submitting' && <SubmittingPage />}
      {view === 'portal' && (
        <PortalPage onMenuToggle={() => setMenuOpen(true)} onFillNew={handleConsultClick} />
      )}
    </>
  );
}
