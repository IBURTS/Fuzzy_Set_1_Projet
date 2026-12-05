import { useMemo, useState } from 'react'
import { useEffect } from "react";
import type { RecommendationRequest } from './types/recommendation'
import { personalityQuestions } from './data/personalityQuestions'
import TripQuestionnaire from './TripQuestionnaire'

const photos = {
  barcelona:
    'https://images.unsplash.com/photo-1579282240050-352db0a14c21?auto=format&fit=crop&w=1400&q=85',
  city:
    'https://images.unsplash.com/photo-1738036391388-2d9b1fd54c9c?auto=format&fit=crop&w=900&q=80',
  aerial:
    'https://images.unsplash.com/photo-1507619579562-f2e10da1ec86?auto=format&fit=crop&w=900&q=80',
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.7-5 3.4-7 8-7s7.3 2 8 7"/></>,
    spark: <path d="M12 2c.8 5.5 2.5 7.2 8 8-5.5.8-7.2 2.5-8 8-.8-5.5-2.5-7.2-8-8 5.5-.8 7.2-2.5 8-8Z"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    arrow: <path d="m9 5 7 7-7 7"/>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    sliders: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></>,
    close: <path d="m5 5 14 14M19 5 5 19"/>,
    mountain: <><path d="m3 19 7-12 4 7 2-3 5 8H3Z"/><path d="m8 10 2 2 2-2"/></>,
    city: <><path d="M4 21V8h7v13M11 21V3h9v18"/><path d="M7 12h1M7 16h1M15 7h1M15 11h1M15 15h1"/></>,
    wave: <><path d="M3 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2"/><path d="M4 19c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}


const visited = [
  { id: 'barcelona', city: 'Barcelona', country: 'Spain', date: 'May 2024', type: 'Cultural getaway', icon: 'city', x: 46, y: 39, color: '#ff6b4a', text: 'Gaudí, markets and long evening walks.' },
  { id: 'reykjavik', city: 'Reykjavík', country: 'Iceland', date: 'February 2023', type: 'Nature adventure', icon: 'mountain', x: 40, y: 22, color: '#4aa889', text: 'Wild roads, hot springs and deep silence.' },
  { id: 'bali', city: 'Ubud', country: 'Indonesia', date: 'August 2022', type: 'Rest & wellbeing', icon: 'wave', x: 79, y: 61, color: '#ffb547', text: 'Rice fields, ocean and a slower pace.' },
  { id: 'new-york', city: 'New York', country: 'United States', date: 'October 2021', type: 'City break', icon: 'city', x: 27, y: 38, color: '#74767b', text: 'Museums, jazz and energy around the clock.' },
]

function FuzzyControl({ label, value, onChange, low, high }: { label: string; value: number; onChange: (value: number) => void; low: string; high: string }) {
  function updateFromPointer(event: React.PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    onChange(Math.round(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)) * 100))
  }

  return (
    <div className="moment-control">
      <span><b>{label}</b><small>{low} — {high}</small></span>
      <div
        className="drag-slider"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        onPointerDown={event => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          updateFromPointer(event)
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event)
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') onChange(Math.max(0, value - 1))
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') onChange(Math.min(100, value + 1))
        }}
      >
        <i style={{ width: `${value}%` }} />
        <b style={{ left: `${value}%` }} />
      </div>
      <output>{value}</output>
    </div>
  )
}

