import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Animated,
  Easing,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/* ───────────── Theme ───────────── */

const C = {
  bg: '#050B17',
  surface: '#0C1829',
  surfaceHi: '#122137',
  line: 'rgba(255,255,255,0.07)',
  green: '#2EE6A6',
  greenDeep: '#0F5B45',
  greenGlow: 'rgba(46,230,166,0.12)',
  text: '#F3F7FC',
  muted: '#8798B0',
  faint: '#4C5E78',
  amber: '#F5B84B',
  red: '#FF6B7A',
  redGlow: 'rgba(255,107,122,0.12)',
};

const TOP_PAD = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

/* ───────────── Sample data (demo only) ───────────── */

const SAMPLE_RULES = [
  { domain: 'example-adult-site.com', category: 'Adult content' },
  { domain: 'example-explicit-site.net', category: 'Adult content' },
  { domain: 'example-unsafe-site.org', category: 'Unsafe content' },
  { domain: 'example-casino-site.com', category: 'Gambling' },
];

const CATEGORIES = [
  { id: 'adult', label: 'Adult content', icon: 'eye-off-outline', desc: 'Explicit websites' },
  { id: 'unsafe', label: 'Unsafe sites', icon: 'warning-outline', desc: 'Scams and malware' },
  { id: 'gambling', label: 'Gambling', icon: 'dice-outline', desc: 'Betting and casinos' },
];

const FAMILY_TOOLS = [
  { icon: 'people-outline', title: 'Parent and child accounts', note: 'Coming soon' },
  { icon: 'phone-portrait-outline', title: 'Add a family device', note: 'Coming soon' },
  { icon: 'bar-chart-outline', title: 'Weekly safety report', note: 'Coming soon' },
];

function cleanDomain(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0];
}

function checkDomain(input) {
  const d = cleanDomain(input);
  if (!d) return null;
  const hit = SAMPLE_RULES.find((r) => d === r.domain || d.endsWith('.' + r.domain));
  return hit ? { blocked: true, domain: d, category: hit.category } : { blocked: false, domain: d };
}

/* ───────────── Small reusable pieces ───────────── */

function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

function Button({ title, icon, onPress, variant = 'primary', style }) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        primary ? s.buttonPrimary : s.buttonGhost,
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={18} color={primary ? '#04130D' : C.green} style={{ marginRight: 8 }} />
      ) : null}
      <Text style={[s.buttonText, { color: primary ? '#04130D' : C.green }]}>{title}</Text>
    </Pressable>
  );
}

function Toggle({ value, onChange }) {
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(x, {
      toValue: value ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [value]);
  const bg = x.interpolate({ inputRange: [0, 1], outputRange: ['#22324A', C.green] });
  const tx = x.interpolate({ inputRange: [0, 1], outputRange: [3, 23] });
  return (
    <Pressable onPress={() => onChange(!value)} hitSlop={8}>
      <Animated.View style={[s.toggle, { backgroundColor: bg }]}>
        <Animated.View style={[s.knob, { transform: [{ translateX: tx }] }]} />
      </Animated.View>
    </Pressable>
  );
}

function SettingRow({ icon, title, subtitle, value, onChange, last }) {
  return (
    <View style={[s.settingRow, !last && s.settingDivider]}>
      <View style={s.iconBox}>
        <Ionicons name={icon} size={19} color={C.green} />
      </View>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={s.rowTitle}>{title}</Text>
        {subtitle ? <Text style={s.rowSub}>{subtitle}</Text> : null}
      </View>
      <Toggle value={value} onChange={onChange} />
    </View>
  );
}

function Ring({ active, first }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) {
      v.setValue(0);
      return;
    }
    const pulse = Animated.timing(v, {
      toValue: 1,
      duration: 2200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    const wait = Animated.delay(1100);
    const loop = Animated.loop(
      Animated.sequence(first ? [pulse, wait] : [wait, pulse])
    );
    v.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [active]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.ring,
        {
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [active ? 0.55 : 0, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
        },
      ]}
    />
  );
}

