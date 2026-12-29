import { CashFlowV10, type CashMode } from './components/CashFlowV10';
import { OfertaV10 } from './components/OfertaV10';
import type { OfertaTab } from './data/ofertaV10';
import { IkzeV10 } from './components/IkzeV10';
import { AmStrategiaV10 } from './components/AmStrategiaV10';
import { AmListaV10 } from './components/AmListaV10';
import { ikze, V10_ACCOUNT_DETAIL } from './data/accountV10';
import { V10_ACCOUNT_GROUPS } from './data/portfolio';
import { useEffect, useState } from 'react';
import { AppHeader } from './components/ui';
import { PortfolioScreen } from './components/Portfolio';
import { AssetDetailScreen } from './components/AssetDetail';
import { CorpBondsV10 } from './components/CorpBondsV10';
import { OperacjeV10 } from './components/OperacjeV10';
import { OpsNav } from './components/opsNav';
import { FizV10 } from './components/FizV10';
import { FioV10 } from './components/FioV10';
import { FioFundV10 } from './components/FioFundV10';
import { SkarbBondsV10 } from './components/SkarbBondsV10';
import { IssuerV10 } from './components/IssuerV10';
import { SeriesV10 } from './components/SeriesV10';
import { AccountV10 } from './components/AccountV10';
import { DashboardScreen } from './components/Dashboard';
import { IssuerScreen, SeriesScreen } from './components/Issuer';
import { AccountScreen } from './components/Account';
import { CURRENCIES, type Currency } from './data/currencies';
import { clientGroups, hasScenario, type ClientId } from './data/clientsV10';

type StyleId = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'makieta';
/* Nr 11 to kopia nr 10 — ekrany i CSS dostaja '10', a roznice siedza
   w CSS pod [data-v11]. Nr 12 = nr 11 + jedna karta dodawania rachunku. */
type PickId = StyleId | '11' | '12' | '13';
/** Stylistyki zwiniete w pasku w jedna grupe. */
const GRUPA: PickId[] = ['4', '5', '6', '7', '8'];
const STYLES: { id: PickId; label: string }[] = [
  { id: '1', label: 'nr 1' },
  { id: '2', label: 'nr 2' },
  { id: '3', label: 'nr 3' },
  { id: '4', label: 'nr 4' },
  { id: '5', label: 'nr 5' },
  { id: '6', label: 'nr 6' },
  { id: '7', label: 'nr 7' },
  { id: '8', label: 'nr 8' },
  { id: '9', label: 'nr 9' },
  { id: '10', label: 'nr 10' },
  { id: '11', label: 'nr 11' },
  { id: '12', label: 'nr 12' },
  { id: '13', label: 'nr 13' },
  { id: 'makieta', label: 'Makieta' },
];
const IDS = STYLES.map((s) => s.id) as string[];
/** Pulpit, portfel i klasa aktywów (obligacje korporacyjne). */
type Screen =
  | { name: 'pulpit' }
  | { name: 'portfel' }
  | { name: 'asset'; id: string }
  | { name: 'am' }
  | { name: 'issuer'; id: string }
  | { name: 'fund'; id: string }
  | { name: 'series'; id: string }
  | { name: 'account'; id: string }
  | { name: 'cash'; mode: CashMode; account?: string }
  | { name: 'oferta'; tab?: OfertaTab; typ?: 'Korporacyjne' | 'Skarbowe' }
  | { name: 'operacje'; konta?: string[] };

const KEY = 'ms-style';