function MomentCompass() {
  const [energy, setEnergy] = useState(48)
  const [surprise, setSurprise] = useState(72)
  const [social, setSocial] = useState(35)
  const mood = energy < 35 ? 'Slow & grounded' : energy > 70 ? 'Lively & open' : surprise > 60 ? 'Curious & free' : 'Gentle & balanced'
  const plan = energy < 35
    ? ['Neighbourhood café', 'Hidden garden', 'Dinner nearby']
    : social > 65
      ? ['Lively market', 'Small-group workshop', 'Local concert']
      : ['Unexpected gallery', 'Scenic crossing', 'Spontaneous dinner']

  return (
    <section className="moment-section">
      <div className="moment-intro">
        <span className="eyebrow">FUZZY · LIVE</span>
        <h2>Your profile says who you are.<br />Your mood suggests what to do today.</h2>
        <p>The Mood Compass adjusts your day without changing your permanent preferences.</p>
        <div className="moment-sliders">
          {[
            ['Energy', energy, setEnergy, 'Low', 'Buzzing'],
            ['Spontaneity', surprise, setSurprise, 'Reassuring', 'Surprising'],
            ['Social energy', social, setSocial, 'Solo', 'Very social'],
          ].map(([label, value, setter, low, high]) => <FuzzyControl key={label as string} label={label as string} value={value as number} onChange={setter as (v: number) => void} low={low as string} high={high as string} />)}
        </div>
      </div>
      <div className="fuzzy-analysis">
        <div className="status-block">
          <div><small>CURRENT STATUS</small><span>{Math.round((energy + surprise + (100 - social)) / 3)}% aligned</span></div>
          <strong>{mood}</strong>
          <p>A temporary state, calculated without changing your traveller profile.</p>
        </div>
        <div className="fuzzy-memberships">
          <small>FUZZY MEMBERSHIP LEVELS</small>
          {[
            ['Calm', Math.max(8, 72 - energy)],
            ['Balanced', 100 - Math.abs(50 - energy)],
            ['Intense', Math.max(6, energy - 18)],
          ].map(([label, score]) => <div key={label as string}><span>{label as string}</span><i><b style={{ width: `${score}%` }}/></i><output>{score}%</output></div>)}
        </div>
        <div className="active-rule"><small>ACTIVE RULE 07</small><p>IF spontaneity is <b>high</b> AND energy is <b>medium</b>, THEN pace is <b>curious & free</b>.</p></div>
      </div>
      <div className="instant-plan">
        <span className="eyebrow dark">YOUR REMIXED DAY</span>
        {plan.map((item, i) => <div className="instant-item" key={item}><span>0{i + 1}</span><div><strong>{item}</strong><small>{i === 0 ? '10:00 · nearby' : i === 1 ? '14:30 · flexible' : '19:30 · open booking'}</small></div></div>)}
        <button>Apply to my day <Icon name="arrow" size={16}/></button>
      </div>
    </section>
  )
}

