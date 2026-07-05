import { useState, useEffect, useRef, useCallback } from 'react';
import heroImg from '@assets/IMG_5439_1783290806818.jpeg';

// ─── Types ────────────────────────────────────────────────────────────────────
type View = 'home' | 'consultation' | 'procedures' | 'submitting' | 'portal' | 'admin';
type Lang = 'en' | 'es';

interface PatientRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  zip: string;
  language: string;
  procedure: string;
  procedures: string;
  areas: string;
  desiredTime: string;
  preferredLocation: string;
  paymentPlan: 'yes' | 'no';
  // Admin-managed
  price: string;
  chatApproved: boolean;
  whatsappDoctor: string;
  whatsappSupport: string;
  submittedAt: string;
}

interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  password: string;
}

interface BeforeAfterItem {
  id: string;
  name: string;
  imageDataUrl: string;
  visible: boolean;
}

interface AdminSettings {
  procedures: string[];
  generalPrice: string;
  beforeAfter: BeforeAfterItem[];
  bannerDataUrl: string | null;
  shopLink: string;
  creatorHubLink: string;
}

// ─── Storage helpers ──────────────────────────────────────────────────────────
function loadStorage<T>(key: string, def: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? def; }
  catch { return def; }
}
function saveStorage(key: string, val: unknown) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* quota */ }
}

const DEFAULT_PROCEDURES = [
  'Breast Augmentation', 'Liposuction', 'Brazilian Butt Lift',
  'Tummy Tuck', 'Rhinoplasty', 'Other',
];
const DEFAULT_SETTINGS: AdminSettings = {
  procedures: DEFAULT_PROCEDURES,
  generalPrice: '',
  beforeAfter: [],
  bannerDataUrl: null,
  shopLink: '',
  creatorHubLink: '',
};

// ─── Translations ─────────────────────────────────────────────────────────────
const ES: Record<string, string> = {
  'FREE VIRTUAL CONSULTATION': 'CONSULTA VIRTUAL GRATUITA',
  'OVER 2,000+ 5 STAR REVIEWS': 'MÁS DE 2,000+ RESEÑAS DE 5 ESTRELLAS',
  'BOOK YOUR SURGERY TODAY': 'RESERVA TU CIRUGÍA HOY',
  'FINANCING AVAILABLE': 'FINANCIAMIENTO DISPONIBLE',
  'Full Name': 'Nombre Completo',
  'First Name': 'Nombre',
  'Last Name': 'Apellido',
  'Email': 'Correo Electrónico',
  'Type your email': 'Escribe tu correo',
  'Phone Number': 'Número de Teléfono',
  'Enter Phone Number': 'Ingresa tu número de teléfono',
  'Country': 'País',
  'United States': 'Estados Unidos',
  'Zip Code': 'Código Postal',
  'Enter Zip Code': 'Ingresa tu código postal',
  'Preferred Language': 'Idioma Preferido',
  'Choose Your Language': 'Elige tu idioma',
  'English': 'Inglés',
  'Spanish': 'Español',
  'What procedure are you interested in?': '¿Qué procedimiento te interesa?',
  'Choose a procedure': 'Elige un procedimiento',
  'SUBMIT': 'ENVIAR',
  'NEXT': 'SIGUIENTE',
  'Submitting': 'Enviando',
  'PROCEDURES INFORMATION': 'INFORMACIÓN DE PROCEDIMIENTOS',
  'Procedure(s) you desire': 'Procedimiento(s) que deseas',
  'Areas to improve': 'Áreas a mejorar',
  'Desired time for procedure': 'Tiempo deseado para el procedimiento',
  'Preferred location for procedure': 'Ubicación preferida para el procedimiento',
  'Interested in payment plan?': '¿Interesado en plan de pagos?',
  'Yes': 'Sí',
  'No': 'No',
  'BODY ASSESSMENT': 'EVALUACIÓN CORPORAL',
  'Please send clear photos showing your front, side and back views. You can upload from your gallery or take a new photo.':
    'Por favor envía fotos claras de tu vista frontal, lateral y posterior. Puedes subir desde tu galería o tomar una nueva foto.',
  'Front': 'Frente',
  'Back': 'Atrás',
  'Side': 'Lado',
  'Other Side': 'Otro Lado',
  'Welcome': 'Bienvenido',
  'PATIENT PORTAL': 'PORTAL DEL PACIENTE',
  'Book Your Appointment': 'Reserva tu Cita',
  'Under Review': 'En Revisión',
  'Chat with Doctor': 'Chatear con el Doctor',
  'Support Chat': 'Chat de Soporte',
  'Get help with your account': 'Obtén ayuda con tu cuenta',
  'Fill New Consultation': 'Llenar Nueva Consulta',
  'Procedures': 'Procedimientos',
  'Locations': 'Ubicaciones',
  'Surgeons': 'Cirujanos',
  'Careers': 'Carreras',
  'FAQs': 'Preguntas Frecuentes',
  'Before & After': 'Antes y Después',
  'Patient Portal': 'Portal del Paciente',
  'Our Story': 'Nuestra Historia',
  'Foundation': 'Fundación',
  'Shop': 'Tienda',
  'Creator Hub': 'Centro de Creadores',
  'Book your appointment to chat with your doctor': 'Reserva tu cita para chatear con tu doctor',
  'I have read and agree to the consent statement above': 'He leído y acepto la declaración de consentimiento anterior',
  'Text me the latest deals and promotions**': 'Envíame las últimas ofertas y promociones por SMS**',
  'Email me the latest specials**': 'Envíame las últimas ofertas por correo**',
  'Text me appointment reminders**': 'Envíame recordatorios de citas por SMS**',
  'Not available at the moment': 'No disponible en este momento',
  'Login': 'Iniciar Sesión',
  'Sign Up': 'Registrarse',
  'Password': 'Contraseña',
  'Confirm Password': 'Confirmar Contraseña',
  'Email or password incorrect': 'Correo o contraseña incorrectos',
  'Passwords do not match': 'Las contraseñas no coinciden',
  'Email already registered': 'Correo ya registrado',
  'My Consultation': 'Mi Consulta',
  'Procedure': 'Procedimiento',
  'Submitted': 'Enviado',
  'Price Quote': 'Cotización de Precio',
  'Make booking payment to unlock': 'Realiza el pago de reserva para desbloquear',
};

function makeT(lang: Lang) {
  return (key: string) => (lang === 'es' ? (ES[key] ?? key) : key);
}

// ─── Shared styles ─────────────────────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '16px 14px', fontSize: 15,
  border: '1px solid #e0e0e0', background: '#f6f6f6', borderRadius: 3,
  boxSizing: 'border-box', fontFamily: 'inherit', color: '#333', outline: 'none',
};
const selectStyle: React.CSSProperties = {
  ...inputStyle, appearance: 'none', WebkitAppearance: 'none',
  backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23666' stroke-width='1.5' fill='none'/%3E%3C/svg%3E\")",
  backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center', cursor: 'pointer',
};
const labelStyle: React.CSSProperties = { display: 'block', fontWeight: 700, fontSize: 15, marginBottom: 8, color: '#111' };
const fieldWrap: React.CSSProperties = { marginBottom: 20 };
const errStyle: React.CSSProperties = { color: '#c0392b', fontSize: 12, marginTop: 4, display: 'block' };