export default function App() {
  const [picked, setStyleId] = useState<PickId>(() => {
    /* Na telefonie belki stylistyk nie ma, a RWD jest zrobione tylko dla nr 13 —
       tam zawsze nr 13. Domyslnie (bez zapisanego wyboru) tez nr 13, obecny kierunek. */
    if (typeof window !== 'undefined' && window.innerWidth < 768) return '13';
    try {
      const saved = localStorage.getItem(KEY);
      return saved && IDS.includes(saved) ? (saved as PickId) : '13';
    } catch {
      return '13';
    }
  });
  const styleId: StyleId = picked === '11' || picked === '12' || picked === '13' ? '10' : picked;
  const [screen, setScreen] = useState<Screen>({ name: 'pulpit' });
  const [grupa, setGrupa] = useState(false);
  /* Waluta jest wspolna dla Portfela i ekranu klasy aktywow — wejscie w
     obligacje z widoku EUR ma pokazac obligacje w EUR, a nie zaczynac od nowa. */
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0]);
  /* Nr 10: klient z przelacznika w naglowku — scenariusz portfela. */
  const [client, setClient] = useState<ClientId>(() => {
    try {
      const v = localStorage.getItem('ms-client');
      return v === 'ak' || v === 'mw' || v === 'zn' || v === 'pk' ? v : 'dj';
    } catch {
      return 'dj';
    }
  });
  /* Przelacznik w naglowku rachunku: rachunki klienta, ktore maja wlasny widok
     (bez rachunkow, ktore w prototypie prowadza do Glownego). */
  const rachunkiKlienta = (hasScenario(client) ? clientGroups(client) : V10_ACCOUNT_GROUPS)
    .flatMap((g) => g.accounts)
    .concat(ikze.otwarte() && V10_ACCOUNT_DETAIL.ikze ? [{ id: 'ikze', name: V10_ACCOUNT_DETAIL.ikze.name, number: V10_ACCOUNT_DETAIL.ikze.number } as never] : [])
    .filter((a, i, all) => all.findIndex((x) => x.id === a.id) === i)
    .filter((a) => V10_ACCOUNT_DETAIL[a.id] || a.id.startsWith('am-'))
    .map((a) => ({ id: a.id, name: a.name, number: a.number }));
  const pickClient = (id: ClientId) => {
    setClient(id);
    setCurrency(CURRENCIES[0]);
    setScreen({ name: 'portfel' });
    try {
      localStorage.setItem('ms-client', id);
    } catch {
      /* brak storage */
    }
  };

  /* Przelacznik klasy w naglowku ekranu: Asset Management ma wlasny ekran (lista strategii). */
  const openClass = (id: string) => setScreen(id === 'am' ? { name: 'am' } : { name: 'asset', id });

  useEffect(() => {
    document.documentElement.setAttribute('data-style', styleId);
    document.documentElement.setAttribute('data-variant', picked);
    /* Nr 12 dziedziczy wszystko z nr 11 — CSS pyta o „11” w data-v11. */
    if (picked === '11' || picked === '12' || picked === '13') document.documentElement.setAttribute('data-v11', '');
    else document.documentElement.removeAttribute('data-v11');
    /* Nr 13 = nr 12 + stonowana paleta mozaiki; CSS pyta o „12” w data-v12. */
    if (picked === '12' || picked === '13') document.documentElement.setAttribute('data-v12', '');
    else document.documentElement.removeAttribute('data-v12');
    /* Nr 3 i nr 4 dziela uklad i typografie — CSS pyta o rodzine, zeby nie
       powielac kazdej reguly pod dwa numery. Nr 5 wraca do jednej karty
       ekranu zamiast pasm, wiec jest rodzina sama dla siebie. */
    document.documentElement.setAttribute(
      'data-family',
      styleId === '3' || styleId === '4' || styleId === '6' || styleId === '7' ||
      styleId === '8' || styleId === '9'
        ? 'v3'
        : styleId
    );
    try {
      localStorage.setItem(KEY, picked);
    } catch {
      /* brak dostępu do storage — ignorujemy */
    }
  }, [styleId, picked]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  /* Nr 13: linki „Zobacz wszystkie w Operacjach” prowadza do Historii operacji. */
  const openOps = picked === '13' ? (konta?: string[]) => setScreen({ name: 'operacje', konta }) : null;

  return (
    <OpsNav.Provider value={openOps}>
      <AppHeader
        active={screen.name === 'pulpit' ? 'Pulpit' : screen.name === 'oferta' ? 'Oferta' : screen.name === 'operacje' ? 'Operacje' : 'Portfel'}
        styleId={styleId}
        client={client}
        onClientChange={pickClient}
        onNavigate={(item) => {
          if (item === 'Pulpit') setScreen({ name: 'pulpit' });
          if (item === 'Portfel') setScreen({ name: 'portfel' });
          /* Nr 12/13: ekran oferty (wireframe'y 647:27). */
          if (item === 'Oferta' && (picked === '12' || picked === '13')) setScreen({ name: 'oferta' });
          /* Nr 13: Historia operacji (Figma 1156:335). */
          if (item === 'Operacje' && picked === '13') setScreen({ name: 'operacje' });
        }}
      />

      {screen.name === 'operacje' && (
        <OperacjeV10 key={(screen.konta ?? []).join()} client={client} konta={screen.konta} onBack={() => setScreen({ name: 'portfel' })} />
      )}

      {screen.name === 'pulpit' && (
        <DashboardScreen
          styleId={styleId}
          onOpenPortfolio={() => setScreen({ name: 'portfel' })}
          onOpenAsset={(id) => setScreen(styleId === '10' && id === 'am' ? { name: 'am' } : { name: 'asset', id })}
        />
      )}
      {screen.name === 'portfel' && (
        <PortfolioScreen
          styleId={styleId}
          currency={currency}
          onCurrencyChange={setCurrency}
          onOpenAsset={(id) => setScreen(styleId === '10' && id === 'am' ? { name: 'am' } : { name: 'asset', id })}
          onOpenAccount={(id) => setScreen({ name: 'account', id })}
          onCash={styleId === '10' ? (mode) => setScreen({ name: 'cash', mode }) : undefined}
          onOferta={(tab, typ) => setScreen({ name: 'oferta', tab, typ })}
          client={client}
          variant={picked === '13' ? '12' : picked}
        />
      )}
      {screen.name === 'oferta' && (
        <OfertaV10
          key={`${client}-${screen.tab ?? ''}-${screen.typ ?? ''}`}
          client={client}
          startTab={screen.tab}
          startTyp={screen.typ}
          onOpenPortfolio={() => setScreen({ name: 'portfel' })}
          onOpenStrategy={() => setScreen({ name: 'account', id: 'am-konserwatywna' })}
        />
      )}
      {/* Nr 10–13: wplata i wyplata gotowki (wireframe'y 1150:28–1150:505). */}
      {screen.name === 'cash' && (
        <CashFlowV10
          key={`${screen.mode}-${screen.account ?? ''}-${client}`}
          mode={screen.mode}
          account={screen.account}
          client={client}
          onBack={() => setScreen({ name: 'portfel' })}
          onMode={(mode) => setScreen({ name: 'cash', mode, account: screen.account })}
        />
      )}
      {/* Nr 10 ma wlasny ekran obligacji korporacyjnych — uklad sekcji jest
          inny niz w pozostalych stylistykach. */}
      {screen.name === 'asset' && styleId === '10' && screen.id === 'skarb' && (
        <SkarbBondsV10
          client={client}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenClass={openClass}
        />
      )}
      {/* Nr 13: Fundusze Inwestycyjne Zamkniete (wireframe B07). */}
      {screen.name === 'asset' && styleId === '10' && screen.id === 'fiz' && (
        <FizV10 onBack={() => setScreen({ name: 'portfel' })} onOpenClass={openClass} />
      )}
      {/* Nr 13: Fundusze Inwestycyjne Otwarte (wireframe B06). */}
      {screen.name === 'asset' && styleId === '10' && screen.id === 'fio' && (
        <FioV10 onBack={() => setScreen({ name: 'portfel' })} onOpenClass={openClass} onOpenFund={(id) => setScreen({ name: 'fund', id })} />
      )}
      {/* Nr 13: fundusz FIO — wejscie z wiersza funduszu w Strukturze portfela. */}
      {screen.name === 'fund' && styleId === '10' && (
        <FioFundV10 id={screen.id} onBack={() => setScreen({ name: 'portfel' })} onOpenFio={() => setScreen({ name: 'asset', id: 'fio' })} />
      )}
      {screen.name === 'asset' && styleId === '10' && !['skarb', 'fiz', 'fio'].includes(screen.id) && (
        <CorpBondsV10
          onOpenClass={openClass}
          currency={currency}
          onCurrencyChange={setCurrency}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenIssuer={(id) => setScreen({ name: 'issuer', id })}
          onOpenSeries={(id) => setScreen({ name: 'series', id })}
          variant={picked}
          client={client}
        />
      )}
      {screen.name === 'asset' && styleId !== '10' && (
        <AssetDetailScreen
          styleId={styleId}
          currency={currency}
          onCurrencyChange={setCurrency}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenIssuer={(id) => setScreen({ name: 'issuer', id })}
          onOpenSeries={(id) => setScreen({ name: 'series', id })}
        />
      )}
      {/* Nr 10: karta rachunku z wireframe'u 1130:27. */}
      {/* IKZE, ktorego klient nie ma (P06) — po otwarciu zwykla karta rachunku (P06b). */}
      {screen.name === 'account' && styleId === '10' && screen.id === 'ikze' && !ikze.otwarte() && (
        <IkzeV10
          onBack={() => setScreen({ name: 'portfel' })}
          onOpen={() => {
            ikze.otworz();
            setScreen({ name: 'account', id: 'ikze' });
          }}
        />
      )}
      {/* Strategia Asset Management (AM02) z oknami dodania i wyplaty srodkow. */}
      {screen.name === 'account' && styleId === '10' && screen.id === 'am-konserwatywna' && (
        <AmStrategiaV10 onBack={() => setScreen({ name: 'portfel' })} onList={() => setScreen({ name: 'am' })} />
      )}
      {/* Ekran posredni Asset Management (AM01) — lista strategii. */}
      {screen.name === 'am' && styleId === '10' && (
        <AmListaV10
          client={client}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpen={(id) => setScreen({ name: 'account', id })}
          onOferta={() => setScreen({ name: 'oferta' })}
        />
      )}
      {screen.name === 'account' && styleId === '10' && screen.id !== 'am-konserwatywna' && (screen.id !== 'ikze' || ikze.otwarte()) && (
        <AccountV10
          key={screen.id}
          id={screen.id}
          accounts={rachunkiKlienta}
          onSwitch={(id) => setScreen({ name: 'account', id })}
          onOferta={() => setScreen({ name: 'oferta' })}
          onCash={(mode) => setScreen({ name: 'cash', mode, account: screen.id })}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenIssuer={(id) => setScreen({ name: 'issuer', id })}
          onOpenSeries={(id) => setScreen({ name: 'series', id })}
        />
      )}
      {screen.name === 'account' && styleId !== '10' && (
        <AccountScreen styleId={styleId} onBack={() => setScreen({ name: 'portfel' })} />
      )}
      {/* Nr 10: karta emitenta z wireframe'u 1121:4248. */}
      {screen.name === 'issuer' && styleId === '10' && (
        <IssuerV10
          issuer={screen.id}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenAsset={() => setScreen({ name: 'asset', id: 'corp' })}
          onOpenSeries={(id) => setScreen({ name: 'series', id })}
          onOpenAccount={() => setScreen({ name: 'account', id: 'glowny' })}
        />
      )}
      {/* Nr 10: karta serii z wireframe'u 1121:4573. */}
      {screen.name === 'series' && styleId === '10' && (
        <SeriesV10
          id={screen.id}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenAsset={() => setScreen({ name: 'asset', id: 'corp' })}
          onOpenIssuer={(id) => setScreen({ name: 'issuer', id })}
        />
      )}
      {screen.name === 'issuer' && styleId !== '10' && (
        <IssuerScreen
          styleId={styleId}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenAsset={() => setScreen({ name: 'asset', id: 'corp' })}
          onOpenSeries={(id) => setScreen({ name: 'series', id })}
        />
      )}
      {screen.name === 'series' && styleId !== '10' && (
        <SeriesScreen
          styleId={styleId}
          onBack={() => setScreen({ name: 'portfel' })}
          onOpenAsset={() => setScreen({ name: 'asset', id: 'corp' })}
          onOpenIssuer={() => setScreen({ name: 'issuer', id: 'ms' })}
        />
      )}

      <div className="styleSwitch" role="group" aria-label="Wybór stylistyki">
        <span>Stylistyka</span>
        {STYLES.map((s) => {
          /* Nr 4–8 zwiniete w jedna grupe — rozwija sie w miejscu po kliknieciu. */
          const wGrupie = GRUPA.includes(s.id);
          if (wGrupie && !grupa) {
            if (s.id !== GRUPA[0]) return null;
            const wybrany = GRUPA.includes(picked);
            return (
              <button
                key="grupa"
                type="button"
                className="styleSwitch__group"
                aria-pressed={wybrany}
                aria-expanded={false}
                onClick={() => setGrupa(true)}
              >
                {wybrany ? `nr ${picked}` : 'nr 4–8'}
                <span className="styleSwitch__chev" aria-hidden="true">
                  ›
                </span>
              </button>
            );
          }
          const przycisk = (
            <button
              key={s.id}
              type="button"
              className={wGrupie ? 'is-grouped' : undefined}
              aria-pressed={picked === s.id}
              onClick={() => {
                setStyleId(s.id);
                if (wGrupie) setGrupa(false);
              }}
            >
              {s.label}
            </button>
          );
          if (wGrupie && s.id === GRUPA[GRUPA.length - 1])
            return [
              przycisk,
              <button
                key="zwin"
                type="button"
                className="styleSwitch__collapse"
                aria-label="Zwiń stylistyki 4–8"
                onClick={() => setGrupa(false)}
              >
                ‹
              </button>,
            ];
          return przycisk;
        })}
      </div>
    </OpsNav.Provider>
  );
}