function TravelMap() {
  const [selected, setSelected] = useState(visited[0])

  return (
    <section className="world-page">
      <div className="world-toolbar">
        <div><span className="eyebrow dark">YOUR FOOTPRINT</span><strong>4 countries · 3 continents · 28 days away</strong></div>
        <button><Icon name="plus" size={16} /> Add a past trip</button>
      </div>
      <div className="world-layout">
        <div className="globe-card">
          <div className="globe-copy"><span>Explore your travel story</span><small>Select a marker to revisit the trip</small></div>
          <div className="globe-wrap">
            <svg className="globe" viewBox="0 0 720 720" role="img" aria-label="Globe showing visited destinations">
              <defs>
                <radialGradient id="sea" cx="35%" cy="25%">
                  <stop offset="0" stopColor="#69aeda"/>
                  <stop offset=".72" stopColor="#2778ad"/>
                  <stop offset="1" stopColor="#15527c"/>
                </radialGradient>
                <clipPath id="sphere"><circle cx="360" cy="360" r="290"/></clipPath>
              </defs>
              <circle cx="360" cy="360" r="302" fill="#15527c" opacity=".14"/>
              <circle cx="360" cy="360" r="290" fill="url(#sea)"/>
              <g clipPath="url(#sphere)" fill="#f4c47f">
                <path d="M69 239c52-37 93-40 143-59 35-13 66-6 91 14l-15 28-46 9-19 35-36 9-16 46-41-2-12-35-50-13Z"/>
                <path d="M218 330l39 14 28 37-9 38 24 32-11 80-35 47-23-74-29-34 7-70-25-42Z"/>
                <path d="M323 170l57-20 48 18 42-12 38 25 50 5 30 39-29 31-56-8-21 36-44-5-30 24-49-21-20-51-35-19Z"/>
                <path d="M410 303l65-16 63 26 52-2 57 47-31 42-64 2-42 45-28-19-38 22-38-52 13-46Z"/>
                <path d="M553 489l51-9 44 31-18 48-61 7-35-33Z"/>
                <path d="M332 139l38-42 46 17-8 38-47 15Z"/>
              </g>
              <g clipPath="url(#sphere)" fill="none" stroke="rgba(255,255,255,.17)" strokeWidth="2">
                <ellipse cx="360" cy="360" rx="180" ry="290"/><ellipse cx="360" cy="360" rx="70" ry="290"/>
                <path d="M75 360h570M105 250c170 55 340 55 510 0M105 470c170-55 340-55 510 0"/>
              </g>
              <path d="M172 331Q333 128 568 438" fill="none" stroke="#ffb547" strokeWidth="3" strokeDasharray="8 11" opacity=".8"/>
            </svg>
            {visited.map((place) => (
              <button
                key={place.id}
                className={`map-pin ${selected.id === place.id ? 'active' : ''}`}
                style={{ left: `${place.x}%`, top: `${place.y}%`, '--pin': place.color } as React.CSSProperties}
                onClick={() => setSelected(place)}
                aria-label={`${place.city}, ${place.type}`}
              >
                <Icon name={place.icon} size={18} />
              </button>
            ))}
          </div>
        </div>
        <aside className="journey-panel">
          <span className="journey-number">0{visited.findIndex(v => v.id === selected.id) + 1}</span>
          <div className="journey-icon" style={{ background: selected.color }}><Icon name={selected.icon} size={25} /></div>
          <span className="eyebrow">SELECTED MEMORY</span>
          <h2>{selected.city}</h2>
          <p className="country">{selected.country} · {selected.date}</p>
          <p>{selected.text}</p>
          <div className="trip-type"><Icon name={selected.icon} size={17} /><span><small>TRIP TYPE</small><strong>{selected.type}</strong></span></div>
          <button className="journey-link">Open travel journal <Icon name="arrow" size={16} /></button>
          <div className="journey-dots">{visited.map(v => <button key={v.id} className={v.id === selected.id ? 'active' : ''} onClick={() => setSelected(v)} aria-label={v.city}/>)}</div>
        </aside>
      </div>
      <div className="travel-legend">
        <span><i className="coral"/><Icon name="city" size={16}/>Culture & cities</span>
        <span><i className="blue"/><Icon name="mountain" size={16}/>Nature & adventure</span>
        <span><i className="gold"/><Icon name="wave" size={16}/>Rest & wellbeing</span>
      </div>
    </section>
  )
}

const destinationIdeas = [
  { name: 'Barcelona', country: 'Spain', match: 94, image: photos.barcelona, note: 'Architecture, sea and neighbourhood life' },
  { name: 'Lisbon', country: 'Portugal', match: 91, image: photos.city, note: 'Culture, lively dining and the ocean' },
  { name: 'Florence', country: 'Italy', match: 87, image: photos.aerial, note: 'Art, food and gentle escapes' },
]

type Destination = {
  id: string;
  name: string;
  country: string;
};


type FuzzyRecommendation = Destination & {
  suitability_score: number;
  status: string;
  themes_scored: number;
  themes_missing: number;
};