// ─── Header ───────────────────────────────────────────────────────────────────
function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  return (
    <header style={{ background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 38, height: 38, background: '#c9a84c', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#fff', fontSize: 20, fontStyle: 'italic', fontWeight: 700 }}>S</span>
        </div>
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: '0.02em' }}>mia aesthetics<sup style={{ fontSize: 9, fontWeight: 400 }}>®</sup></div>
          <div style={{ color: '#aaa', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase' }}>advanced cosmetic surgery</div>
        </div>
      </div>
      <button onClick={onMenuToggle} aria-label="Open navigation menu" style={{ border: '1px solid #c9a84c', background: 'transparent', padding: '8px 10px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
      </button>
    </header>
  );
}

// ─── NavDrawer ────────────────────────────────────────────────────────────────
const LOCATIONS = ['Atlanta','Austin','Baltimore','Charlotte','Chicago','Dallas','Denver','Houston','Las Vegas','Miami','New York City','Phoenix','Tampa'];
const SURGEONS = ['Nia Banks, MD','Joel Bronstein, MD','Gregory Caputy, MD','Rambod Charepoo, MD','Sola Fasusi, MD','Kerry Fine, DO','Abel Giorgis, MD','David Gray, MD','Michael Gross, MD','Shady Hayek, MD','Jeffrey Horowitz, MD','Kent Hughes, MD','Aviv Kramer, MD','Derek Lou, MD','Martin Morse, MD','Marc Orlando, MD','Maria Patino, MD','Aneesh Penukonda, MD','John Poser, MD','Arthur Roze, DO','Marc Sarcia, MD','Robert Schnarrs, MD','Carlton Scroggins, MD','Tamer Shtayyeh, DO','Dana Towle, MD','Fredrick Valauri, MD','Steven Vuu, MD','Xiaoti Xu, MD','Patty Young, MD','Georgios Ziakas, MD'];

function NavDrawer({
  open, onClose, onPortalClick, lang, settings, currentUser, onLogin, onSignup, patients,
}: {
  open: boolean;
  onClose: () => void;
  onPortalClick: () => void;
  lang: Lang;
  settings: AdminSettings;
  currentUser: AuthUser | null;
  onLogin: (user: AuthUser) => void;
  onSignup: (user: AuthUser) => void;
  patients: PatientRecord[];
}) {
  const t = makeT(lang);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [signupMode, setSignupMode] = useState(false);
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPw, setSignupPw] = useState('');
  const [signupPw2, setSignupPw2] = useState('');
  const [signupErr, setSignupErr] = useState('');
  const [linkMsg, setLinkMsg] = useState('');

  const authUsers: AuthUser[] = loadStorage('mia_users', []);

  if (!open) return null;

  const toggle = (key: string) => setExpanded((e) => (e === key ? null : key));

  const navItemStyle: React.CSSProperties = {
    display: 'flex', width: '100%', background: 'none', border: 'none',
    color: '#fff', fontSize: 22, fontWeight: 600, textAlign: 'left',
    padding: '14px 24px', cursor: 'pointer', letterSpacing: '0.02em',
    fontFamily: 'inherit', alignItems: 'center', justifyContent: 'space-between',
  };
  const subItemStyle: React.CSSProperties = {
    display: 'block', color: '#ccc', fontSize: 16, padding: '8px 40px',
    fontFamily: 'inherit',
  };
  const expandIcon = (key: string) => (
    <span style={{ fontSize: 16, color: '#c9a84c', transition: 'transform 0.2s', transform: expanded === key ? 'rotate(180deg)' : 'rotate(0deg)', display: 'inline-block' }}>▾</span>
  );

  const handleLogin = () => {
    const user = authUsers.find((u) => u.email.toLowerCase() === loginEmail.toLowerCase() && u.password === loginPw);
    if (!user) { setLoginErr(t('Email or password incorrect')); return; }
    onLogin(user);
    onPortalClick();
  };

  const handleSignup = () => {
    if (signupPw !== signupPw2) { setSignupErr(t('Passwords do not match')); return; }
    if (authUsers.find((u) => u.email.toLowerCase() === signupEmail.toLowerCase())) {
      setSignupErr(t('Email already registered')); return;
    }
    const newUser: AuthUser = { id: Date.now().toString(), fullName: signupName, email: signupEmail, password: signupPw };
    const updated = [...authUsers, newUser];
    saveStorage('mia_users', updated);
    onSignup(newUser);
    onPortalClick();
  };

  const handleExternalLink = (url: string) => {
    if (!url) { setLinkMsg(t('Not available at the moment')); setTimeout(() => setLinkMsg(''), 3000); return; }
    window.open(url, '_blank');
  };

  const visibleBA = settings.beforeAfter.filter((b) => b.imageDataUrl);

  return (
    <div role="dialog" aria-modal="true" aria-label="Navigation menu" style={{ position: 'fixed', inset: 0, zIndex: 200, background: '#111', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 18px' }}>
        <button onClick={onClose} aria-label="Close navigation menu" style={{ background: 'none', border: 'none', color: '#fff', fontSize: 28, cursor: 'pointer', lineHeight: 1 }}>✕</button>
      </div>

      {linkMsg && (
        <div style={{ background: '#c9a84c', color: '#fff', textAlign: 'center', padding: '10px 20px', fontSize: 14, fontWeight: 600 }}>{linkMsg}</div>
      )}

      {/* Procedures */}
      <button style={navItemStyle} onClick={onClose}>{t('Procedures')}</button>

      {/* Locations */}
      <button style={navItemStyle} onClick={() => toggle('locations')}>
        {t('Locations')} {expandIcon('locations')}
      </button>
      {expanded === 'locations' && (
        <div style={{ background: '#1a1a1a', paddingBottom: 8 }}>
          {LOCATIONS.map((loc) => <span key={loc} style={subItemStyle}>{loc}</span>)}
        </div>
      )}

      {/* Surgeons */}
      <button style={navItemStyle} onClick={() => toggle('surgeons')}>
        {t('Surgeons')} {expandIcon('surgeons')}
      </button>
      {expanded === 'surgeons' && (
        <div style={{ background: '#1a1a1a', paddingBottom: 8 }}>
          {SURGEONS.map((s) => <span key={s} style={subItemStyle}>{s}</span>)}
        </div>
      )}

      {/* Before & After */}
      <button style={navItemStyle} onClick={() => toggle('beforeafter')}>
        {t('Before & After')} {expandIcon('beforeafter')}
      </button>
      {expanded === 'beforeafter' && (
        <div style={{ background: '#1a1a1a', padding: '12px 24px 16px' }}>
          {visibleBA.length === 0 && <span style={{ color: '#888', fontSize: 14 }}>No procedures added yet.</span>}
          {visibleBA.map((item) => (
            <div key={item.id} style={{ marginBottom: 20 }}>
              <div style={{ color: '#c9a84c', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{item.name}</div>
              <img src={item.imageDataUrl} alt={item.name + ' before and after'} style={{ width: '100%', borderRadius: 8, maxHeight: 260, objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      )}

      {/* Patient Portal */}
      <button style={navItemStyle} onClick={() => { if (currentUser) { onPortalClick(); } else { toggle('portal'); } }}>
        {t('Patient Portal')} {!currentUser && expandIcon('portal')}
      </button>
      {expanded === 'portal' && !currentUser && (
        <div style={{ background: '#1a1a1a', padding: '16px 24px' }}>
          {!signupMode ? (
            <>
              <p style={{ color: '#aaa', fontSize: 13, marginBottom: 14 }}>{t('Login')}</p>
              <input type="email" placeholder={t('Email')} value={loginEmail} onChange={(e) => { setLoginEmail(e.target.value); setLoginErr(''); }}
                style={{ ...inputStyle, marginBottom: 10, background: '#222', color: '#fff', border: '1px solid #444' }} />
              <input type="password" placeholder={t('Password')} value={loginPw} onChange={(e) => { setLoginPw(e.target.value); setLoginErr(''); }}
                style={{ ...inputStyle, marginBottom: 10, background: '#222', color: '#fff', border: '1px solid #444' }} />
              {loginErr && <span style={{ ...errStyle, color: '#ff6b6b' }}>{loginErr}</span>}
              <button onClick={handleLogin} style={{ width: '100%', padding: '14px', background: '#c9a84c', border: 'none', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', borderRadius: 3, marginTop: 8, fontFamily: 'inherit' }}>
                {t('Login')}
              </button>
              <button onClick={() => { setSignupMode(true); setLoginErr(''); }} style={{ width: '100%', padding: '12px', background: 'none', border: '1px solid #555', color: '#fff', fontSize: 14, cursor: 'pointer', borderRadius: 3, marginTop: 10, fontFamily: 'inherit' }}>
                {t('Sign Up')}
              </button>
            </>
          ) : (
            <>
              <p style={{ color: '#aaa', fontSize: 13, marginBottom: 14 }}>{t('Sign Up')}</p>
              <input placeholder={t('Full Name')} value={signupName} onChange={(e) => { setSignupName(e.target.value); setSignupErr(''); }}
                style={{ ...inputStyle, marginBottom: 10, background: '#222', color: '#fff', border: '1px solid #444' }} />
              <input type="email" placeholder={t('Email')} value={signupEmail} onChange={(e) => { setSignupEmail(e.target.value); setSignupErr(''); }}
                style={{ ...inputStyle, marginBottom: 10, background: '#222', color: '#fff', border: '1px solid #444' }} />
              <input type="password" placeholder={t('Password')} value={signupPw} onChange={(e) => { setSignupPw(e.target.value); setSignupErr(''); }}
                style={{ ...inputStyle, marginBottom: 10, background: '#222', color: '#fff', border: '1px solid #444' }} />
              <input type="password" placeholder={t('Confirm Password')} value={signupPw2} onChange={(e) => { setSignupPw2(e.target.value); setSignupErr(''); }}
                style={{ ...inputStyle, marginBottom: 10, background: '#222', color: '#fff', border: '1px solid #444' }} />
              {signupErr && <span style={{ ...errStyle, color: '#ff6b6b' }}>{signupErr}</span>}
              <button onClick={handleSignup} style={{ width: '100%', padding: '14px', background: '#c9a84c', border: 'none', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', borderRadius: 3, marginTop: 8, fontFamily: 'inherit' }}>
                {t('Sign Up')}
              </button>
              <button onClick={() => { setSignupMode(false); setSignupErr(''); }} style={{ width: '100%', padding: '12px', background: 'none', border: '1px solid #555', color: '#fff', fontSize: 14, cursor: 'pointer', borderRadius: 3, marginTop: 10, fontFamily: 'inherit' }}>
                ← Back to {t('Login')}
              </button>
            </>
          )}
        </div>
      )}

      {/* Our Story */}
      <button style={navItemStyle} onClick={() => toggle('story')}>
        {t('Our Story')} {expandIcon('story')}
      </button>
      {expanded === 'story' && (
        <div style={{ background: '#1a1a1a', padding: '14px 24px 18px' }}>
          <p style={{ color: '#ccc', fontSize: 15, lineHeight: 1.7 }}>
            {lang === 'es'
              ? 'En Mia Aesthetics Surgery Clinic, estamos comprometidos a brindar una atención estética excepcional a través de técnicas quirúrgicas avanzadas, planes de tratamiento personalizados y un enfoque centrado en el paciente. Nuestra misión es ayudar a cada cliente a lograr resultados naturales y refinados con confianza y seguridad al frente.'
              : 'At Mia Aesthetics Surgery Clinic, we are committed to delivering exceptional aesthetic care through advanced surgical techniques, personalized treatment plans, and a patient-centered approach. Our mission is to help every client achieve natural, refined results with confidence and safety at the forefront.'}
          </p>
        </div>
      )}

      {/* Foundation */}
      <button style={navItemStyle} onClick={() => toggle('foundation')}>
        {t('Foundation')} {expandIcon('foundation')}
      </button>
      {expanded === 'foundation' && (
        <div style={{ background: '#1a1a1a', padding: '14px 24px 18px' }}>
          <p style={{ color: '#ccc', fontSize: 15, lineHeight: 1.7 }}>
            {lang === 'es'
              ? 'Mia Aesthetics fue fundada en 2017 en Miami, Florida, con la visión de hacer la cirugía cosmética más accesible manteniendo altos estándares de atención médica. Lo que comenzó como una sola práctica creció rápidamente hasta convertirse en una red de cirugía plástica de múltiples ubicaciones en todo Estados Unidos. Hoy, Mia Aesthetics es reconocida como un nombre líder en cirugía cosmética.'
              : 'Mia Aesthetics was founded in 2017 in Miami, Florida, with a vision to make cosmetic surgery more accessible while maintaining high standards of medical care. What began as a single practice quickly grew into a multi-location plastic surgery network across the United States. Built on a foundation of board-certified surgeons, advanced techniques, and patient-focused care, the organization expanded in response to growing demand for safe, high-quality aesthetic procedures such as liposuction, body contouring, and breast surgery. Today, Mia Aesthetics is recognized as a leading name in cosmetic surgery, combining medical expertise with modern surgical innovation to serve patients nationwide.'}
          </p>
        </div>
      )}

      {/* Shop */}
      <button style={navItemStyle} onClick={() => handleExternalLink(settings.shopLink)}>
        {t('Shop')}
      </button>

      {/* Creator Hub */}
      <button style={navItemStyle} onClick={() => handleExternalLink(settings.creatorHubLink)}>
        {t('Creator Hub')}
      </button>

      {/* Careers */}
      <button style={navItemStyle} onClick={onClose}>{t('Careers')}</button>

      {/* FAQs */}
      <button style={navItemStyle} onClick={onClose}>{t('FAQs')}</button>

      <div style={{ borderTop: '1px solid #333', margin: '20px 0', padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {['Privacy Policy','Patient Privacy Practices','Terms & Conditions','Terms of Use','SMS Terms & Conditions','Your Privacy Choices'].map((l) => (
          <button key={l} onClick={onClose} style={{ background: 'none', border: 'none', color: '#aaa', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit', padding: '2px 4px' }}>{l}</button>
        ))}
      </div>
    </div>
  );
}

// ─── Home Page ─────────────────────────────────────────────────────────────────
function HomePage({ onConsult, onMenuToggle, lang, settings }: {
  onConsult: () => void;
  onMenuToggle: () => void;
  lang: Lang;
  settings: AdminSettings;
}) {
  const t = makeT(lang);
  const visibleBA = settings.beforeAfter.filter((b) => b.visible && b.imageDataUrl);

  return (
    <div style={{ background: '#0d0d0d', minHeight: '100vh', maxWidth: 600, margin: '0 auto', position: 'relative' }}>
      <button onClick={onMenuToggle} aria-label="Open navigation menu" style={{
        position: 'absolute', top: 14, right: 18, zIndex: 10,
        border: '1px solid #c9a84c', background: 'transparent', padding: '8px 10px',
        cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4,
      }}>
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
        <span style={{ display: 'block', width: 22, height: 2, background: '#fff' }} />
      </button>

      {/* Hero / promotional banner */}
      <img
        src={settings.bannerDataUrl ?? heroImg}
        alt="Mia Aesthetics — promotional banner"
        style={{ width: '100%', display: 'block' }}
      />

      {/* FREE VIRTUAL CONSULTATION button */}
      <div style={{ background: '#0d0d0d', padding: '0 0 24px' }}>
        <button onClick={onConsult} style={{
          display: 'block', width: 'calc(100% - 36px)', margin: '0 18px',
          padding: '18px 0', background: '#0d0d0d', border: '2px solid #fff',
          color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: '0.12em',
          textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          {t('FREE VIRTUAL CONSULTATION')}
        </button>
      </div>

      {/* Before & After cards shown under button (admin-toggled) */}
      {visibleBA.length > 0 && (
        <div style={{ padding: '0 18px 32px' }}>
          <h2 style={{ color: '#c9a84c', fontWeight: 700, fontSize: 18, letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 16px', textAlign: 'center' }}>
            {t('Before & After')}
          </h2>
          {visibleBA.map((item) => (
            <div key={item.id} style={{ marginBottom: 20 }}>
              <div style={{ color: '#fff', fontWeight: 600, fontSize: 15, marginBottom: 8 }}>{item.name}</div>
              <img src={item.imageDataUrl} alt={item.name} style={{ width: '100%', borderRadius: 8, display: 'block' }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Consultation Page (Step 1) ───────────────────────────────────────────────
function ConsultationPage({ onSubmit, onMenuToggle, lang, settings, onAdminAccess }: {
  onSubmit: (data: Partial<PatientRecord>) => void;
  onMenuToggle: () => void;
  lang: Lang;
  settings: AdminSettings;
  onAdminAccess: () => void;
}) {
  const t = makeT(lang);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    country: 'United States', zip: '', language: lang === 'es' ? 'Spanish' : '',
    procedure: '', textDeals: true, emailSpecials: true, textReminders: true, consentChecked: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setField = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const val = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
    setErrors((errs) => { const next = { ...errs }; delete next[k]; return next; });
    // Admin secret trigger on lastName
    if (k === 'lastName' && typeof val === 'string' && val === 'adminyoume2205') {
      onAdminAccess();
    }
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
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    onSubmit({
      firstName: form.firstName, lastName: form.lastName, email: form.email,
      phone: form.phone, country: form.country, zip: form.zip,
      language: form.language, procedure: form.procedure,
    });
  };

  return (
    <div style={{ background: '#fff', minHeight: '100vh', maxWidth: 600, margin: '0 auto' }}>
      <Header onMenuToggle={onMenuToggle} />
      <div style={{ padding: '32px 20px 0' }}>
        <h1 style={{ fontSize: 36, fontWeight: 900, textAlign: 'center', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.02em', lineHeight: 1.1 }}>
          {lang === 'es' ? <>CONSULTA VIRTUAL<br />GRATUITA</> : <>FREE VIRTUAL<br />CONSULTATION</>}
        </h1>
        <p style={{ textAlign: 'center', fontWeight: 600, letterSpacing: '0.06em', margin: '6px 0 4px', fontSize: 13, textTransform: 'uppercase' }}>{t('OVER 2,000+ 5 STAR REVIEWS')}</p>
        <p style={{ textAlign: 'center', fontWeight: 600, letterSpacing: '0.06em', margin: '0 0 4px', fontSize: 13, textTransform: 'uppercase' }}>{t('BOOK YOUR SURGERY TODAY')}</p>
        <p style={{ textAlign: 'center', fontWeight: 800, letterSpacing: '0.04em', margin: '0 0 20px', fontSize: 13, textTransform: 'uppercase' }}>{t('FINANCING AVAILABLE')}</p>
        <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '0 0 24px' }} />
      </div>

      <form onSubmit={handleSubmit} noValidate style={{ padding: '0 20px 32px' }}>
        {/* Full Name */}
        <div style={fieldWrap}>
          <label style={labelStyle}>{t('Full Name')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
          <input id="firstName" style={{ ...inputStyle, marginBottom: 10, borderColor: errors.firstName ? '#c0392b' : '#e0e0e0' }}
            placeholder={t('First Name')} value={form.firstName} onChange={setField('firstName')} aria-required="true" />
          {errors.firstName && <span role="alert" style={errStyle}>{errors.firstName}</span>}
          <input id="lastName" style={{ ...inputStyle, borderColor: errors.lastName ? '#c0392b' : '#e0e0e0' }}
            placeholder={t('Last Name')} value={form.lastName} onChange={setField('lastName')} aria-required="true" />
          {errors.lastName && <span role="alert" style={errStyle}>{errors.lastName}</span>}
        </div>

        {/* Email */}
        <div style={fieldWrap}>
          <label htmlFor="email" style={labelStyle}>{t('Email')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
          <input id="email" type="email" style={{ ...inputStyle, borderColor: errors.email ? '#c0392b' : '#e0e0e0' }}
            placeholder={t('Type your email')} value={form.email} onChange={setField('email')} aria-required="true" />
          {errors.email && <span role="alert" style={errStyle}>{errors.email}</span>}
        </div>

        {/* Phone */}
        <div style={fieldWrap}>
          <label htmlFor="phone" style={labelStyle}>{t('Phone Number')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
          <input id="phone" type="tel" style={{ ...inputStyle, borderColor: errors.phone ? '#c0392b' : '#e0e0e0' }}
            placeholder={t('Enter Phone Number')} value={form.phone} onChange={setField('phone')} aria-required="true" />
          {errors.phone && <span role="alert" style={errStyle}>{errors.phone}</span>}
        </div>

        {/* Country */}
        <div style={fieldWrap}>
          <label htmlFor="country" style={labelStyle}>{t('Country')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
          <select id="country" style={selectStyle} value={form.country} onChange={setField('country')} aria-required="true">
            <option value="United States">{t('United States')}</option>
            <option value="Canada">Canada</option>
            <option value="Mexico">Mexico</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Zip */}
        <div style={fieldWrap}>
          <label htmlFor="zip" style={labelStyle}>{t('Zip Code')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
          <input id="zip" style={{ ...inputStyle, borderColor: errors.zip ? '#c0392b' : '#e0e0e0' }}
            placeholder={t('Enter Zip Code')} value={form.zip} onChange={setField('zip')} aria-required="true" />
          {errors.zip && <span role="alert" style={errStyle}>{errors.zip}</span>}
        </div>

        {/* Language */}
        <div style={fieldWrap}>
          <label htmlFor="language" style={labelStyle}>{t('Preferred Language')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
          <select id="language" style={{ ...selectStyle, borderColor: errors.language ? '#c0392b' : '#e0e0e0' }}
            value={form.language} onChange={setField('language')} aria-required="true">
            <option value="">{t('Choose Your Language')}</option>
            <option value="English">{t('English')}</option>
            <option value="Spanish">{t('Spanish')}</option>
          </select>
          {errors.language && <span role="alert" style={errStyle}>{errors.language}</span>}
        </div>

        {/* Procedure */}
        <div style={fieldWrap}>
          <label htmlFor="procedure" style={labelStyle}>
            {t('What procedure are you interested in?')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span>
          </label>
          <select id="procedure" style={{ ...selectStyle, borderColor: errors.procedure ? '#c0392b' : '#e0e0e0' }}
            value={form.procedure} onChange={setField('procedure')} aria-required="true">
            <option value="">{t('Choose a procedure')}</option>
            {settings.procedures.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          {errors.procedure && <span role="alert" style={errStyle}>{errors.procedure}</span>}
        </div>

        {/* Opt-ins */}
        {([
          { key: 'textDeals' as const, label: t('Text me the latest deals and promotions**') },
          { key: 'emailSpecials' as const, label: t('Email me the latest specials**') },
          { key: 'textReminders' as const, label: t('Text me appointment reminders**') },
        ]).map(({ key, label }) => (
          <div key={key} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
            <input type="checkbox" id={key} checked={form[key] as boolean} onChange={setField(key)}
              style={{ marginTop: 2, accentColor: '#3b82f6', width: 18, height: 18, flexShrink: 0, cursor: 'pointer' }} />
            <label htmlFor={key} style={{ fontSize: 14, color: '#222', cursor: 'pointer' }}>{label}</label>
          </div>
        ))}

        {/* Consent text */}
        <p style={{ fontSize: 12, color: '#444', lineHeight: 1.6, margin: '16px 0 16px' }}>
          **By checking this box and submitting this form, I consent by electronic signature to be contacted by Mia Aesthetics by live agent, email &amp; automatic telephone dialer for information, offers or advertisements via email/phone call/text message at the number &amp; email provided. Message data rates may apply.
        </p>

        {/* Required consent checkbox */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
          <input type="checkbox" id="consentChecked" checked={form.consentChecked} onChange={setField('consentChecked')}
            aria-required="true" style={{ marginTop: 3, accentColor: '#3b82f6', width: 18, height: 18, flexShrink: 0, cursor: 'pointer' }} />
          <label htmlFor="consentChecked" style={{ fontSize: 13, color: '#222', cursor: 'pointer', lineHeight: 1.5 }}>
            {t('I have read and agree to the consent statement above')} <span style={{ color: '#c0392b' }}>*</span>
          </label>
        </div>
        {errors.consentChecked && <span role="alert" style={{ ...errStyle, marginBottom: 16, display: 'block' }}>{errors.consentChecked}</span>}

        <button type="submit" style={{ display: 'block', width: '60%', padding: '18px 0', background: '#c9a84c', border: 'none', color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit', borderRadius: 2, marginTop: 16 }}>
          {t('SUBMIT')}
        </button>
      </form>

      <div style={{ background: '#0d0d0d', padding: '28px 20px', textAlign: 'center' }}>
        <div style={{ color: '#c9a84c', fontStyle: 'italic', fontWeight: 700, fontSize: 16 }}>mia aesthetics</div>
        <div style={{ color: '#888', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase' }}>advanced cosmetic surgery</div>
        <p style={{ color: '#aaa', fontSize: 12, lineHeight: 1.6, marginTop: 10 }}>© 2026 Mia Aesthetics. All rights reserved.</p>
      </div>
    </div>
  );
}

// ─── Procedures Page (Step 2) ─────────────────────────────────────────────────
function ProceduresPage({ onSubmit, onMenuToggle, lang }: {
  onSubmit: (data: Partial<PatientRecord>) => void;
  onMenuToggle: () => void;
  lang: Lang;
}) {
  const t = makeT(lang);
  const [procedures, setProcedures] = useState('');
  const [areas, setAreas] = useState('');
  const [desiredTime, setDesiredTime] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [paymentPlan, setPaymentPlan] = useState<'' | 'yes' | 'no'>('');
  const [photoUrls, setPhotoUrls] = useState<{ front: string | null; back: string | null; side: string | null; otherSide: string | null }>({ front: null, back: null, side: null, otherSide: null });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRefs = { front: useRef<HTMLInputElement>(null), back: useRef<HTMLInputElement>(null), side: useRef<HTMLInputElement>(null), otherSide: useRef<HTMLInputElement>(null) };

  // Revoke object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      Object.values(photoUrls).forEach((url) => { if (url) URL.revokeObjectURL(url); });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePhoto = (key: keyof typeof photoUrls) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setPhotoUrls((prev) => {
      if (prev[key]) URL.revokeObjectURL(prev[key]!);
      return { ...prev, [key]: file ? URL.createObjectURL(file) : null };
    });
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
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    onSubmit({ procedures, areas, desiredTime, preferredLocation, paymentPlan: paymentPlan as 'yes' | 'no' });
  };

  const photoBoxStyle: React.CSSProperties = { border: '1px dashed #bbb', background: '#f5f5f5', borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 130, cursor: 'pointer', gap: 8, overflow: 'hidden' };
  const photoSlots: { key: keyof typeof photoUrls; label: string; ref: React.RefObject<HTMLInputElement | null> }[] = [
    { key: 'front', label: t('Front'), ref: fileRefs.front },
    { key: 'back', label: t('Back'), ref: fileRefs.back },
    { key: 'side', label: t('Side'), ref: fileRefs.side },
    { key: 'otherSide', label: t('Other Side'), ref: fileRefs.otherSide },
  ];

  return (
    <div style={{ background: '#fff', minHeight: '100vh', maxWidth: 600, margin: '0 auto' }}>
      <Header onMenuToggle={onMenuToggle} />
      <div style={{ padding: '32px 20px 48px' }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, textAlign: 'center', margin: '0 0 28px', textTransform: 'uppercase', letterSpacing: '0.02em', lineHeight: 1.15 }}>
          {lang === 'es' ? 'INFORMACIÓN DE\nPROCEDIMIENTOS' : 'PROCEDURES\nINFORMATION'}
        </h1>
        <form onSubmit={handleSubmit} noValidate>
          {[
            { id: 'procedures', label: t('Procedure(s) you desire'), val: procedures, set: setProcedures },
            { id: 'areas', label: t('Areas to improve'), val: areas, set: setAreas },
            { id: 'desiredTime', label: t('Desired time for procedure'), val: desiredTime, set: setDesiredTime },
            { id: 'preferredLocation', label: t('Preferred location for procedure'), val: preferredLocation, set: setPreferredLocation },
          ].map(({ id, label, val, set }) => (
            <div key={id} style={fieldWrap}>
              <label htmlFor={id} style={labelStyle}>{label} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></label>
              <textarea id={id} style={{ ...inputStyle, minHeight: 90, resize: 'vertical', borderColor: errors[id] ? '#c0392b' : '#e0e0e0' } as React.CSSProperties}
                placeholder={label} value={val} onChange={(e) => { set(e.target.value); setErrors((x) => { const n = { ...x }; delete n[id]; return n; }); }} aria-required="true" />
              {errors[id] && <span role="alert" style={errStyle}>{errors[id]}</span>}
            </div>
          ))}

          <div style={fieldWrap}>
            <p style={{ ...labelStyle, marginBottom: 12 }}>{t('Interested in payment plan?')} <span style={{ color: '#c0392b' }} aria-hidden="true">*</span></p>
            <div style={{ display: 'flex', gap: 14 }} role="group" aria-label="Payment plan">
              {(['yes', 'no'] as const).map((v) => (
                <button key={v} type="button" onClick={() => { setPaymentPlan(v); setErrors((x) => { const n = { ...x }; delete n.paymentPlan; return n; }); }}
                  aria-pressed={paymentPlan === v}
                  style={{ flex: 1, padding: '16px 0', border: `2px solid ${paymentPlan === v ? '#c9a84c' : errors.paymentPlan ? '#c0392b' : '#ddd'}`, background: paymentPlan === v ? '#fdf6e3' : '#f6f6f6', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', borderRadius: 3, color: '#222' }}>
                  {v === 'yes' ? t('Yes') : t('No')}
                </button>
              ))}
            </div>
            {errors.paymentPlan && <span role="alert" style={errStyle}>{errors.paymentPlan}</span>}
          </div>

          <div style={{ marginBottom: 24 }}>
            <p style={{ ...labelStyle, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{t('BODY ASSESSMENT')}</p>
            <p style={{ fontSize: 13, color: '#555', marginBottom: 16, lineHeight: 1.5 }}>
              {t('Please send clear photos showing your front, side and back views. You can upload from your gallery or take a new photo.')}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {photoSlots.map(({ key, label, ref }) => (
                <div key={key}>
                  <button type="button" aria-label={`Upload ${label} view photo`} onClick={() => ref.current?.click()} style={{ ...photoBoxStyle, width: '100%' }}>
                    <input ref={ref} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto(key)} />
                    {photoUrls[key] ? (
                      <img src={photoUrls[key]!} alt={`${label} view`} style={{ width: '100%', height: 130, objectFit: 'cover' }} />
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

          <button type="submit" style={{ display: 'block', width: '100%', padding: '18px 0', background: '#0d0d0d', border: 'none', color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit', borderRadius: 2 }}>
            {t('NEXT')}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Submitting Page ──────────────────────────────────────────────────────────
function SubmittingPage({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  const [dots, setDots] = useState('');
  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 500);
    return () => clearInterval(id);
  }, []);

  return (
    <div role="status" aria-live="polite" aria-label="Submitting your form, please wait" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0d0d0d', gap: 24 }}>
      <div aria-hidden="true" style={{ width: 60, height: 60, border: '4px solid #333', borderTop: '4px solid #c9a84c', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <p style={{ color: '#fff', fontSize: 22, fontWeight: 600, letterSpacing: '0.08em' }}>{t('Submitting')}{dots}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Portal Page ──────────────────────────────────────────────────────────────
function PortalPage({ onMenuToggle, onFillNew, lang, currentUser, patients }: {
  onMenuToggle: () => void;
  onFillNew: () => void;
  lang: Lang;
  currentUser: AuthUser | null;
  patients: PatientRecord[];
}) {
  const t = makeT(lang);
  // Find most recent patient record for this user's email
  const myRecord = currentUser
    ? [...patients].reverse().find((p) => p.email.toLowerCase() === currentUser.email.toLowerCase())
    : null;

  const guestName = currentUser ? currentUser.fullName : 'Guest';

  const openWhatsApp = (number: string) => {
    const clean = number.replace(/\D/g, '');
    window.open(`https://wa.me/${clean}`, '_blank');
  };

  return (
    <div style={{ background: '#f5f5f0', minHeight: '100vh', maxWidth: 600, margin: '0 auto' }}>
      <Header onMenuToggle={onMenuToggle} />

      <div style={{ background: '#0d0d0d', padding: '24px 20px 32px' }}>
        <p style={{ color: '#888', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', margin: '0 0 6px' }}>{t('PATIENT PORTAL')}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 800, margin: 0 }}>{t('Welcome')}, {guestName}!</h1>
          <button aria-label="Notifications" style={{ width: 42, height: 42, borderRadius: '50%', background: '#222', border: '1px solid #444', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden="true">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>
        </div>
      </div>

      <div style={{ padding: '24px 16px' }}>
        {/* My consultation summary */}
        {myRecord && (
          <div style={{ background: '#fff', borderRadius: 12, padding: '16px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111', marginBottom: 10, borderBottom: '1px solid #eee', paddingBottom: 8 }}>{t('My Consultation')}</div>
            {[
              ['Procedure', myRecord.procedure],
              ['Procedures Desired', myRecord.procedures],
              ['Areas to Improve', myRecord.areas],
              ['Desired Time', myRecord.desiredTime],
              ['Location', myRecord.preferredLocation],
              ['Payment Plan', myRecord.paymentPlan === 'yes' ? t('Yes') : t('No')],
              ['Submitted', new Date(myRecord.submittedAt).toLocaleDateString()],
              ...(myRecord.price ? [['Price Quote', `$${myRecord.price}`]] : []),
            ].map(([label, val]) => val ? (
              <div key={label} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#888', minWidth: 120 }}>{label}:</span>
                <span style={{ color: '#111', fontWeight: 600, flex: 1 }}>{val}</span>
              </div>
            ) : null)}
          </div>
        )}

        {/* Book Appointment */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', background: '#fff', borderRadius: 12, padding: '20px 16px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#fdf6e3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>{t('Book Your Appointment')}</div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>{t('Under Review')}</div>
          </div>
        </div>

        {/* Chat with Doctor — approval gated */}
        <button
          onClick={() => {
            if (!myRecord?.chatApproved) return;
            if (myRecord.whatsappDoctor) openWhatsApp(myRecord.whatsappDoctor);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', background: '#fff', border: 'none', borderRadius: 12, padding: '20px 16px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', cursor: myRecord?.chatApproved ? 'pointer' : 'default', textAlign: 'left', fontFamily: 'inherit' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#fdf6e3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" aria-hidden="true">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>{t('Chat with Doctor')}</div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>
              {myRecord?.chatApproved
                ? 'Tap to open WhatsApp'
                : t('Book your appointment to chat with your doctor')}
            </div>
          </div>
          {myRecord?.chatApproved && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
          )}
        </button>

        {/* Support Chat */}
        <button
          onClick={() => { if (myRecord?.whatsappSupport) openWhatsApp(myRecord.whatsappSupport); }}
          style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', background: '#fff', border: 'none', borderRadius: 12, padding: '20px 16px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#fdf6e3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" />
              <line x1="4.93" y1="4.93" x2="9.17" y2="9.17" /><line x1="14.83" y1="14.83" x2="19.07" y2="19.07" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>{t('Support Chat')}</div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>{t('Get help with your account')}</div>
          </div>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
        </button>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button onClick={onFillNew} style={{ background: 'none', border: 'none', color: '#c9a84c', fontSize: 15, fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', fontFamily: 'inherit', padding: '8px 0' }}>
            {t('Fill New Consultation')}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Panel ──────────────────────────────────────────────────────────────
function AdminPanel({ onExit, settings, onSettingsChange, patients, onPatientsChange }: {
  onExit: () => void;
  settings: AdminSettings;
  onSettingsChange: (s: AdminSettings) => void;
  patients: PatientRecord[];
  onPatientsChange: (p: PatientRecord[]) => void;
}) {
  const [tab, setTab] = useState<'patients' | 'settings'>('patients');
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);
  const [newProc, setNewProc] = useState('');
  const [newBAName, setNewBAName] = useState('');
  const [baMsg, setBAMsg] = useState('');
  const baRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  const updatePatient = (id: string, patch: Partial<PatientRecord>) => {
    const updated = patients.map((p) => (p.id === id ? { ...p, ...patch } : p));
    onPatientsChange(updated);
    if (selectedPatient?.id === id) setSelectedPatient((prev) => prev ? { ...prev, ...patch } : null);
  };

  const addProcedure = () => {
    if (!newProc.trim()) return;
    onSettingsChange({ ...settings, procedures: [...settings.procedures, newProc.trim()] });
    setNewProc('');
  };

  const deleteProcedure = (proc: string) => {
    onSettingsChange({ ...settings, procedures: settings.procedures.filter((p) => p !== proc) });
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(file); });

  const addBeforeAfter = async (file: File) => {
    if (!newBAName.trim()) { setBAMsg('Please enter a procedure name first.'); return; }
    const dataUrl = await readFileAsDataUrl(file);
    const item: BeforeAfterItem = { id: Date.now().toString(), name: newBAName.trim(), imageDataUrl: dataUrl, visible: false };
    onSettingsChange({ ...settings, beforeAfter: [...settings.beforeAfter, item] });
    setNewBAName('');
    setBAMsg('Saved!');
    setTimeout(() => setBAMsg(''), 2000);
  };

  const toggleBAVisible = (id: string) => {
    onSettingsChange({ ...settings, beforeAfter: settings.beforeAfter.map((b) => b.id === id ? { ...b, visible: !b.visible } : b) });
  };

  const deleteBA = (id: string) => {
    onSettingsChange({ ...settings, beforeAfter: settings.beforeAfter.filter((b) => b.id !== id) });
  };

  const uploadBanner = async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    onSettingsChange({ ...settings, bannerDataUrl: dataUrl });
  };

  const cardStyle: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: '16px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.1)' };
  const adminInputStyle: React.CSSProperties = { padding: '10px 12px', fontSize: 14, border: '1px solid #ddd', borderRadius: 6, fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' };
  const btnStyle = (color = '#c9a84c'): React.CSSProperties => ({ padding: '10px 16px', background: color, color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' });

  return (
    <div style={{ minHeight: '100vh', background: '#f0f0ec', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      {/* Admin Header */}
      <div style={{ background: '#0d0d0d', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ color: '#c9a84c', fontWeight: 700, fontSize: 16 }}>mia aesthetics — Admin</div>
          <div style={{ color: '#888', fontSize: 11 }}>Management Panel</div>
        </div>
        <button onClick={onExit} style={{ background: '#333', border: 'none', color: '#fff', padding: '8px 16px', cursor: 'pointer', borderRadius: 6, fontSize: 13, fontFamily: 'inherit' }}>Exit Admin</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '2px solid #ddd', background: '#fff' }}>
        {(['patients', 'settings'] as const).map((t) => (
          <button key={t} onClick={() => { setTab(t); setSelectedPatient(null); }}
            style={{ flex: 1, padding: '14px 0', background: 'none', border: 'none', fontSize: 15, fontWeight: tab === t ? 700 : 400, color: tab === t ? '#c9a84c' : '#555', cursor: 'pointer', borderBottom: tab === t ? '3px solid #c9a84c' : '3px solid transparent', fontFamily: 'inherit', textTransform: 'capitalize' }}>
            {t === 'patients' ? 'Patients' : 'Account Settings'}
          </button>
        ))}
      </div>

      <div style={{ padding: '20px 16px', maxWidth: 600, margin: '0 auto' }}>

        {/* ── PATIENTS TAB ─────────────────────────────────────────────────── */}
        {tab === 'patients' && !selectedPatient && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 16px', color: '#111' }}>All Patients ({patients.length})</h2>
            {patients.length === 0 && <p style={{ color: '#888', fontSize: 14 }}>No patient submissions yet.</p>}
            {[...patients].reverse().map((p) => (
              <div key={p.id} style={{ ...cardStyle, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <button onClick={() => setSelectedPatient(p)} style={{ flex: 1, textAlign: 'left', cursor: 'pointer', border: 'none', background: 'none', fontFamily: 'inherit', padding: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>{p.firstName} {p.lastName}</div>
                  <div style={{ color: '#888', fontSize: 13, marginTop: 2 }}>{p.email} · {p.procedure}</div>
                  <div style={{ color: '#aaa', fontSize: 12, marginTop: 2 }}>Submitted: {new Date(p.submittedAt).toLocaleDateString()}</div>
                  {p.price && <div style={{ color: '#c9a84c', fontSize: 13, fontWeight: 600, marginTop: 4 }}>Price: ${p.price}</div>}
                  {p.chatApproved && <div style={{ color: '#27ae60', fontSize: 12, marginTop: 2 }}>✓ Chat Approved</div>}
                </button>
                <button onClick={() => onPatientsChange(patients.filter((x) => x.id !== p.id))}
                  aria-label={`Delete patient ${p.firstName} ${p.lastName}`}
                  style={{ background: 'none', border: 'none', color: '#e74c3c', fontSize: 18, cursor: 'pointer', padding: '0 4px', flexShrink: 0, lineHeight: 1 }}>
                  ✕
                </button>
              </div>
            ))}
          </>
        )}

        {/* ── PATIENT DETAIL ────────────────────────────────────────────────── */}
        {tab === 'patients' && selectedPatient && (
          <>
            <button onClick={() => setSelectedPatient(null)} style={{ background: 'none', border: 'none', color: '#c9a84c', fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', marginBottom: 16, padding: 0 }}>← Back to patients</button>
            <div style={cardStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 16px', color: '#111' }}>{selectedPatient.firstName} {selectedPatient.lastName}</h2>
              {[
                ['Email', selectedPatient.email],
                ['Phone', selectedPatient.phone],
                ['Country', selectedPatient.country],
                ['Zip', selectedPatient.zip],
                ['Language', selectedPatient.language],
                ['Procedure (Step 1)', selectedPatient.procedure],
                ['Procedures Desired', selectedPatient.procedures],
                ['Areas to Improve', selectedPatient.areas],
                ['Desired Time', selectedPatient.desiredTime],
                ['Preferred Location', selectedPatient.preferredLocation],
                ['Payment Plan', selectedPatient.paymentPlan],
                ['Submitted', new Date(selectedPatient.submittedAt).toLocaleDateString()],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 14 }}>
                  <span style={{ color: '#888', minWidth: 150, flexShrink: 0 }}>{label}:</span>
                  <span style={{ color: '#111', fontWeight: 500, wordBreak: 'break-word' }}>{val || '—'}</span>
                </div>
              ))}
            </div>

            {/* Price */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 15 }}>Set Procedure Price</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <span style={{ display: 'flex', alignItems: 'center', color: '#555', fontSize: 16 }}>$</span>
                <input type="number" placeholder="0.00" value={selectedPatient.price}
                  onChange={(e) => updatePatient(selectedPatient.id, { price: e.target.value })}
                  style={{ ...adminInputStyle, flex: 1 }} />
              </div>
            </div>

            {/* WhatsApp */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 15 }}>WhatsApp Numbers</div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 4 }}>Chat with Doctor (WhatsApp #)</label>
              <input placeholder="+1 305 000 0000" value={selectedPatient.whatsappDoctor}
                onChange={(e) => updatePatient(selectedPatient.id, { whatsappDoctor: e.target.value })}
                style={{ ...adminInputStyle, marginBottom: 12 }} />
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 4 }}>Support Chat (WhatsApp #)</label>
              <input placeholder="+1 305 000 0000" value={selectedPatient.whatsappSupport}
                onChange={(e) => updatePatient(selectedPatient.id, { whatsappSupport: e.target.value })}
                style={adminInputStyle} />
            </div>

            {/* Chat Approval */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 15 }}>Chat with Doctor Access</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, color: selectedPatient.chatApproved ? '#27ae60' : '#888' }}>
                  {selectedPatient.chatApproved ? '✓ Approved — patient can chat with doctor' : 'Not approved yet'}
                </span>
                <button onClick={() => updatePatient(selectedPatient.id, { chatApproved: !selectedPatient.chatApproved })}
                  style={btnStyle(selectedPatient.chatApproved ? '#e74c3c' : '#27ae60')}>
                  {selectedPatient.chatApproved ? 'Revoke' : 'Approve'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── SETTINGS TAB ──────────────────────────────────────────────────── */}
        {tab === 'settings' && (
          <>
            {/* Procedures list */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 15 }}>Procedure Options (Consultation Form)</div>
              {settings.procedures.map((proc) => (
                <div key={proc} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, background: '#f9f9f9', padding: '8px 12px', borderRadius: 6 }}>
                  <span style={{ fontSize: 14 }}>{proc}</span>
                  <button onClick={() => deleteProcedure(proc)} style={{ background: 'none', border: 'none', color: '#e74c3c', fontSize: 16, cursor: 'pointer', padding: '0 4px' }} aria-label={`Delete ${proc}`}>✕</button>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <input placeholder="New procedure name" value={newProc} onChange={(e) => setNewProc(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addProcedure()}
                  style={{ ...adminInputStyle, flex: 1 }} />
                <button onClick={addProcedure} style={btnStyle()}>Add</button>
              </div>
            </div>

            {/* General price */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 15 }}>General Price for All Procedures</div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ color: '#555', fontSize: 16 }}>$</span>
                <input type="number" placeholder="0.00" value={settings.generalPrice}
                  onChange={(e) => onSettingsChange({ ...settings, generalPrice: e.target.value })}
                  style={{ ...adminInputStyle, flex: 1 }} />
              </div>
              {settings.generalPrice && <p style={{ color: '#c9a84c', fontWeight: 600, marginTop: 8, fontSize: 14 }}>General price set to: ${settings.generalPrice}</p>}
            </div>

            {/* Before & After */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 15 }}>Before & After Photos</div>
              <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>Add a procedure name, upload a photo, and save. Toggle the switch to show it under the FREE VIRTUAL CONSULTATION button.</p>

              <input placeholder="Procedure name (e.g. BBL)" value={newBAName} onChange={(e) => setNewBAName(e.target.value)}
                style={{ ...adminInputStyle, marginBottom: 10 }} />
              <input ref={baRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { if (e.target.files?.[0]) addBeforeAfter(e.target.files[0]); }} />
              <button onClick={() => baRef.current?.click()} style={btnStyle()}>Upload Photo &amp; Save</button>
              {baMsg && <p style={{ color: baMsg === 'Saved!' ? '#27ae60' : '#e74c3c', fontSize: 13, marginTop: 8 }}>{baMsg}</p>}

              {settings.beforeAfter.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  {settings.beforeAfter.map((item) => (
                    <div key={item.id} style={{ border: '1px solid #eee', borderRadius: 8, marginBottom: 12, overflow: 'hidden' }}>
                      <img src={item.imageDataUrl} alt={item.name} style={{ width: '100%', maxHeight: 180, objectFit: 'cover', display: 'block' }} />
                      <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: 12, color: item.visible ? '#c9a84c' : '#888' }}>{item.visible ? 'Shown on home' : 'Hidden'}</span>
                          <button onClick={() => toggleBAVisible(item.id)}
                            style={{ width: 44, height: 24, borderRadius: 12, border: 'none', background: item.visible ? '#c9a84c' : '#ccc', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}
                            aria-label={item.visible ? 'Hide from home page' : 'Show on home page'}>
                            <span style={{ position: 'absolute', top: 3, left: item.visible ? 22 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                          </button>
                          <button onClick={() => deleteBA(item.id)} style={{ background: 'none', border: 'none', color: '#e74c3c', fontSize: 16, cursor: 'pointer', padding: 0 }} aria-label="Delete">✕</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Promotional Banner */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 15 }}>Promotional Banner (Home Page)</div>
              <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>Upload a new banner image to replace the home page hero image.</p>
              {settings.bannerDataUrl && (
                <img src={settings.bannerDataUrl} alt="Current banner" style={{ width: '100%', borderRadius: 6, marginBottom: 10, maxHeight: 200, objectFit: 'cover', display: 'block' }} />
              )}
              <input ref={bannerRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { if (e.target.files?.[0]) uploadBanner(e.target.files[0]); }} />
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => bannerRef.current?.click()} style={btnStyle()}>Upload New Banner</button>
                {settings.bannerDataUrl && (
                  <button onClick={() => onSettingsChange({ ...settings, bannerDataUrl: null })} style={btnStyle('#888')}>Reset to Default</button>
                )}
              </div>
            </div>

            {/* External Links */}
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 15 }}>External Links</div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 4 }}>Shop Link</label>
              <input placeholder="https://shop.example.com" value={settings.shopLink}
                onChange={(e) => onSettingsChange({ ...settings, shopLink: e.target.value })}
                style={{ ...adminInputStyle, marginBottom: 14 }} />
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 4 }}>Creator Hub Link</label>
              <input placeholder="https://creatorhub.example.com" value={settings.creatorHubLink}
                onChange={(e) => onSettingsChange({ ...settings, creatorHubLink: e.target.value })}
                style={adminInputStyle} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<View>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Persistent state
  const [settings, setSettings] = useState<AdminSettings>(() => loadStorage('mia_settings', DEFAULT_SETTINGS));
  const [patients, setPatients] = useState<PatientRecord[]>(() => loadStorage('mia_patients', []));

  // Partial consultation data gathered across steps
  const [step1Data, setStep1Data] = useState<Partial<PatientRecord>>({});

  // Persist on change
  useEffect(() => { saveStorage('mia_settings', settings); }, [settings]);
  useEffect(() => { saveStorage('mia_patients', patients); }, [patients]);

  const navigate = (v: View) => { setView(v); setMenuOpen(false); window.scrollTo(0, 0); };

  const handleConsultSubmit = (data: Partial<PatientRecord>) => {
    // Detect language chosen on form
    if (data.language === 'Spanish') setLang('es');
    else if (data.language === 'English') setLang('en');
    setStep1Data(data);
    navigate('procedures');
  };

  const handleProceduresSubmit = (data: Partial<PatientRecord>) => {
    const record: PatientRecord = {
      id: Date.now().toString(),
      firstName: '', lastName: '', email: '', phone: '',
      country: '', zip: '', language: '', procedure: '',
      procedures: '', areas: '', desiredTime: '', preferredLocation: '',
      paymentPlan: 'no',
      price: '',
      chatApproved: false,
      whatsappDoctor: '',
      whatsappSupport: '',
      submittedAt: new Date().toISOString(),
      ...step1Data,
      ...data,
    };
    setPatients((prev) => [...prev, record]);
    navigate('submitting');
    setTimeout(() => { setView('portal'); window.scrollTo(0, 0); }, 4000);
  };

  const handleAdminAccess = () => {
    navigate('admin');
  };

  const handleLogin = (user: AuthUser) => setCurrentUser(user);
  const handleSignup = (user: AuthUser) => setCurrentUser(user);

  return (
    <>
      <NavDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onPortalClick={() => navigate('portal')}
        lang={lang}
        settings={settings}
        currentUser={currentUser}
        onLogin={handleLogin}
        onSignup={handleSignup}
        patients={patients}
      />

      {view === 'home' && (
        <HomePage onConsult={() => navigate('consultation')} onMenuToggle={() => setMenuOpen(true)} lang={lang} settings={settings} />
      )}
      {view === 'consultation' && (
        <ConsultationPage onSubmit={handleConsultSubmit} onMenuToggle={() => setMenuOpen(true)} lang={lang} settings={settings} onAdminAccess={handleAdminAccess} />
      )}
      {view === 'procedures' && (
        <ProceduresPage onSubmit={handleProceduresSubmit} onMenuToggle={() => setMenuOpen(true)} lang={lang} />
      )}
      {view === 'submitting' && <SubmittingPage lang={lang} />}
      {view === 'portal' && (
        <PortalPage onMenuToggle={() => setMenuOpen(true)} onFillNew={() => navigate('consultation')} lang={lang} currentUser={currentUser} patients={patients} />
      )}
      {view === 'admin' && (
        <AdminPanel
          onExit={() => navigate('home')}
          settings={settings}
          onSettingsChange={setSettings}
          patients={patients}
          onPatientsChange={setPatients}
        />
      )}
    </>
  );
}