function ShieldHero({ active }) {
  return (
    <View style={s.heroWrap}>
      <Ring active={active} first />
      <Ring active={active} />
      <View style={[s.heroGlow, { backgroundColor: active ? C.greenGlow : 'rgba(255,255,255,0.03)' }]}>
        <View style={[s.heroCore, active ? s.heroCoreOn : s.heroCoreOff]}>
          <Ionicons
            name={active ? 'shield-checkmark' : 'shield-outline'}
            size={52}
            color={active ? C.green : C.faint}
          />
        </View>
      </View>
    </View>
  );
}

function Header({ title, subtitle, right }) {
  return (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        <Text style={s.headerTitle}>{title}</Text>
        {subtitle ? <Text style={s.headerSub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

function DemoBadge() {
  return (
    <View style={s.demoBadge}>
      <Ionicons name="flask-outline" size={13} color={C.amber} />
      <Text style={s.demoBadgeText}>Demo: no real filtering yet</Text>
    </View>
  );
}

/* ───────────── Screens ───────────── */

function Welcome({ onChoose }) {
  return (
    <ScrollView contentContainerStyle={s.welcome} showsVerticalScrollIndicator={false}>
      <View style={s.glowTop} pointerEvents="none" />
      <View style={s.brandMark}>
        <Ionicons name="shield-checkmark" size={34} color={C.green} />
      </View>
      <Text style={s.welcomeTitle}>A safer internet,{'\n'}on your terms.</Text>
      <Text style={s.welcomeBody}>
        SHIELD helps you block harmful websites and build better browsing habits. Choose how you
        want to start.
      </Text>

      <Pressable
        onPress={() => onChoose('Personal')}
        style={({ pressed }) => [s.modeCard, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
      >
        <View style={s.modeIcon}>
          <Ionicons name="person" size={22} color={C.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.modeTitle}>Personal</Text>
          <Text style={s.modeBody}>Protect your own device and stay accountable.</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={C.faint} />
      </Pressable>

      <Pressable
        onPress={() => onChoose('Family')}
        style={({ pressed }) => [s.modeCard, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
      >
        <View style={s.modeIcon}>
          <Ionicons name="people" size={22} color={C.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.modeTitle}>Family</Text>
          <Text style={s.modeBody}>Set up safer browsing for your household.</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={C.faint} />
      </Pressable>

      <Text style={s.footnote}>Early prototype. Real protection is still being built.</Text>
    </ScrollView>
  );
}

function Home({ mode, protection, setProtection, cats, setCats, goto }) {
  const activeCount = CATEGORIES.filter((c) => cats[c.id]).length;
  return (
    <>
      <Header
        title={protection ? 'You’re protected' : 'Protection is off'}
        subtitle={`${mode} mode`}
        right={
          <Pressable onPress={() => goto('modes')} style={s.chip}>
            <Ionicons name="swap-horizontal" size={14} color={C.green} />
            <Text style={s.chipText}>Switch</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Card style={s.heroCard}>
          <ShieldHero active={protection} />
          <Text style={s.heroTitle}>{protection ? 'Shield is on' : 'Shield is off'}</Text>
          <Text style={s.heroBody}>
            {protection
              ? 'This is a preview of how protection will look. No websites are being blocked yet.'
              : 'Turn on the preview to see how your protected dashboard will look.'}
          </Text>
          <Button
            title={protection ? 'Turn off preview' : 'Turn on preview'}
            icon={protection ? 'pause' : 'power'}
            variant={protection ? 'ghost' : 'primary'}
            onPress={() => setProtection(!protection)}
            style={{ alignSelf: 'stretch', marginTop: 6 }}
          />
          <DemoBadge />
        </Card>

        <View style={s.statsRow}>
          <Card style={s.stat}>
            <Text style={[s.statValue, { color: protection ? C.green : C.faint }]}>
              {protection ? 'On' : 'Off'}
            </Text>
            <Text style={s.statLabel}>Status</Text>
          </Card>
          <Card style={s.stat}>
            <Text style={s.statValue}>{SAMPLE_RULES.length}</Text>
            <Text style={s.statLabel}>Sample rules</Text>
          </Card>
          <Card style={s.stat}>
            <Text style={s.statValue}>{activeCount}</Text>
            <Text style={s.statLabel}>Categories</Text>
          </Card>
        </View>

        <Text style={s.sectionTitle}>What to block</Text>
        <Card style={{ paddingVertical: 4 }}>
          {CATEGORIES.map((c, i) => (
            <SettingRow
              key={c.id}
              icon={c.icon}
              title={c.label}
              subtitle={c.desc}
              value={cats[c.id]}
              onChange={(v) => setCats({ ...cats, [c.id]: v })}
              last={i === CATEGORIES.length - 1}
            />
          ))}
        </Card>

        {mode === 'Family' && (
          <>
            <Text style={s.sectionTitle}>Family tools</Text>
            <Card style={{ paddingVertical: 4 }}>
              {FAMILY_TOOLS.map((t, i) => (
                <View key={t.title} style={[s.settingRow, i < FAMILY_TOOLS.length - 1 && s.settingDivider]}>
                  <View style={s.iconBox}>
                    <Ionicons name={t.icon} size={19} color={C.green} />
                  </View>
                  <Text style={[s.rowTitle, { flex: 1 }]}>{t.title}</Text>
                  <Text style={s.soon}>{t.note}</Text>
                </View>
              ))}
            </Card>
          </>
        )}

        <Button
          title="Try the website checker"
          icon="search"
          variant="ghost"
          onPress={() => goto('blocked')}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </>
  );
}

function Blocked({ protection }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);

  const run = () => setResult(checkDomain(input));

  return (
    <>
      <Header title="Website checker" subtitle="See how a rule would respond" />
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Card>
          <Text style={s.rowTitle}>Check a website</Text>
          <Text style={[s.rowSub, { marginBottom: 12 }]}>
            Type an address to test it against the sample rules below.
          </Text>
          <View style={s.inputWrap}>
            <Ionicons name="globe-outline" size={18} color={C.faint} />
            <TextInput
              value={input}
              onChangeText={(t) => {
                setInput(t);
                setResult(null);
              }}
              onSubmitEditing={run}
              placeholder="example-adult-site.com"
              placeholderTextColor={C.faint}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="search"
              style={s.input}
            />
          </View>
          <Button title="Check website" icon="shield-checkmark-outline" onPress={run} style={{ marginTop: 12 }} />

          {result && (
            <View style={[s.result, result.blocked ? s.resultBad : s.resultOk]}>
              <Ionicons
                name={result.blocked ? 'close-circle' : 'checkmark-circle'}
                size={24}
                color={result.blocked ? C.red : C.green}
              />
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>
                  {result.blocked ? 'Would be blocked' : 'Would be allowed'}
                </Text>
                <Text style={s.rowSub}>
                  {result.blocked
                    ? `${result.domain} matches the ${result.category} rule.`
                    : `${result.domain} doesn’t match any sample rule.`}
                </Text>
              </View>
            </View>
          )}
        </Card>

        <Text style={s.sectionTitle}>Sample rules</Text>
        <Card style={{ paddingVertical: 4 }}>
          {SAMPLE_RULES.map((r, i) => (
            <View key={r.domain} style={[s.settingRow, i < SAMPLE_RULES.length - 1 && s.settingDivider]}>
              <View style={[s.iconBox, { backgroundColor: C.redGlow }]}>
                <Ionicons name="ban" size={18} color={C.red} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>{r.domain}</Text>
                <Text style={s.rowSub}>{r.category}</Text>
              </View>
            </View>
          ))}
        </Card>

        <Text style={s.fine}>
          These are made-up example domains, not a real blocklist.
          {protection ? '' : ' Turn on the preview on Home to see the full dashboard.'}
        </Text>
      </ScrollView>
    </>
  );
}

function Settings({ mode, goto, safeSearch, setSafeSearch, notifications, setNotifications }) {
  return (
    <>
      <Header title="Settings" subtitle="Manage your experience" />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Card style={s.modeSummary}>
          <View style={s.modeIcon}>
            <Ionicons name={mode === 'Personal' ? 'person' : 'people'} size={22} color={C.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.modeTitle}>{mode} mode</Text>
            <Text style={s.modeBody}>Your current experience</Text>
          </View>
          <Pressable onPress={() => goto('modes')} style={s.chip}>
            <Text style={s.chipText}>Change</Text>
          </Pressable>
        </Card>

        <Text style={s.sectionTitle}>Preferences</Text>
        <Card style={{ paddingVertical: 4 }}>
          <SettingRow
            icon="search-outline"
            title="Safer search"
            subtitle="Preview only for now"
            value={safeSearch}
            onChange={setSafeSearch}
          />
          <SettingRow
            icon="notifications-outline"
            title="Notifications"
            subtitle="Preview only for now"
            value={notifications}
            onChange={setNotifications}
            last
          />
        </Card>

        <Text style={s.sectionTitle}>About</Text>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={s.iconBox}>
              <Ionicons name="shield-checkmark" size={19} color={C.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>SHIELD 1.0 prototype</Text>
              <Text style={s.rowSub}>Built for Android first</Text>
            </View>
          </View>
          <Text style={[s.fine, { marginTop: 14 }]}>
            This version shows the design only. Real website blocking, secure accounts and device
            management aren’t built yet.
          </Text>
        </Card>
      </ScrollView>
    </>
  );
}

function Modes({ mode, onChoose, onBack }) {
  return (
    <>
      <Header
        title="Choose a mode"
        subtitle="You can change this any time"
        right={
          <Pressable onPress={onBack} style={s.chip}>
            <Ionicons name="close" size={14} color={C.green} />
            <Text style={s.chipText}>Close</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {[
          { id: 'Personal', icon: 'person', body: 'Protect your own device and stay accountable.' },
          { id: 'Family', icon: 'people', body: 'Safer browsing for the people in your home.' },
        ].map((m) => (
          <Pressable
            key={m.id}
            onPress={() => onChoose(m.id)}
            style={({ pressed }) => [
              s.modeCard,
              mode === m.id && { borderColor: C.green, backgroundColor: C.greenGlow },
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={s.modeIcon}>
              <Ionicons name={m.icon} size={22} color={C.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.modeTitle}>{m.id}</Text>
              <Text style={s.modeBody}>{m.body}</Text>
            </View>
            {mode === m.id ? (
              <Ionicons name="checkmark-circle" size={22} color={C.green} />
            ) : (
              <Ionicons name="chevron-forward" size={20} color={C.faint} />
            )}
          </Pressable>
        ))}
      </ScrollView>
    </>
  );
}

function TabBar({ screen, goto }) {
  const tabs = [
    { id: 'home', label: 'Home', icon: 'home', iconOff: 'home-outline' },
    { id: 'blocked', label: 'Checker', icon: 'search', iconOff: 'search-outline' },
    { id: 'settings', label: 'Settings', icon: 'settings', iconOff: 'settings-outline' },
  ];
  return (
    <View style={s.tabWrap}>
      <View style={s.tabBar}>
        {tabs.map((t) => {
          const on = screen === t.id;
          return (
            <Pressable key={t.id} onPress={() => goto(t.id)} style={s.tab}>
              <View style={[s.tabPill, on && s.tabPillOn]}>
                <Ionicons name={on ? t.icon : t.iconOff} size={20} color={on ? C.green : C.muted} />
                {on && <Text style={s.tabLabel}>{t.label}</Text>}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/* ───────────── App ───────────── */

export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [mode, setMode] = useState('Personal');
  const [protection, setProtection] = useState(false);
  const [safeSearch, setSafeSearch] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [cats, setCats] = useState({ adult: true, unsafe: true, gambling: false });

  const choose = (m) => {
    setMode(m);
    setScreen('home');
  };

  return (
    <SafeAreaView style={s.app}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={{ flex: 1, paddingTop: TOP_PAD }}>
        {screen === 'welcome' && <Welcome onChoose={choose} />}
        {screen === 'home' && (
          <Home
            mode={mode}
            protection={protection}
            setProtection={setProtection}
            cats={cats}
            setCats={setCats}
            goto={setScreen}
          />
        )}
        {screen === 'blocked' && <Blocked protection={protection} />}
        {screen === 'settings' && (
          <Settings
            mode={mode}
            goto={setScreen}
            safeSearch={safeSearch}
            setSafeSearch={setSafeSearch}
            notifications={notifications}
            setNotifications={setNotifications}
          />
        )}
        {screen === 'modes' && <Modes mode={mode} onChoose={choose} onBack={() => setScreen('home')} />}
      </View>
      {screen !== 'welcome' && screen !== 'modes' && <TabBar screen={screen} goto={setScreen} />}
    </SafeAreaView>
  );
}

/* ───────────── Styles ───────────── */

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },

  /* welcome */
  welcome: { flexGrow: 1, padding: 24, paddingTop: 48, justifyContent: 'center' },
  glowTop: {
    position: 'absolute',
    top: -120,
    alignSelf: 'center',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: C.greenGlow,
  },
  brandMark: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: C.surfaceHi,
    borderWidth: 1,
    borderColor: 'rgba(46,230,166,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  welcomeTitle: { color: C.text, fontSize: 36, lineHeight: 42, fontWeight: '800', letterSpacing: -0.8 },
  welcomeBody: { color: C.muted, fontSize: 16, lineHeight: 24, marginTop: 14, marginBottom: 32 },
  footnote: { color: C.faint, fontSize: 12, textAlign: 'center', marginTop: 18 },

  /* mode cards */
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  modeSummary: { flexDirection: 'row', alignItems: 'center' },
  modeIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: C.greenGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  modeTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  modeBody: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },

  /* header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 14,
  },
  headerTitle: { color: C.text, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { color: C.muted, fontSize: 14, marginTop: 3 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: C.greenGlow,
    borderWidth: 1,
    borderColor: 'rgba(46,230,166,0.25)',
  },
  chipText: { color: C.green, fontSize: 13, fontWeight: '700' },

  content: { paddingHorizontal: 20, paddingBottom: 120, paddingTop: 6 },

  /* cards */
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  sectionTitle: { color: C.text, fontSize: 18, fontWeight: '700', marginTop: 12, marginBottom: 12, letterSpacing: -0.2 },

  /* hero */
  heroCard: { alignItems: 'center', paddingVertical: 28, overflow: 'hidden' },
  heroWrap: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  ring: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: C.green,
  },
  heroGlow: { width: 136, height: 136, borderRadius: 68, alignItems: 'center', justifyContent: 'center' },
  heroCore: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  heroCoreOn: { backgroundColor: C.greenDeep, borderColor: C.green },
  heroCoreOff: { backgroundColor: C.surfaceHi, borderColor: C.line },
  heroTitle: { color: C.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  heroBody: { color: C.muted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8, marginBottom: 16, paddingHorizontal: 6 },

  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(245,184,75,0.1)',
  },
  demoBadgeText: { color: C.amber, fontSize: 12, fontWeight: '600' },

  /* stats */
  statsRow: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, padding: 14, marginBottom: 6 },
  statValue: { color: C.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { color: C.muted, fontSize: 12, marginTop: 4 },

  /* rows */
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  settingDivider: { borderBottomWidth: 1, borderBottomColor: C.line },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.greenGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  rowTitle: { color: C.text, fontSize: 15, fontWeight: '600' },
  rowSub: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 2 },
  soon: { color: C.faint, fontSize: 12, fontWeight: '600' },
  fine: { color: C.faint, fontSize: 12, lineHeight: 18, marginTop: 4 },

  /* toggle */
  toggle: { width: 50, height: 30, borderRadius: 15, justifyContent: 'center' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },

  /* buttons */
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  buttonPrimary: { backgroundColor: C.green },
  buttonGhost: { backgroundColor: C.greenGlow, borderWidth: 1, borderColor: 'rgba(46,230,166,0.3)' },
  buttonText: { fontSize: 15, fontWeight: '700' },

  /* checker */
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  input: { flex: 1, color: C.text, fontSize: 15, paddingVertical: 14 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 14, marginTop: 14 },
  resultBad: { backgroundColor: C.redGlow },
  resultOk: { backgroundColor: C.greenGlow },

  /* tab bar */
  tabWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingBottom: 18 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(14,26,44,0.97)',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 26,
    padding: 8,
    justifyContent: 'space-around',
  },
  tab: { flex: 1, alignItems: 'center' },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  tabPillOn: { backgroundColor: C.greenGlow },
  tabLabel: { color: C.green, fontSize: 13, fontWeight: '700' },
});