function TripResults({
  recommendations,
  onRestart
}: {
  recommendations: FuzzyRecommendation[];
  onRestart: () => void;
}) {
  const [selected, setSelected] = useState("")

  const selectedDestination = recommendations.find(
    item => item.name === selected
  )

  if (selectedDestination) {
    return (
      <section className="results-page detail">

        <button
          className="back-result"
          onClick={() => setSelected("")}
        >
          <Icon name="arrow" size={15}/>
          All recommendations
        </button>

        <div
          className="destination-hero"
          style={{
            background:
              "linear-gradient(135deg, #315e67, #8cb8a3)"
          }}
        >
          <div>
            <span className="eyebrow">
              FUZZY SUITABILITY SCORE
            </span>

            <h2>{selectedDestination.name}</h2>

            <p>
              {selectedDestination.country}
              {" · "}
              {selectedDestination.suitability_score.toFixed(2)}
              /100 suitability
            </p>
          </div>
        </div>

        <div className="result-summary">
          <span>
            <Icon name="spark" size={17}/>
            <b>Recommendation details</b>
          </span>

          <p>
            Status: {selectedDestination.status}
          </p>

          <p>
            Themes scored:
            {" "}{selectedDestination.themes_scored}
            {" · "}
            Missing:
            {" "}{selectedDestination.themes_missing}
          </p>
        </div>

      </section>
    )
  }

  return (
    <section className="results-page">

      <div className="results-top">
        <div>
          <span className="eyebrow dark">
            FUZZY RECOMMENDATIONS
          </span>

          <h2>Three ways to get away.</h2>

          <p>
            Destinations ranked using your personality
            and trip preferences.
          </p>
        </div>

        <button onClick={onRestart}>
          <Icon name="sliders" size={16}/>
          Edit my answers
        </button>
      </div>

      {recommendations.length === 0 ? (
        <p>
          No eligible destinations were found
          for your current preferences.
        </p>
      ) : (
        <div className="destination-grid">

          {recommendations.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item.name)}
            >
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #315e67, #8cb8a3)"
                }}
              >
                <span>
                  {item.suitability_score.toFixed(2)}
                  /100 suitability
                </span>
              </div>

              <section>
                <small>{item.country}</small>

                <h3>{item.name}</h3>

                <p>
                  {item.status ===
                  "provisional_partial_data"
                    ? "Provisional recommendation based on partially available data."
                    : "Recommendation calculated by the Sillage fuzzy model."}
                </p>

                <b>
                  Discover
                  <Icon name="arrow" size={15}/>
                </b>
              </section>
            </button>
          ))}

        </div>
      )}

      <div className="fuzzy-explain">
        <Icon name="spark" size={18}/>

        <span>
          <strong>How are these destinations ranked?</strong>
          {" "}
          Sillage uses your questionnaire responses,
          destination attributes, and Mamdani fuzzy
          inference to calculate suitability scores.
          These scores are not probabilities.
        </span>
      </div>

    </section>
  )
}


function App() {
  const [onboarding, setOnboarding] = useState<'welcome' | 'quiz' | 'done' | null>('welcome')
  const [question, setQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [tripOpen, setTripOpen] = useState(false)
  const [tripStep, setTripStep] = useState(0)
  const [tripChoice, setTripChoice] = useState('A destination')
  const [tripLocation, setTripLocation] = useState('Barcelona')
  const [tripPrompt, setTripPrompt] = useState('Sun & warmth')
  const [page, setPage] = useState<'home' | 'trips' | 'results'>('home')
  const [destinations, setDestinations] = useState<
    { id: string; name: string; country: string }[]
  >([])


  const [personalityAnswers, setPersonalityAnswers] =
    useState<RecommendationRequest['personality']>({})

  const [tripAnswers, setTripAnswers] =
    useState<RecommendationRequest['trip']>({})

  const [recommendations, setRecommendations] =
    useState<FuzzyRecommendation[]>([])

  const [profileDetails, setProfileDetails] =
    useState<RecommendationRequest['profile_details']>({
      residence: null
    })

  const [tripDetails, setTripDetails] =
    useState<RecommendationRequest['trip_details']>({
      number_of_travellers: 1,
      traveller_ages: [],
      duration_days: 7,
      flexible_duration: false,
      start_date: null,
      end_date: null,
      flexible_dates: true
    })



  const profile = useMemo(() => {
    const total = answers.reduce((a, b) => a + b, 0)
    if (total <= 1) return { name: 'The curious urbanite', color: '#a85d40', note: 'Culture 86% · Food 74%' }
    if (total >= 5) return { name: 'The flexible explorer', color: '#56775c', note: 'Flexibility 91% · Discovery 82%' }
    return { name: "The gentle adventurer", color: '#407064', note: 'Nature 88% · Gentle pace 76%' }
  }, [answers])

  useEffect(() => {
    console.log("Personality answers:", personalityAnswers)
  }, [personalityAnswers])

  useEffect(() => {
    fetch("http://127.0.0.1:8000/destinations")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch destinations");
        }
        return response.json();
      })
      .then((data) => {
        setDestinations(data.destinations);
        console.log("Loaded destinations:", data.destinations.length);
      })
      .catch((error) => {
        console.error("Backend connection error:", error);
      });
  }, []);

  
  function savePersonalityAnswer(
    theme: string,
    value: RecommendationRequest['personality'][string]
  ) {
    setPersonalityAnswers(previous => ({
      ...previous,
      [theme]: value
    }))
  }

  function saveTripAnswer(
    theme: string,
    value: RecommendationRequest['trip'][string]
  ) {
    setTripAnswers(previous => ({
      ...previous,
      [theme]: value
    }))
  }


  function buildRecommendationRequest(): RecommendationRequest {
    return {
      personality: personalityAnswers,
      trip: tripAnswers,
      profile_details: profileDetails,
      trip_details: tripDetails
    }
  }

  
  function answerPersonality(value: number | string) {
    const currentQuestion = personalityQuestions[question]

    savePersonalityAnswer(currentQuestion.id, value)

    if (question === personalityQuestions.length - 1) {
      setOnboarding('done')
    } else {
      setQuestion(previous => previous + 1)
    }
  }



  
  function testQuestionnaireData() {
    const example: RecommendationRequest = {
      personality: {
        ...personalityAnswers,
        t2: 80,
        t5: 3
      },
      trip: {
        ...tripAnswers,
        t4: 60,
        t22: "Warm"
      },
      profile_details: profileDetails,
      trip_details: tripDetails
    }

    console.log("Sillage questionnaire data:", example)
  }



  return (
    <div className="app-shell">
      <aside>
        <button className="brand" aria-label="Sillage, home" onClick={() => setPage('home')}><span>s</span>sillage.</button>
        <nav>
          <button className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}><Icon name="home" /><span>Home</span></button>
          <button className={page === 'results' ? 'active' : ''}><Icon name="compass" /><span>Explore</span></button>
          <button className={page === 'trips' ? 'active' : ''} onClick={() => setPage('trips')}><Icon name="map" /><span>My trips</span></button>
          <button><Icon name="user" /><span>Profile</span></button>
        </nav>
        <div className="side-profile">
          <div className="mini-avatar">AM</div>
          <div><strong>Alex Martin</strong><small>{profile.name}</small></div>
        </div>
      </aside>

      <main>
        <header>
          <div><small>{page === 'home' ? 'TUESDAY, OCTOBER 14' : page === 'trips' ? 'YOUR WORLD JOURNAL' : 'YOUR NEXT DEPARTURE'}</small><h1>{page === 'home' ? 'Hello Alex, where to next?' : page === 'trips' ? 'The places that changed you.' : 'Ideas made for you.'}</h1></div>
          <div className="header-actions"><button aria-label="Notifications"><Icon name="bell" /></button><button className="avatar">AM</button></div>
        </header>

        {page === 'home' ? <><section className="hero">
          <div className="hero-image" style={{ backgroundImage: `url(${photos.barcelona})` }} />
          <div className="hero-overlay">
            <span className="eyebrow"><Icon name="spark" size={15} /> TODAY'S INSPIRATION</span>
            <h2>Barcelona,<br />at your own pace.</h2>
            <p>A vibrant city of architecture, sea and warm nights. <strong>94%</strong> match with your profile.</p>
            <button onClick={() => { setTripOpen(true); setTripChoice('A destination') }}>Explore this idea <Icon name="arrow" size={17} /></button>
          </div>
          <div className="match-ring"><strong>94</strong><span>% match</span></div>
        </section>

        <section className="section-head">
          <div><span className="eyebrow dark">FOR YOU</span><h2>Start dreaming</h2></div>
          <button className="text-button">Explore all <Icon name="arrow" size={16} /></button>
        </section>

        <div className="recommendations">
          <article className="profile-card">
            <span className="eyebrow"><Icon name="spark" size={14} /> YOUR PROFILE</span>
            <div className="profile-symbol"><span /><span /><span /></div>
            <h3>{profile.name}</h3>
            <p>Your preferences are nuanced. Our fuzzy logic balances each suggestion around how you feel today.</p>
            <div className="weight-row"><span>Culture</span><b style={{ width: '86%' }} /></div>
            <div className="weight-row"><span>Freedom</span><b style={{ width: '72%' }} /></div>
            <button onClick={() => { setQuestion(0); setAnswers([]); setOnboarding('quiz') }}>Adjust my profile <Icon name="sliders" size={17} /></button>
          </article>
          <article className="place-card">
            <div className="place-image" style={{ backgroundImage: `url(${photos.city})` }}><span>89% for you</span></div>
            <div className="place-copy"><small>CITY · 4–6 DAYS</small><h3>Slow Lisbon</h3><p>Azulejos, lively tables and the ocean a train ride away.</p></div>
          </article>
          <article className="place-card">
            <div className="place-image" style={{ backgroundImage: `url(${photos.aerial})` }}><span>84% for you</span></div>
            <div className="place-copy"><small>ESCAPE · 7–10 DAYS</small><h3>La dolce vita in Tuscany</h3><p>Villages, markets and scenic roads at your own pace.</p></div>
          </article>
        </div><MomentCompass /></> : page === 'trips' ? <TravelMap /> : 
          <TripResults
            recommendations={recommendations}
            onRestart={() => {
              setTripStep(0)
              setTripOpen(true)
            }}
          />}

      </main>

      <button className="floating-add" onClick={() => { setTripOpen(true); setTripStep(0); setTripChoice('A destination') }}><Icon name="plus" size={24} /><span>New trip</span></button>

      {onboarding && (
        <div className="modal-backdrop">
          <div className="onboarding-card">
            {onboarding === 'welcome' && <>
              <button className="skip" onClick={() => setOnboarding(null)}>Skip</button>
              <div className="orb"><Icon name="spark" size={34} /></div>
              <span className="eyebrow dark">WELCOME TO SILLAGE</span>
              <h2>Your preferences do not fit<br />into neat boxes.</h2>
              <p>In 3 questions, discover your traveller profile. It will help us fine-tune every recommendation — without ever deciding for you.</p>
              <div className="location-field">
                <Icon name="map" size={19} />
                <input
                  type="text"
                  placeholder="Where do you live? (e.g. Neuchâtel)"
                  value={profileDetails.residence ?? ''}
                  onChange={(event) =>
                    setProfileDetails({
                      residence: event.target.value
                    })
                  }
                />
              </div>
              <button className="primary" onClick={() => setOnboarding('quiz')}>Discover my profile <Icon name="arrow" size={17} /></button>
              <small>About 1 minute · Change it anytime</small>
            </>}
            
            {onboarding === 'quiz' && (() => {
              const currentQuestion = personalityQuestions[question]
              const currentValue = personalityAnswers[currentQuestion.id]

              const isScale = currentQuestion.type === 'scale_7'
              const isSlider = currentQuestion.type === 'slider_100'

              const defaultValue = isScale ? 4 : 50
              const numericValue =
                typeof currentValue === 'number'
                  ? currentValue
                  : defaultValue

              return (
                <>
                  <div className="progress">
                    <i
                      style={{
                        width: `${((question + 1) / personalityQuestions.length) * 100}%`
                      }}
                    />
                  </div>

                  <span className="eyebrow dark">
                    QUESTION {question + 1} OF {personalityQuestions.length}
                  </span>

                  <h2>{currentQuestion.title}</h2>

                  {currentQuestion.type === 'single_choice' && (
                    <div className="quiz-options">
                      {currentQuestion.options?.map((option, index) => (
                        <button
                          key={option}
                          onClick={() => answerPersonality(option)}
                        >
                          <span>{String.fromCharCode(65 + index)}</span>
                          {option}
                          <Icon name="arrow" size={17} />
                        </button>
                      ))}
                    </div>
                  )}

                  {(isScale || isSlider) && (
                    <div className="fuzzy-field">
                      <label>
                        <span>Your answer</span>
                        <b>
                          {numericValue}{isSlider ? '%' : ' / 7'}
                        </b>
                      </label>

                      <input
                        type="range"
                        min={isScale ? 1 : 0}
                        max={isScale ? 7 : 100}
                        step="1"
                        value={numericValue}
                        onChange={(event) =>
                          savePersonalityAnswer(
                            currentQuestion.id,
                            Number(event.target.value)
                          )
                        }
                      />

                      <button
                        className="primary"
                        onClick={() => answerPersonality(numericValue)}
                      >
                        Continue <Icon name="arrow" size={17} />
                      </button>
                    </div>
                  )}

                  {question > 0 && (
                    <button
                      className="skip"
                      onClick={() => setQuestion(previous => previous - 1)}
                    >
                      Previous question
                    </button>
                  )}
                </>
              )
            })()}

            {onboarding === 'done' && <>
              <div className="badge-bloom"><span /></div>
              <span className="eyebrow dark">YOUR TRAVELLER BADGE</span>
              <h2>{profile.name}</h2>
              <p>Your curiosity leaves room for the unexpected. We will favour cultural experiences, a flexible pace and several alternatives.</p>
              <div className="result-pill">{profile.note}</div>
              <button className="primary" onClick={() => setOnboarding(null)}>See my inspiration <Icon name="arrow" size={17} /></button>
            </>}
          </div>
        </div>
      )}

      {tripOpen && (
        <div className="modal-backdrop trip-backdrop">
          <div className="trip-panel">
            <button className="close" onClick={() => setTripOpen(false)} aria-label="Close"><Icon name="close" /></button>
            <span className="eyebrow dark">NEW TRIP · STEP {tripStep + 1}/4</span>
            {tripStep === 0 ? <>
              <h2>Where should we begin?</h2>
              <p>A hunch is enough. You can adjust everything later.</p>
              <div className="choice-grid">
                {['A destination', 'A climate', 'A feeling'].map((x, i) => <button className={tripChoice === x ? 'selected' : ''} onClick={() => setTripChoice(x)} key={x}><span>0{i + 1}</span><strong>{x}</strong><small>{i === 0 ? 'I already have a place in mind' : i === 1 ? 'Sun, cool weather or snow' : 'Rest, culture or adventure'}</small></button>)}
              </div>
              <button className="primary" onClick={() => setTripStep(1)}>Continue <Icon name="arrow" size={17} /></button>
            </> : tripStep === 1 ? <>
              <h2>{tripChoice === 'A destination' ? 'Where would you like to go?' : tripChoice === 'A climate' ? 'What weather would feel good?' : 'What are you in the mood for?'}</h2>
              <p>{tripChoice === 'A destination' ? 'City, region or country: we will build around your idea.' : 'Choose a direction, not a rigid constraint.'}</p>
              {tripChoice === 'A destination' ? <div className="location-field"><Icon name="map" size={19}/><input autoFocus value={tripLocation} onChange={e => setTripLocation(e.target.value)} placeholder="E.g. Barcelona, Japan, the Dolomites…" /></div> :
                <div className="prompt-grid">{(tripChoice === 'A climate' ? ['Sun & warmth','Cool & invigorating','Snow & cosy','No preference'] : ['Culture & city','Total rest','Nature & hiking','Local flavours']).map(item => <button className={tripPrompt === item ? 'selected' : ''} onClick={() => setTripPrompt(item)} key={item}>{item}</button>)}</div>}
              <button className="primary" disabled={tripChoice === 'A destination' && !tripLocation.trim()} onClick={() => setTripStep(2)}>Continue <Icon name="arrow" size={17} /></button>
            </> : tripStep === 2 ? <>
              
            <h2>Your trip at a glance</h2>
            <p>Tell us a little more about your trip.</p>

            <div className="trip-basics">

              {/* Number of travellers */}
              <label>
                <span>How many people are travelling?</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={tripDetails.number_of_travellers}
                  onChange={(event) => {
                    const count = Math.max(
                      1,
                      Math.min(20, Number(event.target.value) || 1)
                    )

                    setTripDetails(previous => ({
                      ...previous,
                      number_of_travellers: count,
                      traveller_ages: Array.from(
                        { length: count },
                        (_, index) => previous.traveller_ages[index] ?? 0
                      )
                    }))
                  }}
                />
              </label>

              {/* Age of each traveller */}
              {Array.from(
                { length: tripDetails.number_of_travellers },
                (_, index) => (
                  <label key={index}>
                    <span>Age of traveller {index + 1}</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      placeholder="Age"
                      value={tripDetails.traveller_ages[index] || ''}
                      onChange={(event) => {
                        const ages = [...tripDetails.traveller_ages]
                        ages[index] = Number(event.target.value)

                        setTripDetails(previous => ({
                          ...previous,
                          traveller_ages: ages
                        }))
                      }}
                    />
                  </label>
                )
              )}

              {/* Duration */}
              <label>
                <span>Trip duration (days)</span>
                <input
                  type="number"
                  min={1}
                  value={tripDetails.duration_days}
                  onChange={(event) =>
                    setTripDetails(previous => ({
                      ...previous,
                      duration_days: Number(event.target.value)
                    }))
                  }
                />
              </label>

              <label>
                <span>
                  <input
                    type="checkbox"
                    checked={tripDetails.flexible_duration}
                    onChange={(event) =>
                      setTripDetails(previous => ({
                        ...previous,
                        flexible_duration: event.target.checked
                      }))
                    }
                  />
                  Flexible duration
                </span>
              </label>

              {/* Dates */}
              <label>
                <span>
                  <input
                    type="checkbox"
                    checked={tripDetails.flexible_dates}
                    onChange={(event) =>
                      setTripDetails(previous => ({
                        ...previous,
                        flexible_dates: event.target.checked
                      }))
                    }
                  />
                  Flexible travel dates
                </span>
              </label>

              {!tripDetails.flexible_dates && (
                <>
                  <label>
                    <span>Departure date</span>
                    <input
                      type="date"
                      value={tripDetails.start_date ?? ''}
                      onChange={(event) =>
                        setTripDetails(previous => ({
                          ...previous,
                          start_date: event.target.value || null
                        }))
                      }
                    />
                  </label>

                  <label>
                    <span>Return date</span>
                    <input
                      type="date"
                      min={tripDetails.start_date ?? undefined}
                      value={tripDetails.end_date ?? ''}
                      onChange={(event) =>
                        setTripDetails(previous => ({
                          ...previous,
                          end_date: event.target.value || null
                        }))
                      }
                    />
                  </label>
                </>
              )}

            </div>

            <button
              className="primary"
              disabled={
                tripDetails.duration_days < 1 ||
                !Number.isInteger(tripDetails.duration_days) ||
                tripDetails.traveller_ages.length !==
                  tripDetails.number_of_travellers ||
                tripDetails.traveller_ages.some(
                  age => !Number.isInteger(age) || age < 1 || age > 120
                ) ||
                (
                  !tripDetails.flexible_dates &&
                  (
                    !tripDetails.start_date ||
                    !tripDetails.end_date ||
                    tripDetails.end_date < tripDetails.start_date
                  )
                )
              }
              onClick={() => setTripStep(3)}
            >
              Continue <Icon name="arrow" size={17} />
            </button>

            </> : <>
              <TripQuestionnaire
                initialAnswers={tripAnswers}
                
                  
                onComplete={async (answers) => {
                  setTripAnswers(answers)

                  const requestData = {
                    personality: personalityAnswers,
                    trip: answers,
                    profile_details: profileDetails,
                    trip_details: tripDetails
                  }

                  console.log("Sending questionnaire data:", requestData)

                  try {
                    const response = await fetch(
                      "http://127.0.0.1:8000/recommendations",
                      {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json"
                        },
                        body: JSON.stringify(requestData)
                      }
                    )

                    if (!response.ok) {
                      throw new Error(
                        `Backend error: ${response.status}`
                      )
                    }

                    
                    const result = await response.json()

                    console.log("FastAPI response:", result)

                    if (
                      result.status !== "completed" ||
                      !result.personality_complete ||
                      !result.trip_complete
                    ) {
                      console.error("Incomplete questionnaire data", result)
                      return
                    }

                    setRecommendations(result.recommendations ?? [])

                    console.log(
                      "Fuzzy recommendations:",
                      result.recommendations
                    )

                    setTripOpen(false)
                    setPage("results")
                    setTripStep(0)


                  } catch (error) {
                    console.error("Recommendation request failed:", error)
                  }
                }}
              /> 
            </> }
          </div>
        </div>
      )}
    </div>
  )
}

export default App

